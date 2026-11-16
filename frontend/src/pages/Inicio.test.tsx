import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

import { screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { obtenerSesion } from "../api/skillmatch";
import { tema } from "../theme";
import { declaracionesBase, declaracionesEnAncho } from "../test/estilos";
import { renderizar } from "../test/utilidades";
import { SESION_ANONIMA } from "../test/datos";
import { Inicio } from "./Inicio";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return { ...actual, obtenerSesion: vi.fn() };
});

/** Cuenta las rutas reales de `/api/v1` en el backend, sin valores escritos a mano. */
function rutasDeLaApi(): number {
  const directorio = resolve(import.meta.dirname, "../../../backend/api");
  const patron = /^@bp\.(get|post|put|patch|delete)\(/;
  return readdirSync(directorio)
    .filter((archivo) => archivo.endsWith(".py"))
    .flatMap((archivo) =>
      readFileSync(join(directorio, archivo), "utf8").split("\n"),
    )
    .filter((linea) => patron.test(linea.trim())).length;
}

describe("Inicio", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_ANONIMA);
  });

  // Debe ejecutarse antes que el resto: React resuelve el fragmento diferido
  // una sola vez por archivo, así que el estado de progreso solo se observa en
  // el primer montaje.
  it("muestra un progreso y carga el carrusel de forma diferida", async () => {
    renderizar(<Inicio />);

    // El fragmento del carrusel todavía no llegó: hay progreso y la página sigue.
    expect(screen.getByTestId("esqueleto-carrusel")).toBeInTheDocument();
    expect(screen.getByText("Cargando novedades…")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Cómo funciona" }),
    ).toBeInTheDocument();

    const region = await screen.findByRole(
      "region",
      { name: "Novedades" },
      { timeout: 5000 },
    );
    expect(region).toHaveAttribute("aria-roledescription", "carrusel");
    expect(screen.queryByTestId("esqueleto-carrusel")).not.toBeInTheDocument();
  });

  it("apila el hero en una columna y lo abre en dos desde 900 px", () => {
    renderizar(<Inicio />);

    const heroe = screen.getByRole("region", {
      name: /Conectando talentos, impulsando proyectos/i,
    });

    expect(declaracionesBase(heroe)).toContain("grid-template-columns:1fr");
    expect(declaracionesEnAncho(heroe, 900)).toContain(
      "grid-template-columns:55fr 45fr",
    );
  });

  it("toma el degradado del tema y oculta la ilustración a las tecnologías de asistencia", () => {
    renderizar(<Inicio />);

    const heroe = screen.getByRole("region", {
      name: /Conectando talentos, impulsando proyectos/i,
    });
    const estilos = getComputedStyle(heroe);

    expect(estilos.backgroundImage).toContain(tema.palette.primary.main);
    expect(estilos.backgroundImage).toContain(tema.palette.secondary.main);

    const ilustracion = heroe.querySelector("svg");
    expect(ilustracion).not.toBeNull();
    expect(ilustracion).toHaveAttribute("aria-hidden", "true");
    expect(ilustracion).toHaveAttribute("focusable", "false");

    // El título sigue siendo el encabezado principal del hero.
    expect(within(heroe).getByRole("heading", { level: 1 })).toHaveTextContent(
      "Conectando talentos, impulsando proyectos",
    );
  });

  it("muestra cuatro tarjetas con ícono, encabezado y descripción", () => {
    renderizar(<Inicio />);

    const seccion = screen.getByRole("region", { name: "Cómo funciona" });
    const tarjetas = within(seccion).getAllByRole("article");

    expect(tarjetas).toHaveLength(4);
    for (const tarjeta of tarjetas) {
      expect(
        within(tarjeta).getByRole("heading", { level: 3 }).textContent,
      ).not.toBe("");
      expect(tarjeta.querySelector("svg[aria-hidden='true']")).not.toBeNull();
    }

    const cuadricula = tarjetas[0].parentElement!;
    expect(declaracionesBase(cuadricula)).toContain("grid-template-columns:1fr");
    expect(declaracionesEnAncho(cuadricula, 600)).toContain(
      "grid-template-columns:1fr 1fr",
    );
    expect(declaracionesEnAncho(cuadricula, 1200)).toContain(
      "grid-template-columns:repeat(4, 1fr)",
    );
  });

  it("resume el proyecto con las cifras reales y sus etiquetas", () => {
    renderizar(<Inicio />);

    const franja = screen.getByRole("region", {
      name: /Un intercambio, dos personas que ganan/i,
    });
    const terminos = within(franja).getAllByRole("term");
    const definiciones = within(franja).getAllByRole("definition");

    expect(terminos.map((nodo) => nodo.textContent)).toEqual([
      "90",
      "132",
      "21",
    ]);
    expect(definiciones.map((nodo) => nodo.textContent)).toEqual([
      "pruebas del backend",
      "pruebas del frontend",
      "rutas de la API",
    ]);

    // La cifra de rutas se contrasta con el backend real, no con un literal.
    expect(Number(terminos[2].textContent)).toBe(rutasDeLaApi());
  });

  it("describe la compensación sin usar las palabras prohibidas", () => {
    const { container } = renderizar(<Inicio />);

    expect(container.textContent).not.toMatch(/\bjust[oa]s?\b/i);
    expect(container.textContent).toMatch(
      /compensación calculada y transparente/i,
    );
  });
});
