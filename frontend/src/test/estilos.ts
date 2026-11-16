/**
 * Utilidades para inspeccionar el CSS que emotion inyecta en `jsdom`.
 *
 * `jsdom` no resuelve `@media` en `getComputedStyle`, así que las pruebas de
 * presentación leen las declaraciones por clase y los bloques de punto de
 * corte directamente del CSS inyectado.
 */

/** Todo el CSS que emotion ha inyectado en el documento. */
export function cssInyectado(): string {
  return Array.from(document.querySelectorAll("style"))
    .map((nodo) => nodo.textContent ?? "")
    .join("\n");
}

/** Declaraciones que el CSS aplica a un elemento por sus clases, sin media queries. */
export function declaracionesBase(elemento: Element, css = cssInyectado()): string {
  const partes: string[] = [];
  for (const clase of Array.from(elemento.classList)) {
    const patron = new RegExp(`\\.${clase}\\{([^}]*)\\}`, "g");
    for (const coincidencia of css.matchAll(patron)) {
      partes.push(coincidencia[1]);
    }
  }
  return partes.join(";");
}

/** Extrae un bloque balanceado de llaves que empieza en `inicio`. */
function bloqueDesde(css: string, inicio: number): string {
  let nivel = 0;
  for (let indice = inicio; indice < css.length; indice += 1) {
    if (css[indice] === "{") nivel += 1;
    else if (css[indice] === "}") {
      nivel -= 1;
      if (nivel === 0) return css.slice(inicio, indice + 1);
    }
  }
  return css.slice(inicio);
}

/**
 * Todos los bloques `@media (min-width: Npx)` del CSS inyectado, concatenados.
 *
 * Emotion crea un bloque por hoja de estilos, así que una página con varias
 * reglas para el mismo punto de corte reparte sus declaraciones entre varios
 * bloques: hay que reunirlos para leer el estilo completo.
 */
export function bloquesMedia(minimo: number, css = cssInyectado()): string {
  const marca = `@media (min-width:${minimo}px){`;
  const partes: string[] = [];
  let desde = 0;

  for (;;) {
    const inicio = css.indexOf(marca, desde);
    if (inicio === -1) break;
    const bloque = bloqueDesde(css, inicio);
    partes.push(bloque);
    desde = inicio + bloque.length;
  }

  return partes.join("\n");
}

/** Reglas de un elemento dentro de los bloques de media query de un ancho. */
export function declaracionesEnAncho(elemento: Element, minimo: number): string {
  const bloques = bloquesMedia(minimo);
  const partes: string[] = [];
  for (const clase of Array.from(elemento.classList)) {
    const patron = new RegExp(`\\.${clase}\\{([^}]*)\\}`, "g");
    for (const coincidencia of bloques.matchAll(patron)) {
      partes.push(coincidencia[1]);
    }
  }
  return partes.join(";");
}
