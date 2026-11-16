import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {
  Box,
  Button,
  Card,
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

/** Marco común de las ilustraciones de respaldo. */
function Ilustracion({ children }: { children: ReactNode }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 320 240"
      aria-hidden="true"
      focusable="false"
      sx={{ width: "100%", height: "auto", maxWidth: 320, display: "block", mx: "auto" }}
    >
      {children}
    </Box>
  );
}

function IlustracionIntercambia() {
  return (
    <Ilustracion>
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity="0.8">
        <rect x="70" y="70" width="180" height="110" rx="14" />
        <rect x="110" y="40" width="100" height="50" rx="10" />
      </g>
      <g fill="currentColor" opacity="0.12">
        <rect x="70" y="70" width="180" height="110" rx="14" />
      </g>
      <g fill="currentColor" opacity="0.85">
        <rect x="95" y="100" width="70" height="8" rx="4" />
        <rect x="95" y="120" width="110" height="8" rx="4" />
        <rect x="95" y="140" width="80" height="8" rx="4" />
      </g>
      <g stroke="currentColor" strokeWidth="6" strokeLinecap="round" opacity="0.9">
        <path d="M60 200 L260 200" />
        <path d="M260 200 l-18 -10" />
        <path d="M260 200 l-18 10" />
      </g>
    </Ilustracion>
  );
}

function IlustracionCoincidencias() {
  return (
    <Ilustracion>
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity="0.8">
        <circle cx="120" cy="110" r="52" />
        <circle cx="200" cy="110" r="52" />
      </g>
      <g fill="currentColor" opacity="0.15">
        <path d="M160 64 A52 52 0 0 1 160 156 A52 52 0 0 1 160 64 Z" />
      </g>
      <g fill="currentColor" opacity="0.85">
        <circle cx="120" cy="105" r="10" />
        <circle cx="200" cy="105" r="10" />
        <rect x="100" y="135" width="40" height="8" rx="4" />
        <rect x="180" y="135" width="40" height="8" rx="4" />
      </g>
    </Ilustracion>
  );
}

function IlustracionCompensacion() {
  return (
    <Ilustracion>
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity="0.8">
        <rect x="90" y="40" width="140" height="170" rx="16" />
      </g>
      <g fill="currentColor" opacity="0.12">
        <rect x="90" y="40" width="140" height="170" rx="16" />
      </g>
      <g fill="currentColor" opacity="0.85">
        <rect x="115" y="70" width="90" height="18" rx="6" />
        <rect x="115" y="105" width="35" height="20" rx="6" opacity="0.6" />
        <rect x="155" y="105" width="35" height="20" rx="6" opacity="0.6" />
        <rect x="115" y="132" width="35" height="20" rx="6" opacity="0.6" />
        <rect x="155" y="132" width="35" height="20" rx="6" opacity="0.6" />
        <rect x="115" y="165" width="75" height="10" rx="5" />
      </g>
      <g stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity="0.9">
        <path d="M50 150 h30" />
        <path d="M240 150 h30" />
      </g>
    </Ilustracion>
  );
}

function IlustracionConfianza() {
  return (
    <Ilustracion>
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity="0.8">
        <path d="M160 40 L240 70 V120 C240 165 205 195 160 210 C115 195 80 165 80 120 V70 Z" />
      </g>
      <g fill="currentColor" opacity="0.12">
        <path d="M160 40 L240 70 V120 C240 165 205 195 160 210 C115 195 80 165 80 120 V70 Z" />
      </g>
      <g stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9">
        <path d="M120 125 l28 28 52 -60" />
      </g>
    </Ilustracion>
  );
}

interface Diapositiva {
  titulo: string;
  texto: string;
  cta: string;
  href: string;
  imagen: string;
  alt: string;
  Respaldo: () => ReactNode;
}

const DIAPOSITIVAS: Diapositiva[] = [
  {
    titulo: "Intercambia lo que sabes",
    texto:
      "Publica tus habilidades y encuentra personas interesadas en aprender contigo o en compartir lo que saben.",
    cta: "Ir a mi perfil",
    href: "/perfil",
    imagen: "/img/carrusel/slide-1.webp",
    alt: "Persona trabajando en su computador portátil",
    Respaldo: IlustracionIntercambia,
  },
  {
    titulo: "Encuentra coincidencias",
    texto:
      "Descubre oportunidades de intercambio según lo que ofreces y lo que buscas dentro de la comunidad.",
    cta: "Ver coincidencias",
    href: "/matches",
    imagen: "/img/carrusel/slide-2.webp",
    alt: "Dos personas conversando en una mesa",
    Respaldo: IlustracionCoincidencias,
  },
  {
    titulo: "Compensación calculada y transparente",
    texto:
      "Compara el valor de cada habilidad y acuerda una compensación clara cuando el intercambio no es equivalente.",
    cta: "Revisar acuerdos",
    href: "/acuerdos",
    imagen: "/img/carrusel/slide-3.webp",
    alt: "Calculadora y cuaderno sobre un escritorio",
    Respaldo: IlustracionCompensacion,
  },
  {
    titulo: "Construye confianza",
    texto:
      "Fortalece tu reputación con certificaciones y calificaciones que respalden tu experiencia.",
    cta: "Ver certificación",
    href: "/certificacion",
    imagen: "/img/carrusel/slide-4.webp",
    alt: "Apretón de manos con entrega de un certificado",
    Respaldo: IlustracionConfianza,
  },
];

