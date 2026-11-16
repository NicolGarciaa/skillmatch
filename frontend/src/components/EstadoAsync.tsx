import { Box, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";

import { ErrorRecuperable } from "./ErrorRecuperable";
import { EsqueletoLista } from "./EsqueletoLista";

interface PropsEstadoAsync<T> {
  datos: T | null;
  cargandoInicial: boolean;
  actualizando: boolean;
  error: string | null;
  recargar: () => void;
  children: (datos: T) => ReactNode;
  mensajeCarga: string;
  mensajeActualizando?: string;
  mensajeVacio?: string;
  estaVacio?: (datos: T) => boolean;
  esqueleto?: ReactNode;
}

/**
 * Decide cómo representar un recurso asíncrono sin desmontar el contenido ya
 * cargado: esqueleto en la carga inicial, contenido con `aria-busy` durante una
 * actualización, aviso recuperable ante errores y estado vacío diferenciado.
 */
export function EstadoAsync<T>({
  datos,
  cargandoInicial,
  actualizando,
  error,
  recargar,
  children,
  mensajeCarga,
  mensajeActualizando = "Actualizando…",
  mensajeVacio = "No hay resultados para mostrar.",
  estaVacio,
  esqueleto,
}: PropsEstadoAsync<T>) {
  if (datos === null) {
    if (cargandoInicial) {
      return (
        <Box role="status" aria-live="polite">
          <Typography
            sx={{
              position: "absolute",
              width: 1,
              height: 1,
              overflow: "hidden",
              clip: "rect(0 0 0 0)",
              whiteSpace: "nowrap",
            }}
          >
            {mensajeCarga}
          </Typography>
          {esqueleto ?? <EsqueletoLista />}
        </Box>
      );
    }
    if (error) {
      return <ErrorRecuperable mensaje={error} onReintentar={recargar} />;
    }
    return null;
  }

  const vacio = estaVacio?.(datos) ?? false;

  return (
    <Stack spacing={2}>
      {error ? (
        <ErrorRecuperable mensaje={error} onReintentar={recargar} />
      ) : null}
      {actualizando ? (
        <Typography variant="body2" color="text.secondary" role="status">
          {mensajeActualizando}
        </Typography>
      ) : null}
      <Box aria-busy={actualizando ? "true" : undefined}>
        {vacio ? (
          <Typography role="status" color="text.secondary">
            {mensajeVacio}
          </Typography>
        ) : (
          children(datos)
        )}
      </Box>
    </Stack>
  );
}
