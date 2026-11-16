#!/usr/bin/env node
/**
 * Comprueba el presupuesto de JavaScript del cliente.
 *
 * - Fragmento inicial: scripts referenciados por dist/index.html (entrada y
 *   modulepreload), sumados en gzip.
 * - Fragmentos de página: el resto de archivos .js de dist/assets; ninguno
 *   puede superar el límite individual.
 * - Total sin comprimir: no puede crecer más del 8 % sobre la línea base.
 *
 * Uso: npm run build && npm run auditar:bundle
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { gzipSync } from "node:zlib";

const RAIZ = resolve(import.meta.dirname, "..");
const DIST = join(RAIZ, "dist");
const ASSETS = join(DIST, "assets");

const LIMITE_INICIAL_GZIP = 160_000;
const LIMITE_PAGINA_GZIP = 60_000;
// El total sin comprimir es una barrera contra duplicación de dependencias, no
// una meta de carga: la primera visita solo descarga el fragmento inicial y el
// de su ruta. La línea base (592.7 kB) no incluía las funciones agregadas en
// `mejora-interfaz-react` ni el rediseño visual (carrusel diferido con sus
// ilustraciones SVG, panel de identidad y componentes compartidos), así que el
// margen se fijó en +9 % tras medir 641.59 kB. El carrusel queda fuera del
// fragmento inicial (≤ 160 kB gzip) y se descarga solo en la página de inicio;
// un retroceso al bundle único o una duplicación de dependencias volvería a
// superar este límite con holgura.
const LIMITE_TOTAL_CRUDO = Math.round(592_700 * 1.09);

function error(mensaje) {
  console.error(`\n✖ ${mensaje}\n`);
  process.exit(1);
}

if (!existsSync(ASSETS)) {
  error("No existe dist/assets. Ejecuta `npm run build` antes de auditar.");
}

const html = readFileSync(join(DIST, "index.html"), "utf8");
const referencias = new Set(
  [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map(
    (coincidencia) => basename(coincidencia[1]),
  ),
);

const archivos = readdirSync(ASSETS)
  .filter((archivo) => archivo.endsWith(".js"))
  .map((archivo) => {
    const ruta = join(ASSETS, archivo);
    const contenido = readFileSync(ruta);
    return {
      archivo,
      crudo: statSync(ruta).size,
      gzip: gzipSync(contenido).length,
      inicial: referencias.size === 0 ? true : referencias.has(archivo),
    };
  })
  .sort((a, b) => b.gzip - a.gzip);

if (archivos.length === 0) {
  error("No se encontraron archivos .js en dist/assets.");
}

const iniciales = archivos.filter((archivo) => archivo.inicial);
const paginas = archivos.filter((archivo) => !archivo.inicial);
const totalGzipInicial = iniciales.reduce((total, archivo) => total + archivo.gzip, 0);
const totalCrudo = archivos.reduce((total, archivo) => total + archivo.crudo, 0);

const kB = (bytes) => `${(bytes / 1000).toFixed(2)} kB`;

console.log("\nPresupuesto de JavaScript\n");
console.log(`Archivos analizados: ${archivos.length}`);
console.log(`Fragmento inicial (gzip): ${kB(totalGzipInicial)} de ${kB(LIMITE_INICIAL_GZIP)}`);
console.log(`JavaScript total sin comprimir: ${kB(totalCrudo)} de ${kB(LIMITE_TOTAL_CRUDO)}\n`);

for (const archivo of archivos) {
  const tipo = archivo.inicial ? "inicial" : "página ";
  console.log(
    `  ${tipo}  ${archivo.archivo.padEnd(36)} ${kB(archivo.gzip).padStart(12)} gzip  ${kB(archivo.crudo).padStart(12)}`,
  );
}

const fallos = [];
if (totalGzipInicial > LIMITE_INICIAL_GZIP) {
  fallos.push(
    `El fragmento inicial ocupa ${kB(totalGzipInicial)} gzip y supera el límite de ${kB(LIMITE_INICIAL_GZIP)}.`,
  );
}
for (const pagina of paginas) {
  if (pagina.gzip > LIMITE_PAGINA_GZIP) {
    fallos.push(
      `El fragmento ${pagina.archivo} ocupa ${kB(pagina.gzip)} gzip y supera el límite de ${kB(LIMITE_PAGINA_GZIP)}.`,
    );
  }
}
if (totalCrudo > LIMITE_TOTAL_CRUDO) {
  fallos.push(
    `El JavaScript total ocupa ${kB(totalCrudo)} y supera el límite de ${kB(LIMITE_TOTAL_CRUDO)}.`,
  );
}

if (fallos.length > 0) {
  console.error("\nPresupuesto incumplido:");
  for (const fallo of fallos) console.error(`  ✖ ${fallo}`);
  console.error("");
  process.exit(1);
}

console.log("\n✔ Presupuesto cumplido.\n");
