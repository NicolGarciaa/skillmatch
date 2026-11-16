/**
 * Declaración mínima del entorno de Node que usan las pruebas.
 *
 * El proyecto no depende de `@types/node` (ni de ninguna dependencia nueva):
 * aquí solo se describe la superficie de lectura que necesita
 * `src/pages/Inicio.test.tsx` para contrastar la cifra de rutas de la API con
 * los archivos reales de `backend/api/`.
 */
declare module "node:fs" {
  export function readFileSync(ruta: string, codificacion: "utf8"): string;
  export function readdirSync(ruta: string): string[];
}

declare module "node:path" {
  export function join(...partes: string[]): string;
  export function resolve(...partes: string[]): string;
}

interface ImportMeta {
  /** Ruta absoluta del directorio del módulo (Node ≥ 20.11). */
  dirname: string;
}
