import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderizar } from "../test/utilidades";
import { declaracionesBase, declaracionesEnAncho } from "../test/estilos";
import { Carrusel, INTERVALO_CARRUSEL } from "./Carrusel";

/** Simula la preferencia del sistema de movimiento reducido. */
function simularMovimientoReducido() {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((consulta: string) => ({
      matches: consulta.includes("prefers-reduced-motion"),
      media: consulta,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    })),
  );
}

/** La diapositiva que el usuario ve en este momento. */
function diapositivaVisible(): HTMLElement {
  const visible = document.querySelector<HTMLElement>(
    '[role="group"]:not([aria-hidden="true"])',
  );
  if (!visible) throw new Error("No hay diapositiva visible");
  return visible;
}

function tituloVisible(): string {
  return within(diapositivaVisible()).getByRole("heading", { level: 3 })
    .textContent as string;
}

/** Adelanta los temporizadores simulados dentro de `act`. */
function avanzar(milisegundos: number) {
  act(() => {
    vi.advanceTimersByTime(milisegundos);
  });
}

describe("Carrusel", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("ofrece cuatro diapositivas con título, texto, botón e ilustración", () => {
    renderizar(<Carrusel />);

    const diapositivas = screen.getAllByRole("group", { hidden: true });
    expect(diapositivas).toHaveLength(4);

    for (const diapositiva of diapositivas) {
      expect(
        within(diapositiva).getByRole("heading", { level: 3, hidden: true })
          .textContent,
      ).not.toBe("");
      expect(
        within(diapositiva).getByRole("link", { hidden: true }).textContent,
      ).not.toBe("");

      const ilustracion = diapositiva.querySelector("svg");
      expect(ilustracion).not.toBeNull();
      expect(ilustracion).toHaveAttribute("aria-hidden", "true");
      expect(ilustracion).toHaveAttribute("focusable", "false");
    }
  });

  it("muestra una sola diapositiva y oculta las demás del foco y de la lectura", () => {
    renderizar(<Carrusel />);

    const diapositivas = screen.getAllByRole("group", { hidden: true });
    const ocultas = diapositivas.filter(
      (diapositiva) => diapositiva.getAttribute("aria-hidden") === "true",
    );

    expect(ocultas).toHaveLength(3);
    for (const oculta of ocultas) {
      expect(getComputedStyle(oculta).visibility).toBe("hidden");
    }
    expect(getComputedStyle(diapositivaVisible()).visibility).toBe("visible");
  });

  it("se declara como región con descripción de rol y nombre accesible", () => {
    renderizar(<Carrusel />);

    const region = screen.getByRole("region", { name: "Novedades" });
    expect(region).toHaveAttribute("aria-roledescription", "carrusel");

    const diapositiva = diapositivaVisible();
    expect(diapositiva).toHaveAttribute("aria-roledescription", "diapositiva");
    expect(diapositiva).toHaveAttribute("aria-label", "1 de 4");
  });

  it("nombra las flechas y los indicadores y marca el indicador activo", () => {
    renderizar(<Carrusel />);

    expect(
      screen.getByRole("button", { name: "Diapositiva anterior" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Diapositiva siguiente" }),
    ).toBeInTheDocument();

    for (let indice = 1; indice <= 4; indice += 1) {
      const indicador = screen.getByRole("button", {
        name: new RegExp(`^Ir a la diapositiva ${indice}: `),
      });
      expect(indicador.getAttribute("aria-current")).toBe(
        indice === 1 ? "true" : null,
      );
      // Los controles son botones nativos: Enter y Espacio los activan.
      expect(indicador.tagName).toBe("BUTTON");
    }
  });

  it("ordena los controles para el recorrido con el teclado", () => {
    renderizar(<Carrusel />);

    const controles = screen
      .getAllByRole("button")
      .map((boton) => boton.getAttribute("aria-label"));

    expect(controles).toEqual([
      "Diapositiva anterior",
      "Ir a la diapositiva 1: Publica lo que sabes",
      "Ir a la diapositiva 2: Encuentra compatibilidad",
      "Ir a la diapositiva 3: Acuerda con transparencia",
      "Ir a la diapositiva 4: Construye reputación",
      "Diapositiva siguiente",
    ]);
  });

  it("centra y envuelve los controles en ancho reducido, sin desbordar", () => {
    renderizar(<Carrusel />);

    const fila = screen.getByRole("button", { name: "Diapositiva anterior" })
      .parentElement;
    expect(fila).not.toBeNull();
    expect(fila).toContainElement(
      screen.getByRole("button", { name: "Diapositiva siguiente" }),
    );

    // En ancho reducido la fila se centra, se envuelve y aprieta su separación
    // y su relleno; con `space-between` y la separación ancha el botón de
    // avanzar desbordaba a 320 px y la tarjeta lo recortaba.
    const base = declaracionesBase(fila!);
    expect(base).toContain("justify-content:center");
    expect(base).toContain("flex-wrap:wrap");
    expect(base).toContain("gap:4px");
    expect(base).toContain("padding-left:8px");
    expect(base).toContain("padding-right:8px");

    const ancho = declaracionesEnAncho(fila!, 900);
    expect(ancho).toContain("justify-content:space-between");
    expect(ancho).toContain("gap:16px");
    expect(ancho).toContain("padding-left:24px");
    expect(ancho).toContain("padding-right:24px");
  });

  it("cambia de diapositiva con las flechas y con los indicadores", () => {
    renderizar(<Carrusel />);

    expect(tituloVisible()).toBe("Publica lo que sabes");

    fireEvent.click(screen.getByRole("button", { name: "Diapositiva siguiente" }));
    expect(tituloVisible()).toBe("Encuentra compatibilidad");

    fireEvent.click(
      screen.getByRole("button", { name: /^Ir a la diapositiva 4: / }),
    );
    expect(tituloVisible()).toBe("Construye reputación");
    expect(diapositivaVisible()).toHaveAttribute("aria-label", "4 de 4");

    fireEvent.click(screen.getByRole("button", { name: "Diapositiva anterior" }));
    expect(tituloVisible()).toBe("Acuerda con transparencia");
  });

  it("anuncia la posición cada vez que cambia la diapositiva", () => {
    renderizar(<Carrusel />);

    fireEvent.click(screen.getByRole("button", { name: "Diapositiva siguiente" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Diapositiva 2 de 4: Encuentra compatibilidad",
    );
  });

  it("avanza solo cada 6 segundos", () => {
    renderizar(<Carrusel />);

    expect(tituloVisible()).toBe("Publica lo que sabes");

    avanzar(INTERVALO_CARRUSEL);
    expect(tituloVisible()).toBe("Encuentra compatibilidad");

    avanzar(INTERVALO_CARRUSEL);
    expect(tituloVisible()).toBe("Acuerda con transparencia");
  });

  it("pausa el avance con el puntero encima y lo reanuda al salir", () => {
    renderizar(<Carrusel />);
    const region = screen.getByRole("region", { name: "Novedades" });

    fireEvent.mouseOver(region);
    avanzar(INTERVALO_CARRUSEL);
    expect(tituloVisible()).toBe("Publica lo que sabes");

    fireEvent.mouseOut(region, { relatedTarget: document.body });
    avanzar(INTERVALO_CARRUSEL);
    expect(tituloVisible()).toBe("Encuentra compatibilidad");
  });

  it("pausa el avance mientras el foco permanece dentro", () => {
    renderizar(<Carrusel />);
    const region = screen.getByRole("region", { name: "Novedades" });
    const anterior = screen.getByRole("button", {
      name: "Diapositiva anterior",
    });

    fireEvent.focusIn(anterior);
    avanzar(INTERVALO_CARRUSEL);
    expect(tituloVisible()).toBe("Publica lo que sabes");

    fireEvent.focusOut(region, { relatedTarget: document.body });
    avanzar(INTERVALO_CARRUSEL);
    expect(tituloVisible()).toBe("Encuentra compatibilidad");
  });

  it("no vuelve a avanzar solo después de una interacción manual", () => {
    renderizar(<Carrusel />);

    fireEvent.click(screen.getByRole("button", { name: "Diapositiva siguiente" }));
    expect(tituloVisible()).toBe("Encuentra compatibilidad");

    avanzar(INTERVALO_CARRUSEL * 3);
    expect(tituloVisible()).toBe("Encuentra compatibilidad");
  });

  it("respeta el movimiento reducido sin avance ni transición", () => {
    simularMovimientoReducido();
    renderizar(<Carrusel />);

    const visible = diapositivaVisible();
    expect(declaracionesBase(visible)).toContain("transition:none");

    avanzar(INTERVALO_CARRUSEL * 3);
    expect(tituloVisible()).toBe("Publica lo que sabes");

    // Las cuatro diapositivas siguen siendo alcanzables con los indicadores.
    fireEvent.click(
      screen.getByRole("button", { name: /^Ir a la diapositiva 4: / }),
    );
    expect(tituloVisible()).toBe("Construye reputación");
  });
});
