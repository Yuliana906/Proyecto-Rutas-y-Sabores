# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Encuentra mi plan

1. Inicia el backend y el catálogo de Supabase con la configuración de la sección «Ejecución local» del README raíz.
2. En `sabores-rutas-frontend`, ejecuta `npm install` y `npm run dev`. Si Vite ya estaba abierto al instalar Transformers.js, reinícialo para que reconozca la dependencia.
3. Abre `http://localhost:5173` y pulsa **Encuentra mi plan**, debajo de **Explorar lugares** y **Reservar ahora**.
4. Elige una sugerencia para rellenar el campo. Puedes editar la frase antes de pulsar **Buscar mi plan**.

El panel carga [Xenova/multilingual-e5-small](https://huggingface.co/Xenova/multilingual-e5-small) con Transformers.js y WebAssembly. La primera apertura necesita internet para descargar los pesos públicos cuantizados (118 MB) y el tokenizador. Las frases se procesan en el navegador. Las búsquedas siguientes de la misma sesión reutilizan el modelo y los embeddings del catálogo. Si el modelo falla, el panel ofrece búsqueda por palabras y permite reintentar la carga. El catálogo sigue usando la conexión habitual del proyecto.

### Verificación local

| Prueba en Chrome | Resultado observado |
| --- | --- |
| Quiero tomar algo caliente y comer un postre | Ancestral Café y Helado |
| Busco un lugar para ver el atardecer | Mirador Panorámico Tatamá |
| Quiero probar comida típica de Santuario | Restaurante El Deleite de Santuario |
| Quisiera contemplar la puesta del sol | Mirador Panorámico Tatamá |
| Necesito reparar un reactor nuclear | Invitación a cambiar la frase |
| Café y mirador | Ancestral Café y Helado y Mirador Panorámico Tatamá |
| Café por menos de $15.000 | Ancestral Café y Helado con el precio promedio como referencia |
| Nuevo panel en Chrome a 1280 y 390 px | Las tres sugerencias rellenan el campo. El mirador abre su ficha, la etiqueta Ilustrativa se conserva y Escape devuelve el foco al botón. A 390 px, la foto queda encima del texto y el cierre sigue visible al desplazar los resultados. |
| Tarjeta de Ancestral Café y Helado | Imagen local cargada y enlace a su ficha |
| Bloqueo de la descarga del modelo | Aviso de búsqueda por palabras, resultado para «atardecer» y carga del modelo al reintentar |

`npm run build` y `npm run lint` finalizaron correctamente. Vite advierte por el tamaño del módulo de Transformers.js, que se carga al abrir el panel.
