import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../api/client";
import { obtenerSesion, registrarCuenta } from "../api/skillmatch";
import { Registro } from "./Registro";
import { declaracionesBase, declaracionesEnAncho } from "../test/estilos";
import { renderizar } from "../test/utilidades";
import { SESION_ANONIMA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    registrarCuenta: vi.fn(),
  };
});

describe("Registro", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_ANONIMA);
    vi.mocked(registrarCuenta).mockReset();
  });

  it("valida los campos, enfoca el primero inválido y conserva lo escrito", async () => {
    const usuario = userEvent.setup();
    renderizar(<Registro />);

    const nombre = await screen.findByLabelText(/nombre/i);
    fireEvent.change(nombre, { target: { value: "Laura Gómez" } });

    const boton = screen.getByRole("button", { name: "Registrarme" });
    await usuario.click(boton);

    const correo = screen.getByLabelText(/correo/i);
    await waitFor(() => expect(correo).toHaveFocus());
    expect(correo).toHaveAttribute(
      "aria-describedby",
      "registro-correo-helper-text",
    );
    expect(
      document.getElementById("registro-correo-helper-text"),
    ).toHaveTextContent("Escribe tu correo.");
    expect(nombre).toHaveValue("Laura Gómez");
    expect(screen.getByText("Usa al menos 6 caracteres.")).toBeInTheDocument();
    expect(registrarCuenta).not.toHaveBeenCalled();
  });

  it("muestra el error de la API junto al campo y conserva lo escrito", async () => {
    const usuario = userEvent.setup();
    vi.mocked(registrarCuenta).mockRejectedValue(
      new ApiError(
        "Ese correo ya está registrado.",
        409,
        "conflicto",
        { correo: "Ese correo ya está registrado." },
      ),
    );

    renderizar(<Registro />);

    fireEvent.change(await screen.findByLabelText(/nombre/i), {
      target: { value: "Laura Gómez" },
    });
    fireEvent.change(screen.getByLabelText(/correo/i), {
      target: { value: "laura@demo.com" },
    });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { value: "demo1234" },
    });
    await usuario.click(screen.getByRole("button", { name: "Registrarme" }));

    expect(
      await screen.findByText("Ese correo ya está registrado."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/correo/i)).toHaveValue("laura@demo.com");
    expect(screen.getByLabelText(/nombre/i)).toHaveValue("Laura Gómez");
    expect(registrarCuenta).toHaveBeenCalledWith({
      nombre: "Laura Gómez",
      correo: "laura@demo.com",
      password: "demo1234",
    });
  });

  it("declara tipo, modo de entrada y autocompletado en los campos de cuenta", async () => {
    renderizar(<Registro />);

    const nombre = await screen.findByLabelText(/nombre/i);
    const correo = screen.getByLabelText(/correo/i);
    const password = screen.getByLabelText(/contraseña/i);

    expect(nombre).toHaveAttribute("type", "text");
    expect(nombre).toHaveAttribute("autocomplete", "name");
    expect(nombre).toHaveAttribute("spellcheck", "false");
    expect(correo).toHaveAttribute("type", "email");
    expect(correo).toHaveAttribute("autocomplete", "email");
    expect(correo).toHaveAttribute("inputmode", "email");
    expect(correo).toHaveAttribute("spellcheck", "false");
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveAttribute("autocomplete", "new-password");
  });

  it("compone el panel de identidad y la tarjeta en una columna y en dos desde 900 px", async () => {
    renderizar(<Registro />);

    const panel = await screen.findByTestId("panel-identidad");
    const formulario = (await screen.findByLabelText(/nombre/i)).closest("form");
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
