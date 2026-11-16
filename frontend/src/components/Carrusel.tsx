import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
} from "@mui/material";
import type { FocusEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import { ALTO_CARRUSEL } from "./carruselMedidas";
import { RegionAnuncio } from "./RegionAnuncio";

/** Milisegundos que el carrusel espera antes de pasar a la diapositiva siguiente. */
export const INTERVALO_CARRUSEL = 6000;

/**
 * Marco común de las ilustraciones: un SVG propio, decorativo y sin colores
 * literales (todo el trazo usa `currentColor` y opacidades).
 */
function Ilustracion({ children }: { children: ReactNode }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 320 240"
      aria-hidden="true"
      focusable="false"
      sx={{ width: "100%", height: "auto", maxWidth: 320, display: "block" }}
    >
      {children}
    </Box>
  );
}

function IlustracionPerfil() {
  return (
    <Ilustracion>
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity="0.9">
        <rect x="56" y="36" width="208" height="168" rx="18" />
      </g>
      <g fill="currentColor" opacity="0.85">
        <circle cx="112" cy="92" r="22" />
        <rect x="148" y="78" width="88" height="10" rx="5" />
        <rect x="148" y="98" width="58" height="10" rx="5" />
        <rect x="84" y="142" width="152" height="10" rx="5" opacity="0.6" />
        <rect x="84" y="164" width="108" height="10" rx="5" opacity="0.6" />
      </g>
    </Ilustracion>
  );
}

function IlustracionCoincidencia() {
  return (
    <Ilustracion>
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity="0.9">
        <circle cx="92" cy="120" r="46" />
        <circle cx="228" cy="120" r="46" />
        <path d="M138 120 L182 120" strokeDasharray="10 10" />
      </g>
      <g fill="currentColor" opacity="0.8">
        <circle cx="92" cy="120" r="16" />
        <circle cx="228" cy="120" r="16" />
      </g>
    </Ilustracion>
  );
}

function IlustracionAcuerdo() {
  return (
    <Ilustracion>
      <g fill="currentColor" opacity="0.85">
        <rect x="66" y="86" width="44" height="114" rx="10" />
        <rect x="210" y="140" width="44" height="60" rx="10" opacity="0.7" />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity="0.9">
        <path d="M124 108 L196 108" />
        <path d="M196 108 l-14 -8" />
        <path d="M196 108 l-14 8" />
        <path d="M196 156 L124 156" />
        <path d="M124 156 l14 -8" />
        <path d="M124 156 l14 8" />
      </g>
    </Ilustracion>
  );
}

function IlustracionReputacion() {
  return (
    <Ilustracion>
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity="0.9">
        <path d="M160 32 L250 66 V128 C250 176 208 202 160 214 C112 202 70 176 70 128 V66 Z" />
      </g>
      <g fill="currentColor" opacity="0.16">
        <path d="M160 32 L250 66 V128 C250 176 208 202 160 214 C112 202 70 176 70 128 V66 Z" />
      </g>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.95"
      >
        <path d="M118 126 L148 156 L204 98" />
      </g>
    </Ilustracion>
  );
}

interface Diapositiva {
  titulo: string;
  texto: string;
  accion: { etiqueta: string; ruta: string };
  Ilustracion: () => ReactNode;
}

const DIAPOSITIVAS: Diapositiva[] = [
  {
    titulo: "Publica lo que sabes",
    texto:
      "Registra tus habilidades con una categoría y un valor de referencia para que el motor pueda compararlas.",
    accion: { etiqueta: "Completar mi perfil", ruta: "/perfil" },
    Ilustracion: IlustracionPerfil,
  },
  {
    titulo: "Encuentra compatibilidad",
    texto:
      "El motor ordena a las personas cuya oferta y búsqueda encajan con la tuya, con el puntaje a la vista.",
    accion: { etiqueta: "Ver coincidencias", ruta: "/matches" },
    Ilustracion: IlustracionCoincidencia,
  },
  {
    titulo: "Acuerda con transparencia",
    texto:
      "El sistema calcula la diferencia de valor entre lo que das y lo que recibes antes de enviar la propuesta.",
    accion: { etiqueta: "Revisar mis acuerdos", ruta: "/acuerdos" },
    Ilustracion: IlustracionAcuerdo,
  },
  {
    titulo: "Construye reputación",
    texto:
      "Solicita certificaciones, recibe calificaciones y muestra tu historial dentro de la comunidad.",
    accion: { etiqueta: "Solicitar certificación", ruta: "/certificacion" },
    Ilustracion: IlustracionReputacion,
  },
];

