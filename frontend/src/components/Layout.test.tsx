import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { obtenerSesion } from "../api/skillmatch";
import { Layout } from "../components/Layout";
import { tema } from "../theme";
import { renderizar } from "../test/utilidades";
import { SESION_LAURA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return { ...actual, obtenerSesion: vi.fn() };
});

/** Convierte un token hexadecimal del tema al formato que devuelve `jsdom`. */
function rgb(hex: string): string {
  const [r, g, b] = hex
    .replace("#", "")
    .match(/../g)!
    .map((canal) => parseInt(canal, 16));
  return `rgb(${r}, ${g}, ${b})`;
}

function Pagina() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<p>Inicio contenido</p>} />
        <Route path="/perfil" element={<p>Perfil contenido</p>} />
        <Route path="/login" element={<p>Login contenido</p>} />
      </Route>
    </Routes>
  );
}

function simularPantallaMovil() {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((consulta: string) => ({
      matches: true,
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

describe("Layout", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("permite navegar con teclado y activa el enlace de la ruta actual", async () => {
    const usuario = userEvent.setup();
    renderizar(<Pagina />);

    await screen.findByRole("link", { name: "Mi perfil" });
    const enlaceSaltar = screen.getByRole("link", {
      name: "Saltar al contenido",
    });
    const enlaceInicio = screen.getByRole("link", { name: "SkillMatch" });

    await usuario.tab();
    expect(enlaceSaltar).toHaveFocus();
    await usuario.tab();
    expect(enlaceInicio).toHaveFocus();

    const enlacePerfil = screen.getByRole("link", { name: "Mi perfil" });
    enlacePerfil.focus();
    await usuario.keyboard("{Enter}");

    expect(await screen.findByText("Perfil contenido")).toBeInTheDocument();
    expect(enlacePerfil).toHaveAttribute("aria-current", "page");
  });

  it("presenta la barra en azul de marca con el nombre y la navegación en blanco", async () => {
    renderizar(<Pagina />);

    const marca = await screen.findByRole("link", { name: "SkillMatch" });
    const barra = marca.closest("header")!;
    const estilosBarra = getComputedStyle(barra);

    expect(estilosBarra.backgroundColor).toBe(rgb(tema.palette.primary.main));
    expect(getComputedStyle(marca).color).toBe(
      rgb(tema.palette.primary.contrastText),
    );

    const enlacePerfil = screen.getByRole("link", { name: "Mi perfil" });
    expect(getComputedStyle(enlacePerfil).color).toBe(
      rgb(tema.palette.primary.contrastText),
    );
  });

  it("marca el enlace activo con subrayado blanco de 3 px", async () => {
    renderizar(<Pagina />, "/perfil");

    const enlacePerfil = await screen.findByRole("link", { name: "Mi perfil" });
    const estilos = getComputedStyle(enlacePerfil);

    expect(estilos.color).toBe(rgb(tema.palette.primary.contrastText));
    expect(estilos.borderBottomStyle).toBe("solid");
    expect(estilos.borderBottomWidth).toBe("3px");
    expect(estilos.borderBottomColor).toBe(
      rgb(tema.palette.primary.contrastText),
    );
  });

  it("muestra el botón de cerrar sesión con borde y texto blancos", async () => {
    renderizar(<Pagina />);

    const boton = await screen.findByRole("button", { name: "Cerrar sesión" });
    const estilos = getComputedStyle(boton);
    expect(estilos.color).toBe(rgb(tema.palette.primary.contrastText));
    expect(estilos.borderColor).toContain("255, 255, 255");
  });

  it("abre la navegación en un cajón accesible en pantallas pequeñas", async () => {
    simularPantallaMovil();
    const usuario = userEvent.setup();
    renderizar(<Pagina />);

    const abrirMenu = await screen.findByRole("button", {
      name: "Abrir menú de navegación",
    });
    expect(
      screen.queryByRole("navigation", { name: "Navegación principal" }),
    ).not.toBeInTheDocument();

    await usuario.click(abrirMenu);

    expect(
      await screen.findByRole("dialog", { name: "Menú" }),
    ).toBeInTheDocument();
    expect(abrirMenu.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(
      screen
        .getByRole("button", { name: "Cerrar menú" })
        .querySelector("svg"),
    ).toHaveAttribute("aria-hidden", "true");
    expect(
      screen.getByRole("navigation", {
        name: "Navegación principal móvil",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mi perfil" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Certificación" }),
    ).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Cerrar menú" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(abrirMenu).toHaveFocus();
  });

  it("marca el enlace activo, cierra con Escape y devuelve el foco", async () => {
    simularPantallaMovil();
    const usuario = userEvent.setup();
    renderizar(<Pagina />, "/perfil");

    const abrirMenu = await screen.findByRole("button", {
      name: "Abrir menú de navegación",
    });
    await usuario.click(abrirMenu);

    await screen.findByRole("dialog", { name: "Menú" });
    expect(screen.getByRole("link", { name: "Mi perfil" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await usuario.keyboard("{Escape}");

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(abrirMenu).toHaveFocus();
  });

  it("actualiza el título y el foco al navegar, sin moverlo en el montaje inicial", async () => {
    const usuario = userEvent.setup();
    renderizar(<Pagina />);

    await screen.findByText("Inicio contenido");
    const principal = screen.getByRole("main");

    await waitFor(() =>
      expect(document.title).toBe("Inicio · SkillMatch"),
    );
    expect(principal).not.toHaveFocus();
    expect(screen.getByText("Página actual: Inicio")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Saltar al contenido" }),
    ).toHaveAttribute("href", "#contenido");

    await usuario.click(screen.getByRole("link", { name: "Mi perfil" }));

    expect(await screen.findByText("Perfil contenido")).toBeInTheDocument();
    await waitFor(() =>
      expect(document.title).toBe("Mi perfil · SkillMatch"),
    );
    await waitFor(() => expect(principal).toHaveFocus());
    expect(
      screen.getByText("Página actual: Mi perfil"),
    ).toBeInTheDocument();
  });

  it("anuncia la expiración de la sesión en el encabezado", async () => {
    renderizar(<Pagina />);
    await screen.findByRole("link", { name: "Mi perfil" });

    act(() => {
      window.dispatchEvent(new CustomEvent("skillmatch:unauthorized"));
    });

    expect(
      await screen.findByText(/Tu sesión terminó\. Inicia sesión de nuevo/),
    ).toBeInTheDocument();
  });

  it("muestra el pie de página con fondo azul y texto blanco", async () => {
    renderizar(<Pagina />);
    await screen.findByRole("link", { name: "Mi perfil" });
    const pie = screen.getByText(/intercambio de habilidades entre personas/).closest("footer")!;
    expect(getComputedStyle(pie).backgroundColor).toBe(rgb(tema.palette.primary.main));
    expect(getComputedStyle(pie).color).toBe(rgb(tema.palette.primary.contrastText));
  });
});