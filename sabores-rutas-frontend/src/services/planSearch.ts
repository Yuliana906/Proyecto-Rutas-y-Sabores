import { api } from './api';
import type { Categoria, Establecimiento, MenuPlato } from '../types';

type Entry = { place: Establecimiento; text: string };
type Embed = (texts: string[]) => Promise<number[][]>;
let model: Promise<Embed> | undefined;
let catalog: Promise<Entry[]> | undefined;
let index: { entries: Entry[]; vectors: Promise<number[][]> } | undefined;

export function loadPlanModel() {
  model ??= import('@huggingface/transformers').then(async ({ env, pipeline }) => {
    env.allowLocalModels = false;
    env.backends.onnx.wasm!.numThreads = 1;
    const extract = await pipeline('feature-extraction', 'Xenova/multilingual-e5-small', {
      dtype: 'q8', device: 'wasm',
    });
    return async (texts: string[]) =>
      (await extract(texts, { pooling: 'mean', normalize: true })).tolist() as number[][];
  }).catch((error: unknown) => {
    model = undefined;
    throw error;
  });
  return model;
}

async function fetchPlaces() {
  const places: Establecimiento[] = [];
  for (let page = 1; ; page += 1) {
    const { data } = await api<{ data: Establecimiento[] }>(`/establecimientos?limit=50&page=${page}`);
    places.push(...data);
    if (data.length < 50) return places;
  }
}

export function loadPlanCatalog() {
  catalog ??= Promise.all([fetchPlaces(), api<{ data: Categoria[] }>('/categorias')])
    .then(async ([places, { data: categories }]) => {
      const names = new Map(categories.map((category) => [category.id, category.nombre]));
      const unique = [...new Map(places.map((place) => [String(place.id), place])).values()];
      const entries: Entry[] = [];
      for (let start = 0; start < unique.length; start += 6) {
        const batch = await Promise.all(unique.slice(start, start + 6).map(async (place) => {
          const { data } = await api<{ data: MenuPlato[] }>(`/establecimientos/${place.id}/menu`);
          return {
            place,
            text: [place.nombre, names.get(place.categoria_id), place.descripcion,
              ...(place.etiquetas ?? []), ...data.map((dish) => dish.nombre_plato)].filter(Boolean).join('. '),
          };
        }));
        entries.push(...batch);
      }
      return entries;
    }).catch((error: unknown) => {
      catalog = undefined;
      throw error;
    });
  return catalog;
}

const stopWords = new Set('algo algun alguna ahora busco buscar lugar sitio quiero quisiera comer tomar ver probar donde desde hasta unos unas para pueda planeo plan cerca menos maximo peso presupuesto santuario mil cop con los las del por una que muy hay'.split(' '));

function words(text: string) {
  return new Set((text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[a-z]{3,}/g) ?? [])
    .map((word) => word.replace(/(?:([aeiou])s|([^aeiou])es)$/u, '$1$2'))
    .filter((word) => !stopWords.has(word)));
}

function select(entries: Entry[], scores: number[][], minimum: number) {
  const rankings = scores.map((row) => row.map((score, i) => ({ score, i }))
    .filter(({ score }) => score >= minimum)
    .sort((a, b) => b.score - a.score));
  const primary = rankings[0] ?? [];
  const winners = new Set(rankings.slice(1).flatMap((row) => row.slice(0, 1).map(({ i }) => i)));
  for (const { i, score } of primary) {
    if (winners.size >= 3 || score < primary[0].score - 0.01) break;
    winners.add(i);
  }
  return [...winners].sort((a, b) => scores[0][b] - scores[0][a]).map((i) => entries[i].place);
}

export async function searchPlans(entries: Entry[], phrase: string, embed?: Embed) {
  if (!entries.length) return [];
  const interests = phrase.split(/\s+(?:y|además de|junto con)\s+|\s*,\s*/iu)
    .filter((part) => words(part).size).slice(0, 3);
  const queries = interests.length > 1 ? [phrase, ...interests] : [phrase];
  const tokens = entries.map(({ text }) => words(text));
  const lexical = queries.map((query) => {
    const terms = [...words(query)];
    return tokens.map((set) => terms.filter((term) => set.has(term)).length / Math.max(1, terms.length));
  });

  if (!embed) return select(entries, lexical, 0.25);
  if (index?.entries !== entries) {
    const vectors = (async () => {
      const result: number[][] = [];
      for (let start = 0; start < entries.length; start += 8) {
        result.push(...await embed(entries.slice(start, start + 8).map(({ text }) => `passage: ${text}`)));
      }
      return result;
    })().catch((error: unknown) => {
      index = undefined;
      throw error;
    });
    index = { entries, vectors };
  }
  const passages = await index.vectors;
  const vectors = await embed(queries.map((query) => `query: ${query}`));
  const scores = vectors.map((vector, q) => passages.map((passage, p) =>
    vector.reduce((sum, value, i) => sum + value * passage[i], 0) + 0.08 * lexical[q][p]));
  return select(entries, scores, 0.79);
}
