import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  obtenerCoincidencias,
  obtenerPerfil,
  obtenerSesion,
} from "./api/skillmatch";
import { Layout } from "./components/Layout";
import { Carrusel } from "./components/Carrusel";
import { esperarSinViolaciones, auditarAccesibilidad } from "./test/accesibilidad";
import {
  COINCIDENCIA_MATEO,
  PERFIL_LAURA,
  SESION_ANONIMA,
  SESION_LAURA,
} from "./test/datos";
import { renderizar } from "./test/utilidades";
import { Inicio } from "./pages/Inicio";
import { Login } from "./pages/Login";
import { Matches } from "./pages/Matches";
import { Perfil } from "./pages/Perfil";

vi.mock("./api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    obtenerPerfil: vi.fn(),
    obtenerCoincidencias: vi.fn(),
  };
});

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

function Pagina() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<p>Inicio contenido</p>} />
      </Route>
    </Routes>
  );
}

describe("accesibilidad con axe", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: { categoria: "", soloMutuo: false, soloCertificadas: false },
      matches: [COINCIDENCIA_MATEO],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("el auditor detecta una violación conocida", async () => {
    const { container } = render(<button type="button" />);

    const resultado = await auditarAccesibilidad(container);

    expect(resultado.violations.map((violacion) => violacion.id)).toContain(
      "button-name",
    );
  });

  it("Inicio no tiene violaciones detectables", async () => {
    renderizar(
      <main>
        <Inicio />
      </main>,
    );

    await screen.findByRole("heading", { level: 1 });
    // El carrusel se descarga bajo demanda: se espera para auditarlo cargado.
    await screen.findByRole("region", { name: "Novedades" });
    await esperarSinViolaciones();
  });

  it("el carrusel de la página de inicio no tiene violaciones detectables", async () => {
    renderizar(
      <main>
        <Carrusel />
      </main>,
    );

    await screen.findByRole("region", { name: "Novedades" });
    await esperarSinViolaciones();
  });

  it("Login no tiene violaciones detectables", async () => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_ANONIMA);

    renderizar(
      <main>
        <Login />
      </main>,
    );

    await screen.findByLabelText(/correo/i);
    await esperarSinViolaciones();
  });

  it("Perfil no tiene violaciones detectables", async () => {
    renderizar(
      <main>
        <Perfil />
      </main>,
    );

    await screen.findByText("Clases de Python");
    await esperarSinViolaciones();
  });

  it("Coincidencias no tiene violaciones detectables", async () => {
    renderizar(
      <main>
        <Matches />
      </main>,
    );

    await screen.findByText("86%");
    await esperarSinViolaciones();
  });

  it("el cajón de navegación móvil no tiene violaciones detectables", async () => {
    simularPantallaMovil();
    const usuario = userEvent.setup();
    renderizar(<Pagina />);

    await usuario.click(
      await screen.findByRole("button", { name: "Abrir menú de navegación" }),
    );

    expect(
      await screen.findByRole("dialog", { name: "Menú" }),
    ).toBeInTheDocument();
    await waitFor(() => expect(document.querySelector(".MuiDrawer-root")).not.toBeNull());
    await esperarSinViolaciones();
  });
});
