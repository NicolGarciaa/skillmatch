import { useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

/** Órdenes admitidos para la lista de coincidencias. */
export const ORDENES = [
  "compatibilidad",
  "valor",
  "nombre",
  "reputacion",
] as const;
export type Orden = (typeof ORDENES)[number];

export interface FiltrosCoincidencias {
  categoria: string;
  soloMutuo: boolean;
  soloCertificadas: boolean;
  orden: Orden;
}

/** Estado equivalente a una URL sin parámetros: nunca se escribe en la barra. */
export const FILTROS_POR_DEFECTO: FiltrosCoincidencias = {
  categoria: "",
  soloMutuo: false,
  soloCertificadas: false,
  orden: "compatibilidad",
};

const CLAVES = ["categoria", "solo_mutuo", "solo_certificadas", "orden"] as const;

/** Alias aceptados al leer enlaces escritos a mano; se reescriben al canónico. */
const ALIAS = ["mutuo", "certificadas"] as const;

function esOrden(valor: string): valor is Orden {
  return (ORDENES as readonly string[]).includes(valor);
}

/** Acepta `1` o `true` para que un enlace escrito a mano también funcione. */
function esVerdadero(valor: string | null) {
  return valor === "1" || valor === "true";
}

function leer(params: URLSearchParams): FiltrosCoincidencias {
  const orden = params.get("orden") ?? FILTROS_POR_DEFECTO.orden;
  return {
    categoria: params.get("categoria") ?? FILTROS_POR_DEFECTO.categoria,
    soloMutuo:
      esVerdadero(params.get("solo_mutuo")) || esVerdadero(params.get("mutuo")),
    soloCertificadas:
      esVerdadero(params.get("solo_certificadas")) ||
      esVerdadero(params.get("certificadas")),
    orden: esOrden(orden) ? orden : FILTROS_POR_DEFECTO.orden,
  };
}

/**
 * Descarta valores imposibles. La categoría solo se compara contra el catálogo
 * cuando la sesión ya lo cargó: si `categorias` está vacío se conserva el valor
 * para no perder la intención del enlace durante el arranque en frío.
 */
function normalizar(
  filtros: FiltrosCoincidencias,
  categorias: readonly string[],
): FiltrosCoincidencias {
  if (
    !filtros.categoria ||
    categorias.length === 0 ||
    categorias.includes(filtros.categoria)
  ) {
    return filtros;
  }
  return { ...filtros, categoria: FILTROS_POR_DEFECTO.categoria };
}

function escribir(
  filtros: FiltrosCoincidencias,
  actuales: URLSearchParams,
): URLSearchParams {
  const params = new URLSearchParams(actuales);
  for (const clave of [...CLAVES, ...ALIAS]) params.delete(clave);
  if (filtros.categoria) params.set("categoria", filtros.categoria);
  if (filtros.soloMutuo) params.set("solo_mutuo", "1");
  if (filtros.soloCertificadas) params.set("solo_certificadas", "1");
  if (filtros.orden !== FILTROS_POR_DEFECTO.orden) {
    params.set("orden", filtros.orden);
  }
  return params;
}

/**
 * Mantiene los filtros de coincidencias en la URL.
 *
 * - Cada cambio del usuario empuja una entrada nueva, así que atrás y adelante
 *   restauran la misma vista.
 * - Los valores por defecto se omiten para que el enlace sea corto.
 * - Los valores inválidos se normalizan y la barra se corrige con `replace`,
 *   sin agregar historial.
 */
export function useFiltrosCoincidencias(categorias: readonly string[] = []) {
  const [params, setParams] = useSearchParams();

  const filtros = useMemo(
    () => normalizar(leer(params), categorias),
    [params, categorias],
  );

  const canonicos = useMemo(
    () => escribir(filtros, params).toString(),
    [filtros, params],
  );

  useEffect(() => {
    if (canonicos === params.toString()) return;
    setParams(new URLSearchParams(canonicos), { replace: true });
  }, [canonicos, params, setParams]);

  const actualizar = useCallback(
    (cambios: Partial<FiltrosCoincidencias>) => {
      setParams((actuales) => {
        const siguiente = {
          ...normalizar(leer(actuales), categorias),
          ...cambios,
        };
        return escribir(siguiente, actuales);
      });
    },
    [categorias, setParams],
  );

  const limpiar = useCallback(() => {
    actualizar({
      categoria: FILTROS_POR_DEFECTO.categoria,
      soloMutuo: FILTROS_POR_DEFECTO.soloMutuo,
      soloCertificadas: FILTROS_POR_DEFECTO.soloCertificadas,
    });
  }, [actualizar]);

  const hayFiltros =
    Boolean(filtros.categoria) || filtros.soloMutuo || filtros.soloCertificadas;

  return { filtros, actualizar, limpiar, hayFiltros };
}
