import { Typography } from "@mui/material";

/**
 * Región viva educada para anunciar la página actual tras navegar.
 * Es visualmente invisible, pero permanece montada para que el cambio se lea.
 */
export function RegionAnuncio({ mensaje }: { mensaje: string }) {
  return (
    <Typography
      component="p"
      role="status"
      aria-live="polite"
      sx={{
        position: "absolute",
        width: "1px",
        height: "1px",
        p: 0,
        m: "-1px",
        overflow: "hidden",
        clip: "rect(0 0 0 0)",
        whiteSpace: "nowrap",
        border: 0,
      }}
    >
      {mensaje}
    </Typography>
  );
}
