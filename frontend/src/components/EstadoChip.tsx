import { Chip } from "@mui/material";

const ESTADOS: Record<string, { etiqueta: string; color: "default" | "success" | "warning" | "error" }> = {
  propuesto: { etiqueta: "Propuesto", color: "warning" },
  aceptado: { etiqueta: "Aceptado", color: "success" },
  rechazado: { etiqueta: "Rechazado", color: "error" },
  pendiente: { etiqueta: "Pendiente", color: "warning" },
  aprobada: { etiqueta: "Aprobada", color: "success" },
  rechazada: { etiqueta: "Rechazada", color: "error" },
};

export function EstadoChip({ estado }: { estado: string }) {
  const configuracion = ESTADOS[estado] ?? {
    etiqueta: estado,
    color: "default" as const,
  };
  return (
    <Chip
      size="small"
      color={configuracion.color}
      label={configuracion.etiqueta}
      variant={configuracion.color === "default" ? "outlined" : "filled"}
    />
  );
}