function ImagenDiapositiva({
  src,
  alt,
  eager,
  Respaldo,
}: {
  src: string;
  alt: string;
  eager: boolean;
  Respaldo: () => ReactNode;
}) {
  const [fallo, setFallo] = useState(false);

  return (
    <Box
      sx={{
        width: "100%",
        aspectRatio: "3 / 2",
        borderRadius: "16px",
        overflow: "hidden",
        bgcolor: "action.hover",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {fallo ? (
        <Box sx={{ width: "100%", p: 2, color: "primary.main" }}>
          <Respaldo />
        </Box>
      ) : (
        <img
          src={src}
          alt={alt}
          width={600}
          height={400}
          loading={eager ? "eager" : "lazy"}
          onError={() => setFallo(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
            display: "block",
          }}
        />
      )}
    </Box>
  );
}

export function Carrusel() {
  const [indice, setIndice] = useState(0);
  const [interaccionManual, setInteraccionManual] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [anuncio, setAnuncio] = useState("");
  const reduceMovimiento = useMediaQuery("(prefers-reduced-motion: reduce)");
  const temporizador = useRef<number | null>(null);

  const total = DIAPOSITIVAS.length;
  const irA = useCallback(
    (nuevo: number, manual = true) => {
      setIndice((nuevo + total) % total);
      if (manual) setInteraccionManual(true);
    },
    [total],
  );

  useEffect(() => {
    const actual = DIAPOSITIVAS[indice];
    setAnuncio(`Diapositiva ${indice + 1} de ${total}: ${actual.titulo}`);
  }, [indice, total]);

  useEffect(() => {
    if (reduceMovimiento || interaccionManual || pausado) return;
    temporizador.current = window.setInterval(() => {
      setIndice((i) => (i + 1) % total);
    }, INTERVALO_CARRUSEL);
    return () => {
      if (temporizador.current) window.clearInterval(temporizador.current);
    };
  }, [reduceMovimiento, interaccionManual, pausado, total]);

  function alEntrarFoco(evento: FocusEvent<HTMLElement>) {
    if (evento.currentTarget.contains(evento.target)) setPausado(true);
  }
  function alSalirFoco(evento: FocusEvent<HTMLElement>) {
    if (!evento.currentTarget.contains(evento.relatedTarget as Node | null)) {
      setPausado(false);
    }
  }

  return (
    <Box
      component="section"
      role="region"
      aria-label="Novedades"
      aria-roledescription="carrusel"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={alEntrarFoco}
      onBlur={alSalirFoco}
    >
      <Typography component="h2" variant="h2" gutterBottom>
        Novedades
      </Typography>

      <Card sx={{ position: "relative", overflow: "hidden" }}>
        <Box sx={{ position: "relative", minHeight: ALTO_CARRUSEL }}>
          {DIAPOSITIVAS.map((d, i) => {
            const visible = i === indice;
            return (
              <Box
                key={d.titulo}
                role="group"
                aria-roledescription="diapositiva"
                aria-label={`${i + 1} de ${total}`}
                aria-hidden={visible ? undefined : "true"}
                sx={{
                  position: visible ? "relative" : "absolute",
                  inset: 0,
                  visibility: visible ? "visible" : "hidden",
                  opacity: visible ? 1 : 0,
                  transition: reduceMovimiento ? "none" : "opacity 400ms ease",
                  p: { xs: 3, md: 4 },
                }}
              >
                <Box
                  sx={{
                    display: "grid",
                    gap: 3,
                    alignItems: "center",
                    gridTemplateColumns: { xs: "1fr", md: "55fr 45fr" },
                  }}
                >
                  <Stack spacing={2}>
                    <Typography component="h3" variant="h3">
                      {d.titulo}
                    </Typography>
                    <Typography color="text.secondary">{d.texto}</Typography>
                    <Box>
                      <Button component={RouterLink} to={d.href} variant="contained">
                        {d.cta}
                      </Button>
                    </Box>
                  </Stack>
                  <Box sx={{ order: { xs: -1, md: 0 } }}>
                    <ImagenDiapositiva
                      src={d.imagen}
                      alt={d.alt}
                      eager={i === 0}
                      Respaldo={d.Respaldo}
                    />
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: { xs: "center", md: "space-between" },
            alignItems: "center",
            flexWrap: "wrap",
            gap: { xs: 0.5, md: 2 },
            px: { xs: 1, md: 3 },
            pb: 2,
          }}
        >
          <IconButton aria-label="Diapositiva anterior" onClick={() => irA(indice - 1)}>
            <ChevronLeftIcon aria-hidden="true" />
          </IconButton>

          <Stack direction="row" spacing={0.5} component="span">
            {DIAPOSITIVAS.map((d, i) => (
              <IconButton
                key={d.titulo}
                aria-label={`Ir a la diapositiva ${i + 1}: ${d.titulo}`}
                aria-current={i === indice ? "true" : undefined}
                onClick={() => irA(i)}
                size="small"
                sx={{
                  width: 12,
                  height: 12,
                  p: 0,
                  m: 0.5,
                  borderRadius: "50%",
                  bgcolor: i === indice ? "primary.main" : "action.disabled",
                  "&:hover": { bgcolor: i === indice ? "primary.dark" : "action.active" },
                }}
              >
                <span />
              </IconButton>
            ))}
          </Stack>

          <IconButton aria-label="Diapositiva siguiente" onClick={() => irA(indice + 1)}>
            <ChevronRightIcon aria-hidden="true" />
          </IconButton>
        </Box>
      </Card>

      <RegionAnuncio mensaje={anuncio} />
    </Box>
  );
}