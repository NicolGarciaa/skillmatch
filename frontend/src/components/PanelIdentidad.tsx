import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { Box, Stack, Typography } from "@mui/material";

/**
 * Beneficios que resume el panel de identidad de las pantallas de acceso.
 *
 * Son texto fijo: el panel es estático y no rota, ni se reproduce, ni cambia
 * solo, tampoco con movimiento reducido.
 */
const BENEFICIOS = [
  "Publica lo que sabes y lo que buscas.",
  "Encuentra coincidencias por categoría, palabras y valor.",
  "Cierra acuerdos con una compensación calculada y transparente.",
];

/**
 * Panel lateral del inicio de sesión y del registro.
 *
 * Reproduce la identidad de la marca con el degradado del tema y el nombre
 * SkillMatch. Solo se muestra desde 900 px (`display: none` por debajo): en
 * pantallas angostas la tarjeta del formulario ocupa toda la fila.
 *
 * Es un contenedor de presentación, sin rol de landmark: su contenido se lee
 * en el orden del documento junto al formulario.
 */
export function PanelIdentidad() {
  return (
    <Box
      data-testid="panel-identidad"
      sx={(t) => ({
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        justifyContent: "center",
        gap: 3,
        height: "100%",
        p: { md: 5 },
        background: t.paletaMarca.degradado,
        color: "primary.contrastText",
        borderRadius: 3,
      })}
    >
      <Typography component="p" variant="h2">
        SkillMatch
      </Typography>
      <Typography sx={{ maxWidth: 420 }}>
        La comunidad donde las habilidades se intercambian por otras habilidades.
      </Typography>

      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        <Stack component="li" direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
          <Box aria-hidden="true" sx={{ display: "flex", pt: 0.25 }}>
            <CheckCircleIcon fontSize="small" />
          </Box>
          <span>{BENEFICIOS[0]}</span>
        </Stack>
        <Stack component="li" direction="row" spacing={1.5} sx={{ mb: 1.5 }}>
          <Box aria-hidden="true" sx={{ display: "flex", pt: 0.25 }}>
            <CheckCircleIcon fontSize="small" />
          </Box>
          <span>{BENEFICIOS[1]}</span>
        </Stack>
        <Stack component="li" direction="row" spacing={1.5}>
          <Box aria-hidden="true" sx={{ display: "flex", pt: 0.25 }}>
            <CheckCircleIcon fontSize="small" />
          </Box>
          <span>{BENEFICIOS[2]}</span>
        </Stack>
      </Box>
    </Box>
  );
}
