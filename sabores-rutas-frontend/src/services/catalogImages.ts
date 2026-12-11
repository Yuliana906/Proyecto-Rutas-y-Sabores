import catalog from './catalogImagePaths.json';

function key(name: string) {
  const normalized = name.trim().toLowerCase();
  const aliases: Record<string, string> = catalog.aliases;
  return Object.hasOwn(aliases, normalized) ? aliases[normalized] : normalized;
}

function lookup<T>(section: Record<string, T>, name: string): T | undefined {
  const normalized = key(name);
  return Object.hasOwn(section, normalized) ? section[normalized] : undefined;
}

export const placeImage = (name: string) => lookup(catalog.places, name);
export const routeImage = (name: string) => lookup(catalog.routes, name);

export function dishImage(place: string, dish: string) {
  const menu = lookup<Record<string, string>>(catalog.menus, place);
  return menu ? lookup(menu, dish) : undefined;
}
