import { Box, Button, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export function NoEncontrada() {
  return (
    <Box component="section" sx={{ textAlign: "center", py: 8 }}>
      <Typography component="h1" variant="h1" gutterBottom>
        Página no encontrada
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        La dirección que buscas no existe o fue movida.
      </Typography>
      <Stack direction="row" spacing={2} justifyContent="center">
        <Button component={RouterLink} to="/" variant="contained">
          Volver al inicio
        </Button>
      </Stack>
    </Box>
  );
}
