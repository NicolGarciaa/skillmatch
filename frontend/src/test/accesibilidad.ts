import * as axe from "axe-core";

export interface OpcionesAuditoria {
  /** Reglas extra a desactivar, por ejemplo `region` al montar una página suelta. */
  deshabilitar?: string[];
}

/**
 * Ejecuta axe sobre el documento (o un contenedor) con las reglas que `jsdom`
 * no puede evaluar desactivadas.
 *
 * - `color-contrast` necesita calcular colores pintados: aquí no hay layout ni
 *   canvas, y el contraste se verifica por cálculo en `theme.test.ts`.
 * - Las reglas de estructura (`region`, `landmark-one-main`, …) solo tienen
 *   sentido sobre la página completa, así que las pruebas de componente las
 *   desactivan explícitamente.
 */
export async function auditarAccesibilidad(
  contenedor: Element = document.body,
  opciones: OpcionesAuditoria = {},
): Promise<axe.AxeResults> {
  const reglas: Record<string, { enabled: boolean }> = {
    "color-contrast": { enabled: false },
  };
  for (const id of opciones.deshabilitar ?? []) {
    reglas[id] = { enabled: false };
  }

  return axe.run(contenedor, { rules: reglas });
}

function describir(violaciones: axe.Result[]): string {
  return violaciones
    .map(
      (violacion) =>
        `- ${violacion.id} (${violacion.impact ?? "sin impacto"}): ${violacion.help}\n` +
        violacion.nodes
          .map((nodo) => `    ${nodo.target.join(" ")}`)
          .join("\n"),
    )
    .join("\n");
}

/** Falla con el detalle de axe si el contenedor tiene violaciones. */
export async function esperarSinViolaciones(
  contenedor?: Element,
  opciones?: OpcionesAuditoria,
) {
  const resultado = await auditarAccesibilidad(contenedor, opciones);
  if (resultado.violations.length > 0) {
    throw new Error(
      `axe encontró ${resultado.violations.length} violación(es):\n${describir(
        resultado.violations,
      )}`,
    );
  }
}
