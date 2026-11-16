import { alpha, createTheme } from "@mui/material/styles";
import type { Theme } from "@mui/material/styles";

/**
 * Paleta de la identidad visual.
 *
 * Es la única fuente de color de la interfaz: ningún componente ni página
 * declara valores literales, de modo que cambiar un tono aquí cambia todas las
 * pantallas sin tocar sus archivos.
 */
const PALETA = {
  primary: "#1F4E79",
  primaryOscuro: "#163A59",
  acento: "#2E7D32",
  fondo: "#F4F6FA",
  superficie: "#FFFFFF",
  texto: "#111827",
  textoSuave: "#4B5563",
  divisor: "#E5E7EB",
  advertencia: "#a24a00",
  error: "#c62828",
} as const;

/**
 * Degradado de la marca: del primario al acento.
 *
 * El extremo más claro es el acento, así que el texto blanco que se apoya en él
 * conserva el contraste AA (5.13:1 en el acento y 8.66:1 en el primario).
 */
const DEGRADADO = `linear-gradient(135deg, ${PALETA.primary} 0%, ${PALETA.acento} 100%)`;

/** Radio de las tarjetas; botones y campos usan `shape.borderRadius` (12). */
const RADIO_TARJETA = 16;

/** Ancho máximo del contenido principal del espacio de trabajo. */
export const ANCHO_CONTENIDO = 1200;

declare module "@mui/material/styles" {
  interface Theme {
    paletaMarca: {
      primary: string;
      primaryOscuro: string;
      acento: string;
      fondo: string;
      superficie: string;
      texto: string;
      textoSuave: string;
      divisor: string;
      advertencia: string;
      error: string;
      /** Degradado reutilizable del hero y del panel de acceso. */
      degradado: string;
    };
  }
  interface ThemeOptions {
    paletaMarca?: {
      primary?: string;
      primaryOscuro?: string;
      acento?: string;
      fondo?: string;
      superficie?: string;
      texto?: string;
      textoSuave?: string;
      divisor?: string;
      advertencia?: string;
      error?: string;
      degradado?: string;
    };
  }
}

const base = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: PALETA.primary,
      dark: PALETA.primaryOscuro,
      contrastText: PALETA.superficie,
    },
    secondary: { main: PALETA.acento },
    background: { default: PALETA.fondo, paper: PALETA.superficie },
    text: { primary: PALETA.texto, secondary: PALETA.textoSuave },
    divider: PALETA.divisor,
    success: { main: PALETA.acento },
    warning: { main: PALETA.advertencia },
    error: { main: PALETA.error },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: [
      "Segoe UI",
      "system-ui",
      "-apple-system",
      "BlinkMacSystemFont",
      "Roboto",
      "Arial",
      "sans-serif",
    ].join(","),
    h1: { fontSize: "2rem", fontWeight: 700 },
    h2: { fontSize: "1.6rem", fontWeight: 700 },
    h3: { fontSize: "1.25rem", fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  paletaMarca: {
    primary: PALETA.primary,
    primaryOscuro: PALETA.primaryOscuro,
    acento: PALETA.acento,
    fondo: PALETA.fondo,
    superficie: PALETA.superficie,
    texto: PALETA.texto,
    textoSuave: PALETA.textoSuave,
    divisor: PALETA.divisor,
    advertencia: PALETA.advertencia,
    error: PALETA.error,
    degradado: DEGRADADO,
  },
});

export const tema = createTheme(base, {
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: PALETA.fondo },
        html: { scrollPaddingTop: "88px" },
        "h1, h2, h3, h4, h5, h6": { scrollMarginTop: "88px" },
        "*:focus-visible": {
          outline: `3px solid ${base.palette.primary.main}`,
          outlineOffset: 3,
        },
        "@media (prefers-reduced-motion: reduce)": {
          "*, *::before, *::after": {
            animationDuration: "0.01ms !important",
            animationIterationCount: "1 !important",
            transitionDuration: "0.01ms !important",
          },
          html: { scrollBehavior: "auto !important" },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
        }),
      },
    },
    MuiContainer: {
      defaultProps: { maxWidth: false },
    },
    MuiCard: {
      defaultProps: { elevation: 1 },
      styleOverrides: {
        root: { borderRadius: RADIO_TARJETA },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          paddingInline: "1.1rem",
        },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableRipple: false },
      styleOverrides: {
        root: {
          "&:focus-visible": {
            outline: `2px solid ${base.palette.background.paper}`,
            outlineOffset: 2,
            boxShadow: `0 0 0 5px ${base.palette.primary.main}`,
          },
          "@media (pointer: coarse), (max-width: 600px)": {
            minHeight: 44,
            minWidth: 44,
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: { fullWidth: true, margin: "normal" },
    },
  },
});

/**
 * Estilos reutilizables para enlaces de navegación sobre fondo primario.
 */
export const estilosNavSobrePrimario = {
  base: (activo: boolean) => ({
    color: "primary.contrastText",
    fontWeight: activo ? 700 : 500,
    borderBottom: activo ? "3px solid" : "3px solid transparent",
    borderBottomColor: activo ? "primary.contrastText" : "transparent",
    borderRadius: 1,
    px: 1,
    py: 0.5,
    "&:hover": {
      backgroundColor: alpha(PALETA.superficie, 0.12),
    },
    "&:focus-visible": {
      outline: `2px solid ${PALETA.superficie}`,
      outlineOffset: "2px",
    },
  }),
};
