import { Typography } from "@mui/material";
import { useState } from "react";

/**
 * Proporciones reales de los PNG de marca. Se usan como atributos `width` y
 * `height` para reservar el espacio antes de que cargue la imagen; el tamaño
 * visible se controla por estilos.
 */
const DIMENSIONES: Record<string, { ancho: number; alto: number }> = {
  "/img/logo/logo-completo.png": { ancho: 2033, alto: 612 },
  "/img/logo/logo-horizontal-blanco.png": { ancho: 2152, alto: 612 },
  "/img/logo/logo-icono-blanco.png": { ancho: 539, alto: 612 },
};

type LogoMarcaProps = {
  src: string;
  alt: string;
  /** Alto visible en px. Si se omite, la imagen conserva su proporción. */
  alto?: number;
  /** Ancho máximo visible en px, para el logotipo de las pantallas de acceso. */
  anchoMaximo?: number;
  cargaInmediata?: boolean;
  /** Color del respaldo textual sobre superficies oscuras o claras del tema. */
  tonoRespaldo?: "contraste" | "texto";
};

/**
 * Imagen de marca con dimensiones reservadas, política de carga y respaldo
 * textual cuando el recurso no está disponible.
 */
export function LogoMarca({
  src,
  alt,
  alto,
  anchoMaximo,
  cargaInmediata = false,
  tonoRespaldo = "contraste",
}: LogoMarcaProps) {
  const [fallo, setFallo] = useState(false);
  const dimensiones = DIMENSIONES[src];

  if (fallo) {
    return (
      <Typography
        component="span"
        variant="h3"
        sx={{
          color: tonoRespaldo === "contraste" ? "primary.contrastText" : "text.primary",
          fontWeight: 700,
          whiteSpace: "nowrap",
        }}
      >
        SkillMatch
      </Typography>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={dimensiones?.ancho}
      height={dimensiones?.alto}
      loading={cargaInmediata ? "eager" : "lazy"}
      onError={() => setFallo(true)}
      style={{
        display: "block",
        height: alto === undefined ? "auto" : `${alto}px`,
        width: alto === undefined ? "100%" : "auto",
        maxWidth: anchoMaximo === undefined ? undefined : `${anchoMaximo}px`,
      }}
    />
  );
}
