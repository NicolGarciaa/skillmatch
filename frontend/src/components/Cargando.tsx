import { Box, CircularProgress, Typography } from "@mui/material";

export function Cargando({ mensaje = "Cargando…" }: { mensaje?: string }) {
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
        py: 6,
      }}
    >
      <CircularProgress aria-hidden="true" />
      <Typography>{mensaje}</Typography>
    </Box>
  );
}
