import { Skeleton, Stack } from "@mui/material";

/**
 * Marcador de posición para listas y tarjetas durante la carga inicial.
 * Es puramente decorativo: el anuncio lo hace la región de estado que lo envuelve.
 */
export function EsqueletoLista({ filas = 3 }: { filas?: number }) {
  return (
    <Stack spacing={2} aria-hidden="true" data-testid="esqueleto-lista">
      {Array.from({ length: filas }, (_, indice) => (
        <Stack key={indice} spacing={1}>
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="rounded" height={56} />
        </Stack>
      ))}
    </Stack>
  );
}
