import { lazy, type ComponentType } from "react";

/**
 * Reintenta una importación dinámica antes de propagar el fallo.
 *
 * Los fragmentos pueden fallar por una red inestable o por un despliegue
 * nuevo; un segundo intento suele resolverlo sin recargar la aplicación.
 */
export function importarConReintento<T>(
  importar: () => Promise<T>,
  intentos = 2,
): Promise<T> {
  return importar().catch((error: unknown) => {
    if (intentos > 1) return importarConReintento(importar, intentos - 1);
    throw error;
  });
}

/**
 * Crea un componente de página cargado bajo demanda a partir de una importación
 * dinámica con exportación nombrada, reintentando el fragmento si falla.
 *
 * El resultado debe renderizarse dentro de un `Suspense` que conserve el
 * armazón de la aplicación mientras llega el módulo.
 */
export function paginaDiferida<TModulo extends Record<string, unknown>>(
  importar: () => Promise<TModulo>,
  nombre: keyof TModulo,
) {
  return lazy(async () => {
    const modulo = await importarConReintento(importar);
    return { default: modulo[nombre] as ComponentType };
  });
}
