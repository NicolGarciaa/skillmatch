import { describe, expect, it } from "vitest";

import { tema } from "./theme";

type EstilosBaseline = Record<string, Record<string, unknown>>;

/** Verifica un contraste mínimo y, si falla, informa el par y la medida. */
function exigirContraste(fondo: string, texto: string, minimo: number) {
  const medida = contraste(fondo, texto);
  expect(
    medida,
    `contraste de ${texto} sobre ${fondo}: ${medida.toFixed(2)}:1 (mínimo ${minimo}:1)`,
  ).toBeGreaterThanOrEqual(minimo);
}

describe("tema", () => {
  const estilos = tema.components?.MuiCssBaseline
    ?.styleOverrides as EstilosBaseline;

  it("declara los tokens de la identidad visual", () => {
    expect(tema.palette.primary.main).toBe("#1F4E79");
    expect(tema.palette.primary.dark).toBe("#163A59");
    expect(tema.palette.secondary.main).toBe("#2E7D32");
    expect(tema.palette.background.default).toBe("#F4F6FA");
    expect(tema.palette.background.paper).toBe("#FFFFFF");
    expect(tema.palette.text.primary).toBe("#111827");
    expect(tema.palette.text.secondary).toBe("#4B5563");
    expect(tema.palette.divider).toBe("#E5E7EB");
    expect(tema.shape.borderRadius).toBe(12);
  });

  it("expone el degradado en el tema con el acento como extremo más claro", () => {
    const colores = tema.paletaMarca.degradado.match(/#[0-9a-fA-F]{6}/g) ?? [];

    expect(new Set(colores.map((color) => color.toUpperCase()))).toEqual(
      new Set([tema.palette.primary.main, tema.palette.secondary.main]),
    );
    expect(luminancia(tema.palette.secondary.main)).toBeGreaterThan(
      luminancia(tema.palette.primary.main),
    );
  });

  it("refuerza el foco visible con un anillo derivado del tema", () => {
    expect(estilos["*:focus-visible"]).toMatchObject({
      outline: `3px solid ${tema.palette.primary.main}`,
      outlineOffset: 3,
    });

    const boton = tema.components?.MuiButtonBase?.styleOverrides as {
      root: Record<string, Record<string, unknown>>;
    };
    expect(boton.root["&:focus-visible"]).toMatchObject({
      outline: `2px solid ${tema.palette.background.paper}`,
      boxShadow: `0 0 0 5px ${tema.palette.primary.main}`,
    });
    expect(
      boton.root["@media (pointer: coarse), (max-width: 600px)"],
    ).toMatchObject({ minHeight: 44, minWidth: 44 });
  });

  it("reserva espacio para que la barra fija no cubra el destino del foco", () => {
    expect(estilos.html).toMatchObject({ scrollPaddingTop: "88px" });
    expect(estilos["h1, h2, h3, h4, h5, h6"]).toMatchObject({
      scrollMarginTop: "88px",
    });
  });

  it("oscurece la advertencia para que texto e iconos alcancen contraste AA", () => {
    const advertencia = tema.palette.warning.main;
    expect(advertencia).toBe("#a24a00");
    expect(contraste(advertencia, tema.palette.background.paper)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(advertencia, tema.palette.background.default)).toBeGreaterThanOrEqual(4.5);
  });

  it("respeta prefers-reduced-motion", () => {
    expect(estilos["@media (prefers-reduced-motion: reduce)"]).toMatchObject({
      "*, *::before, *::after": {
        animationDuration: "0.01ms !important",
        animationIterationCount: "1 !important",
        transitionDuration: "0.01ms !important",
      },
      html: { scrollBehavior: "auto !important" },
    });
  });

  it("aplica el radio de tarjeta sin imponer altura global", () => {
    const tarjeta = tema.components?.MuiCard as {
      defaultProps?: Record<string, unknown>;
      styleOverrides?: { root?: Record<string, unknown> };
    };

    expect(tarjeta.defaultProps).toMatchObject({ elevation: 1 });
    expect(tarjeta.styleOverrides?.root).toMatchObject({ borderRadius: 16 });
    expect(tarjeta.styleOverrides?.root).not.toHaveProperty("height");
  });

  it("mantiene el texto principal y secundario sobre el fondo y la superficie", () => {
    for (const superficie of [
      tema.palette.background.paper,
      tema.palette.background.default,
    ]) {
      exigirContraste(superficie, tema.palette.text.primary, 4.5);
      exigirContraste(superficie, tema.palette.text.secondary, 4.5);
    }
  });

  it("conserva el texto blanco sobre el extremo más claro del degradado", () => {
    const masClaro = tema.palette.secondary.main;
    exigirContraste(masClaro, tema.palette.primary.contrastText, 4.5);
  });

  it("da contraste suficiente al texto de botón sobre fondos claros", () => {
    const fondosClaros = [
      tema.palette.background.paper,
      tema.palette.background.default,
    ];
    const tonos = [
      tema.palette.primary.main,
      tema.palette.secondary.main,
      tema.palette.warning.main,
      tema.palette.error.main,
    ];

    for (const fondo of fondosClaros) {
      for (const tono of tonos) exigirContraste(fondo, tono, 4.5);
    }
  });

  it("reserva al menos 3:1 a los elementos gráficos esenciales", () => {
    // Barra de puntaje e indicador activo en el primario, estrellas de
    // reputación en la advertencia y bordes informativos en el texto secundario.
    exigirContraste(tema.palette.background.paper, tema.palette.primary.main, 3);
    exigirContraste(tema.palette.background.default, tema.palette.primary.main, 3);
    exigirContraste(tema.palette.background.paper, tema.palette.warning.main, 3);
    exigirContraste(tema.palette.background.paper, tema.palette.text.secondary, 3);
  });

  it("falla cuando un par no alcanza el umbral exigido", () => {
    expect(() =>
      exigirContraste(tema.palette.background.paper, tema.palette.divider, 4.5),
    ).toThrow();
  });
});

function luminancia(color: string): number {
  const canales = color
    .replace("#", "")
    .match(/../g)!
    .map((canal) => parseInt(canal, 16) / 255)
    .map((valor) =>
      valor <= 0.03928 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4,
    );
  return 0.2126 * canales[0] + 0.7152 * canales[1] + 0.0722 * canales[2];
}

function contraste(fondo: string, texto: string): number {
  const [claro, oscuro] = [luminancia(fondo), luminancia(texto)].sort(
    (a, b) => b - a,
  );
  return (claro + 0.05) / (oscuro + 0.05);
}
