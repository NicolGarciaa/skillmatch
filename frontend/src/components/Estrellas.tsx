import { Box } from "@mui/material";

export function Estrellas({
  valor,
  cantidad,
}: {
  valor: number;
  cantidad?: number;
}) {
  const llenas = Math.max(0, Math.min(5, Math.round(valor)));
  const etiqueta = `${valor.toFixed(1)} de 5 estrellas${
    cantidad === undefined
      ? ""
      : ` · ${cantidad} ${cantidad === 1 ? "calificación" : "calificaciones"}`
  }`;

  return (
    <Box
      component="span"
      role="img"
      aria-label={etiqueta}
      sx={{ color: "warning.main", letterSpacing: 1 }}
    >
      <span aria-hidden="true">
        {"★".repeat(llenas)}
        {"☆".repeat(5 - llenas)}
      </span>
    </Box>
  );
}
