import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { tokenCsrfActual } from "../api/client";
import {
  cerrarSesion as cerrarSesionApi,
  iniciarSesion as iniciarSesionApi,
  obtenerSesion,
} from "../api/skillmatch";
import { useSesion } from "./SesionContexto";
import { renderizar } from "../test/utilidades";
import { SESION_ANONIMA, SESION_LAURA, USUARIO_LAURA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    iniciarSesion: vi.fn(),
    cerrarSesion: vi.fn(),
  };
});

function Consumidor() {
  const {
    usuario,
    cargando,
    mensajeSesion,
    refrescar,
    categorias,
    iniciarSesion,
    cerrarSesion,
  } = useSesion();
  return (
    <div>
      <p>{cargando ? "cargando" : usuario ? usuario.nombre : "anónimo"}</p>
      <p>{categorias.join(", ")}</p>
      {mensajeSesion ? <p>{mensajeSesion}</p> : null}
      <button onClick={() => void refrescar()}>Refrescar</button>
      <button onClick={() => void iniciarSesion("laura@demo.com", "password")}>
        Entrar
      </button>
      <button onClick={() => void cerrarSesion()}>Salir</button>
    </div>
  );
}

describe("ProveedorSesion", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockReset();
    vi.mocked(iniciarSesionApi).mockReset();
    vi.mocked(cerrarSesionApi).mockReset();
  });

  it("recupera la sesión, las categorías y el token CSRF al arrancar", async () => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);

    renderizar(<Consumidor />);

    expect(await screen.findByText("Laura Gómez")).toBeInTheDocument();
    expect(tokenCsrfActual()).toBe("csrf-laura");
  });

  it("repuebla el catálogo al iniciar sesión sin recargar", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerSesion)
      .mockResolvedValueOnce({ ...SESION_ANONIMA, categories: [] })
      .mockResolvedValue(SESION_LAURA);
    vi.mocked(iniciarSesionApi).mockResolvedValue({
      authenticated: true,
      user: USUARIO_LAURA,
      csrfToken: "csrf-login",
      message: "Sesión iniciada",
    });

    renderizar(<Consumidor />);
    await screen.findByText("anónimo");

    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Laura Gómez")).toBeInTheDocument();
    expect(
      screen.getByText(SESION_LAURA.categories.join(", ")),
    ).toBeInTheDocument();
    expect(tokenCsrfActual()).toBe("csrf-laura");
  });

  it("mantiene el catálogo tras cerrar sesión y renueva el token CSRF", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerSesion)
      .mockResolvedValueOnce(SESION_LAURA)
      .mockResolvedValue(SESION_ANONIMA);
    vi.mocked(cerrarSesionApi).mockResolvedValue({
      authenticated: false,
      user: null,
      csrfToken: "csrf-logout",
      message: "Sesión cerrada",
    });

    renderizar(<Consumidor />);
    await screen.findByText("Laura Gómez");

    await usuario.click(screen.getByRole("button", { name: "Salir" }));

    expect(await screen.findByText("anónimo")).toBeInTheDocument();
    expect(
      screen.getByText(SESION_ANONIMA.categories.join(", ")),
    ).toBeInTheDocument();
    expect(tokenCsrfActual()).toBe("csrf-anonimo");
  });

  it("informa la expiración de la sesión y deja de mostrar al usuario", async () => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);

    renderizar(<Consumidor />);
    await screen.findByText("Laura Gómez");

    act(() => {
      window.dispatchEvent(new CustomEvent("skillmatch:unauthorized"));
    });

    expect(screen.getByText("anónimo")).toBeInTheDocument();
    expect(
      screen.getByText(/Tu sesión terminó\. Inicia sesión de nuevo/),
    ).toBeInTheDocument();
  });

  it("muestra un mensaje recuperable si el backend no responde al arrancar", async () => {
    vi.mocked(obtenerSesion).mockRejectedValue(new Error("sin conexión"));

    renderizar(<Consumidor />);

    await waitFor(() =>
      expect(
        screen.getByText(/No se pudo conectar con el servidor/),
      ).toBeInTheDocument(),
    );
  });
});
