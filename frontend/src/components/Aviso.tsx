import { Alert } from "@mui/material";

export function Aviso({
  mensaje,
  severidad = "success",
  onCerrar,
}: {
  mensaje: string | null;
  severidad?: "success" | "info" | "warning" | "error";
  onCerrar?: () => void;
}) {
  if (!mensaje) return null;
  return (
    <Alert
      severity={severidad}
      onClose={onCerrar}
      sx={{ mb: 2 }}
      role={severidad === "error" ? "alert" : "status"}
    >
      {mensaje}
    </Alert>
  );
}
