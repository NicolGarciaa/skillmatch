import BalanceIcon from "@mui/icons-material/Balance";
import PublishIcon from "@mui/icons-material/Publish";
import SearchIcon from "@mui/icons-material/Search";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import {
  Box,
  Button,
  Card,
  CardContent,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import type { SvgIconComponent } from "@mui/icons-material";
import { Suspense } from "react";
import { Link as RouterLink } from "react-router-dom";

import { useSesion } from "../auth/SesionContexto";
import { ALTO_CARRUSEL } from "../components/carruselMedidas";
import { LimiteErrores } from "../components/ErrorBoundary";
import { paginaDiferida } from "../utils/cargaDiferida";

/**
 * El carrusel se descarga bajo demanda: su código y sus ilustraciones quedan en
 * un fragmento aparte del inicial, y la página sigue usable mientras llega.
 */
const Carrusel = paginaDiferida(
  () => import("../components/Carrusel"),
  "Carrusel",
);

interface Beneficio {
  Icono: SvgIconComponent;
  titulo: string;
  texto: string;
}

const BENEFICIOS: Beneficio[] = [
  {
    Icono: PublishIcon,
    titulo: "Publica lo que sabes",
    texto:
      "Registra las habilidades que ofreces y las que buscas, con una categoría y un valor de referencia.",
  },
  {
    Icono: SearchIcon,
    titulo: "Encuentra compatibilidad",
    texto:
      "El motor compara categorías, palabras, valores y coincidencias mutuas para ordenar las mejores opciones.",
  },
  {
    Icono: BalanceIcon,
    titulo: "Acuerda una compensación calculada y transparente",
    texto:
      "Calcula la diferencia entre lo que das y lo que recibes antes de enviar una propuesta.",
  },
  {
    Icono: VerifiedUserIcon,
    titulo: "Construye confianza",
    texto:
      "Solicita certificaciones, recibe calificaciones y muestra tu reputación dentro de la comunidad.",
  },
];

/**
 * Cifras reales del proyecto, nunca estimadas. Para recalcularlas:
 *
 * - Pruebas del backend: `.venv\Scripts\python.exe -m unittest discover -s tests`
 * - Pruebas del frontend: `npm test` dentro de `frontend/`
 * - Rutas de `/api/v1`: contar los decoradores `@bp.get/post/patch/delete` en
 *   `backend/api/*.py`
 *
 * Al cambiar cualquiera de los tres totales hay que actualizar este arreglo y
 * volver a ejecutar las pruebas del inicio.
 */
const METRICAS = [
  { valor: 90, etiqueta: "pruebas del backend" },
  { valor: 132, etiqueta: "pruebas del frontend" },
  { valor: 21, etiqueta: "rutas de la API" },
];

/**
 * Ilustración decorativa del hero: dos fichas que intercambian una habilidad.
 *
 * Todo el trazo usa `currentColor` y opacidades, así que hereda el color del
 * hero sin declarar ningún valor literal.
 */
function IlustracionHero() {
  return (
    <Box
      component="svg"
      viewBox="0 0 360 280"
      aria-hidden="true"
      focusable="false"
      sx={{ width: "100%", height: "auto", display: "block", maxWidth: 420 }}
    >
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity="0.85">
        <circle cx="110" cy="90" r="58" />
        <circle cx="250" cy="190" r="58" />
      </g>
      <g fill="currentColor" opacity="0.18">
        <circle cx="110" cy="90" r="58" />
        <circle cx="250" cy="190" r="58" />
      </g>
      <g stroke="currentColor" strokeWidth="6" strokeLinecap="round" opacity="0.95">
        <path d="M150 150 L210 130" />
        <path d="M210 130 l-16 -6" />
        <path d="M210 130 l-8 15" />
      </g>
      <g fill="currentColor" opacity="0.9">
        <rect x="70" y="72" width="80" height="10" rx="5" />
        <rect x="70" y="92" width="52" height="10" rx="5" />
        <rect x="210" y="172" width="80" height="10" rx="5" />
        <rect x="210" y="192" width="52" height="10" rx="5" />
      </g>
    </Box>
  );
}

/**
 * Marcador del carrusel mientras se descarga.
 *
 * Reserva la misma altura que el carrusel (`ALTO_CARRUSEL`) para que la página
 * no salte al llegar el fragmento, y anuncia el progreso con una región viva.
 */
function EsqueletoCarrusel() {
  return (
    <Box>
      <Typography component="h2" variant="h2" gutterBottom>
        Novedades
      </Typography>
      <Card sx={{ p: { xs: 3, md: 4 } }}>
        <Stack
          spacing={2}
          sx={{ minHeight: ALTO_CARRUSEL }}
          aria-hidden="true"
          data-testid="esqueleto-carrusel"
        >
          <Skeleton variant="text" width="45%" height={40} />
          <Skeleton variant="text" width="75%" />
          <Skeleton variant="rounded" width={200} height={40} />
        </Stack>
        <Typography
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
          Cargando novedades…
        </Typography>
      </Card>
    </Box>
  );
}

export function Inicio() {
  const { usuario, cargando } = useSesion();

  return (
    <Stack spacing={4}>
      <Box
        component="section"
        aria-labelledby="inicio-titulo"
        sx={(t) => ({
          background: t.paletaMarca.degradado,
          color: "primary.contrastText",
          borderRadius: 3,
          px: { xs: 3, md: 6 },
          py: { xs: 5, md: 7 },
          display: "grid",
          alignItems: "center",
          gap: { xs: 4, md: 6 },
          gridTemplateColumns: { xs: "1fr", md: "55fr 45fr" },
        })}
      >
        <Box>
          <Typography
            id="inicio-titulo"
            component="h1"
            variant="h1"
            gutterBottom
          >
            Conectando talentos, impulsando proyectos
          </Typography>
          <Typography
            sx={{ maxWidth: 760, fontSize: { xs: "1rem", md: "1.15rem" } }}
          >
            SkillMatch es una plataforma de intercambio de habilidades. Publica
            lo que ofreces y lo que buscas, encuentra coincidencias y cierra
            acuerdos con una compensación calculada y transparente cuando las
            habilidades no tienen el mismo valor.
          </Typography>

          {!cargando ? (
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{ mt: 4 }}
            >
              {usuario ? (
                <>
                  <Button
                    component={RouterLink}
                    to="/matches"
                    variant="contained"
                    color="secondary"
                    size="large"
                  >
                    Ver coincidencias
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/perfil"
                    variant="outlined"
                    size="large"
                    sx={{
                      color: "primary.contrastText",
                      borderColor: "primary.contrastText",
                    }}
                  >
                    Mi perfil
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    component={RouterLink}
                    to="/registro"
                    variant="contained"
                    color="secondary"
                    size="large"
                  >
                    Crear cuenta
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/login"
                    variant="outlined"
                    size="large"
                    sx={{
                      color: "primary.contrastText",
                      borderColor: "primary.contrastText",
                    }}
                  >
                    Iniciar sesión
                  </Button>
                </>
              )}
            </Stack>
          ) : null}
        </Box>

        <Box sx={{ justifySelf: "center", width: "100%", maxWidth: 420 }}>
          <IlustracionHero />
        </Box>
      </Box>

      <LimiteErrores>
        <Suspense fallback={<EsqueletoCarrusel />}>
          <Carrusel />
        </Suspense>
      </LimiteErrores>

      <Box component="section" aria-labelledby="como-funciona">
        <Typography id="como-funciona" component="h2" variant="h2" gutterBottom>
          Cómo funciona
        </Typography>
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
              lg: "repeat(4, 1fr)",
            },
          }}
        >
          {BENEFICIOS.map(({ Icono, titulo, texto }) => (
            <Card key={titulo} component="article">
              <CardContent>
                <Box aria-hidden="true" sx={{ color: "primary.main", mb: 1 }}>
                  <Icono />
                </Box>
                <Typography component="h3" variant="h3" gutterBottom>
                  {titulo}
                </Typography>
                <Typography color="text.secondary">{texto}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Box>

      <Box component="section" aria-labelledby="datos-clave">
        <Typography id="datos-clave" component="h2" variant="h2" gutterBottom>
          Un intercambio, dos personas que ganan
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 900 }}>
          Cada acuerdo conserva el valor de las habilidades y calcula quién debe
          compensar la diferencia. Al finalizar, ambas partes pueden calificar el
          intercambio y alimentar la reputación de la comunidad.
        </Typography>
        <Box
          component="dl"
          sx={{
            display: "grid",
            gap: 2,
            mt: 3,
            mb: 0,
            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
          }}
        >
          {METRICAS.map((metrica) => (
            <Card key={metrica.etiqueta} component="div" sx={{ p: 2 }}>
              <Typography
                component="dt"
                variant="h2"
                sx={{ color: "primary.main" }}
              >
                {metrica.valor}
              </Typography>
              <Typography component="dd" color="text.secondary" sx={{ m: 0 }}>
                {metrica.etiqueta}
              </Typography>
            </Card>
          ))}
        </Box>
      </Box>
    </Stack>
  );
}
