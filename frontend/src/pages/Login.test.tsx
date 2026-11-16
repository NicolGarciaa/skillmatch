import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../api/client";
import { iniciarSesion, obtenerSesion } from "../api/skillmatch";
import { Login } from "./Login";
import { declaracionesBase, declaracionesEnAncho } from "../test/estilos";
import { renderizar } from "../test/utilidades";
import { SESION_ANONIMA, SESION_LAURA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    iniciarSesion: vi.fn(),
  };
});

describe("Login", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_ANONIMA);
    vi.mocked(iniciarSesion).mockReset();
  });

  it("muestra el error de credenciales y conserva los valores", async () => {
    const usuario = userEvent.setup();
    vi.mocked(iniciarSesion).mockRejectedValue(
      new ApiError(
        "Correo o contraseña incorrectos.",
        401,
        "credenciales",
        { credenciales: "Correo o contraseña incorrectos." },
      ),
    );

    renderizar(<Login />);

    fireEvent.change(await screen.findByLabelText(/correo/i), {
      target: { value: "laura@demo.com" },
    });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { value: "incorrecta" },
    });
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Correo o contraseña incorrectos.");
    expect(screen.getByLabelText(/correo/i)).toHaveValue("laura@demo.com");
  });

  it("mueve el foco al primer campo inválido y asocia el error", async () => {
    const usuario = userEvent.setup();
    renderizar(<Login />);

    const correo = await screen.findByLabelText(/correo/i);
    const password = screen.getByLabelText(/contraseña/i);

    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(correo).toHaveFocus());
    expect(correo).toHaveAttribute(
      "aria-describedby",
      "login-correo-helper-text",
    );
    expect(
      document.getElementById("login-correo-helper-text"),
    ).toHaveTextContent("Escribe tu correo.");
    expect(iniciarSesion).not.toHaveBeenCalled();

    await usuario.type(correo, "laura@demo.com");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(password).toHaveFocus());
    expect(password).toHaveAttribute(
      "aria-describedby",
      "login-password-helper-text",
    );
    expect(
      document.getElementById("login-password-helper-text"),
    ).toHaveTextContent("Escribe tu contraseña.");
    expect(correo).toHaveValue("laura@demo.com");
  });

  it("declara tipo, modo de entrada y autocompletado en los campos de cuenta", async () => {
    renderizar(<Login />);

    const correo = await screen.findByLabelText(/correo/i);
    const password = screen.getByLabelText(/contraseña/i);

    expect(correo).toHaveAttribute("type", "email");
    expect(correo).toHaveAttribute("autocomplete", "email");
    expect(correo).toHaveAttribute("inputmode", "email");
    expect(correo).toHaveAttribute("spellcheck", "false");
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveAttribute("autocomplete", "current-password");
  });

  it("vuelve a la página solicitada después de iniciar sesión", async () => {
    const usuario = userEvent.setup();
    vi.mocked(iniciarSesion).mockResolvedValue({
      authenticated: true,
      user: SESION_LAURA.user!,
      csrfToken: "csrf-nuevo",
      message: "Sesión iniciada.",
    });

    renderizar(
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/matches" element={<p>Destino de coincidencias</p>} />
      </Routes>,
      "/login?next=%2Fmatches",
    );

    fireEvent.change(await screen.findByLabelText(/correo/i), {
      target: { value: "laura@demo.com" },
    });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { value: "demo1234" },
    });
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(
      await screen.findByText("Destino de coincidencias"),
    ).toBeInTheDocument();
  });

  it("compone el panel de identidad y la tarjeta en una columna y en dos desde 900 px", async () => {
    renderizar(<Login />);

    const panel = await screen.findByTestId("panel-identidad");
    const formulario = (await screen.findByLabelText(/correo/i)).closest("form");
    expect(formulario).not.toBeNull();

    // El panel precede al formulario: en dos columnas ocupa la izquierda.
    expect(
      panel.compareDocumentPosition(formulario!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    const contenedor = panel.parentElement!;
    const columnasBase = declaracionesBase(contenedor);
    expect(columnasBase).toContain("grid-template-columns:1fr");
    expect(columnasBase).not.toContain("min-width");
    expect(declaracionesEnAncho(contenedor, 900)).toContain(
      "grid-template-columns:1fr 1fr",
    );

    // En pantallas angostas solo queda la tarjeta del formulario.
    expect(declaracionesBase(panel)).toContain("display:none");
    expect(declaracionesEnAncho(panel, 900)).toContain("display:flex");
  });
});