export function Carrusel() {
  const movimientoReducido = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [activo, setActivo] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [detenido, setDetenido] = useState(false);
  const [anuncio, setAnuncio] = useState("");
  const activoRef = useRef(0);

  useEffect(() => {
    activoRef.current = activo;
  }, [activo]);

  /** Mueve el carrusel y anuncia la nueva posición a las tecnologías de asistencia. */
  const irA = useCallback((indice: number) => {
    const total = DIAPOSITIVAS.length;
    const siguiente = ((indice % total) + total) % total;
    setActivo(siguiente);
    setAnuncio(
      `Diapositiva ${siguiente + 1} de ${total}: ${DIAPOSITIVAS[siguiente].titulo}`,
    );
  }, []);

  // El avance automático se detiene con el puntero encima, con el foco dentro,
  // con movimiento reducido y de forma definitiva tras una interacción manual.
  useEffect(() => {
    if (movimientoReducido || detenido || pausado) return undefined;
    const identificador = window.setInterval(() => {
      irA(activoRef.current + 1);
    }, INTERVALO_CARRUSEL);
    return () => window.clearInterval(identificador);
  }, [detenido, irA, movimientoReducido, pausado]);

  const detener = useCallback(() => setDetenido(true), []);

  const alEnfocar = () => setPausado(true);

  const alDesenfocar = (evento: FocusEvent<HTMLElement>) => {
    // Solo se reanuda cuando el foco sale del carrusel por completo.
    if (!evento.currentTarget.contains(evento.relatedTarget as Node | null)) {
      setPausado(false);
    }
  };

  return (
    <Box
      component="section"
      role="region"
      aria-roledescription="carrusel"
      aria-labelledby="carrusel-titulo"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={alEnfocar}
      onBlur={alDesenfocar}
    >
      <Typography id="carrusel-titulo" component="h2" variant="h2" gutterBottom>
        Novedades
      </Typography>

      <RegionAnuncio mensaje={anuncio} />

      <Card sx={{ overflow: "hidden" }}>
        <Box sx={{ display: "grid", minHeight: ALTO_CARRUSEL }}>
          {DIAPOSITIVAS.map((diapositiva, indice) => {
            const visible = indice === activo;
            const { Ilustracion: Figura } = diapositiva;
            return (
              <Box
                key={diapositiva.titulo}
                role="group"
                aria-roledescription="diapositiva"
                aria-label={`${indice + 1} de ${DIAPOSITIVAS.length}`}
                aria-hidden={visible ? undefined : true}
                sx={{
                  gridArea: "1 / 1",
                  visibility: visible ? "visible" : "hidden",
                  opacity: visible ? 1 : 0,
                  transition: movimientoReducido ? "none" : "opacity 400ms ease",
                }}
              >
                <CardContent
                  sx={{
                    display: "grid",
                    gap: { xs: 3, md: 4 },
                    alignItems: "center",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                    p: { xs: 3, md: 4 },
                  }}
                >
                  <Box>
                    <Typography component="h3" variant="h3" gutterBottom>
                      {diapositiva.titulo}
                    </Typography>
                    <Typography color="text.secondary">
                      {diapositiva.texto}
                    </Typography>
                    <Button
                      component={RouterLink}
                      to={diapositiva.accion.ruta}
                      variant="contained"
                      sx={{ mt: 3 }}
                    >
                      {diapositiva.accion.etiqueta}
                    </Button>
                  </Box>
                  <Box
                    sx={{
                      color: "primary.main",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <Figura />
                  </Box>
                </CardContent>
              </Box>
            );
          })}
        </Box>

        <Stack
          direction="row"
          alignItems="center"
          justifyContent={{ xs: "center", md: "space-between" }}
          spacing={{ xs: 0.5, md: 2 }}
          useFlexGap
          flexWrap="wrap"
          sx={{ px: { xs: 1, md: 3 }, pb: 2 }}
        >
          <IconButton
            aria-label="Diapositiva anterior"
            color="primary"
            onClick={() => {
              detener();
              irA(activo - 1);
            }}
          >
            <ChevronLeftIcon />
          </IconButton>

          <Stack direction="row" spacing={{ xs: 0, md: 1 }}>
            {DIAPOSITIVAS.map((diapositiva, indice) => (
              <IconButton
                key={diapositiva.titulo}
                aria-label={`Ir a la diapositiva ${indice + 1}: ${diapositiva.titulo}`}
                aria-current={indice === activo ? "true" : undefined}
                onClick={() => {
                  detener();
                  irA(indice);
                }}
              >
                <Box
                  component="span"
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    bgcolor:
                      indice === activo ? "primary.main" : "text.secondary",
                  }}
                />
              </IconButton>
            ))}
          </Stack>

          <IconButton
            aria-label="Diapositiva siguiente"
            color="primary"
            onClick={() => {
              detener();
              irA(activo + 1);
            }}
          >
            <ChevronRightIcon />
          </IconButton>
        </Stack>
      </Card>
    </Box>
  );
}
