import { Typography } from "@mui/material";
import type { ReactNode } from "react";

export function EncabezadoPagina({
  titulo,
  descripcion,
  acciones,
}: {
  titulo: string;
  descripcion?: ReactNode;
  acciones?: ReactNode;
}) {
  return (
    <header>
      <Typography component="h1" variant="h1" gutterBottom>
        {titulo}
      </Typography>
      {descripcion ? (
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {descripcion}
        </Typography>
      ) : null}
      {acciones}
    </header>
  );
}
