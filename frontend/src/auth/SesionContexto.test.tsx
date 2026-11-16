import { act, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { tokenCsrfActual } from "../api/client";
import { obtenerSesion } from "../api/skillmatch";
import { useSesion } from "./SesionContexto";
import { renderizar } from "../test/utilidades";
import { SESION_LAURA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return { ...actual, obtenerSesion: vi.fn() };
});

function Consumidor() {
  const { usuario, cargando, mensajeSesion, refrescar } = useSesion();
  return (
    <div>
      <p>{cargando ? "cargando" : usuario ? usuario.nombre : "anónimo"}</p>
      {mensajeSesion ? <p>{mensajeSesion}</p> : null}
      <button onClick={() => void refrescar()}>Refrescar</button>
    </div>
  );
}

describe("ProveedorSesion", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockReset();
  });

  it("recupera la sesión, las categorías y el token CSRF al arrancar", async () => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);

    renderizar(<Consumidor />);

    expect(await screen.findByText("Laura Gómez")).toBeInTheDocument();
    expect(tokenCsrfActual()).toBe("csrf-laura");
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
