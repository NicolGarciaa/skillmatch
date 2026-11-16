import { createTheme } from "@mui/material/styles";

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

declare module "@mui/material/styles" {
  interface Theme {
    paletaMarca: {
      /** Degradado reutilizable del hero y del panel de acceso. */
      degradado: string;
    };
  }
  interface ThemeOptions {
    paletaMarca?: {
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
  paletaMarca: { degradado: DEGRADADO },
});

export const tema = createTheme(base, {
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollPaddingTop: "88px" },
        "h1, h2, h3, h4, h5, h6": { scrollMarginTop: "88px" },
        // La barra pasa a superficie clara: el contorno toma el primario del
        // tema para seguir siendo visible sobre blanco y sobre el degradado.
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
    MuiCard: {
      // La sombra suave viene de la elevación 1 del tema; aquí solo se ajusta
      // el radio de tarjeta, sin imponer altura global.
      defaultProps: { elevation: 1 },
      styleOverrides: {
        root: { borderRadius: RADIO_TARJETA },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableRipple: false },
      styleOverrides: {
        root: {
          // Doble anillo derivado del tema: contorno interior sobre la
          // superficie y halo en el primario, visibles también sobre botones
          // rellenos del propio color primario.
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
