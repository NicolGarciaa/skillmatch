import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  agregarHabilidad,
  actualizarPerfil,
  cerrarSesion as cerrarSesionApi,
  eliminarHabilidad,
  iniciarSesion as iniciarSesionApi,
  obtenerPerfil,
  obtenerSesion,
} from "../api/skillmatch";
import { ApiError, tokenCsrfActual } from "../api/client";
import type { Perfil as PerfilApi } from "../api/types";
import { useSesion } from "../auth/SesionContexto";
import { Perfil } from "./Perfil";
import { declaracionesBase, declaracionesEnAncho } from "../test/estilos";
import { renderizar } from "../test/utilidades";
import {
  CATEGORIAS,
  PERFIL_LAURA,
  PERFIL_LAURA_ACTUALIZADO,
  SESION_ANONIMA,
  SESION_LAURA,
  USUARIO_LAURA,
} from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    iniciarSesion: vi.fn(),
    cerrarSesion: vi.fn(),
    obtenerPerfil: vi.fn(),
    agregarHabilidad: vi.fn(),
    actualizarPerfil: vi.fn(),
    eliminarHabilidad: vi.fn(),
  };
});

function CicloSesion() {
  const { cerrarSesion, iniciarSesion } = useSesion();
  return (
    <>
      <button onClick={() => void cerrarSesion()}>Cerrar sesión</button>
      <button onClick={() => void iniciarSesion("laura@demo.com", "password")}>
        Iniciar sesión
      </button>
    </>
  );
}

describe("Perfil", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
    vi.mocked(iniciarSesionApi).mockReset();
    vi.mocked(cerrarSesionApi).mockReset();
    vi.mocked(obtenerPerfil).mockReset();
    vi.mocked(agregarHabilidad).mockReset();
  });

  it("agrega una habilidad y refleja el resultado confirmado por el backend", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerPerfil)
      .mockResolvedValueOnce(PERFIL_LAURA)
      .mockResolvedValueOnce(PERFIL_LAURA_ACTUALIZADO);
    vi.mocked(agregarHabilidad).mockResolvedValue({
      message: "Habilidad agregada.",
      skill: {
        id: 14,
        tipo: "ofrezco",
        categoria: "Programación",
        nombre: "Clases de Guitarra",
        valor: 25_000,
        certificada: false,
      },
    });

    renderizar(<Perfil />);

    await screen.findByText("Clases de Python");
    fireEvent.change(screen.getByLabelText("Habilidad"), {
      target: { value: "Clases de Guitarra" },
    });
    fireEvent.change(screen.getByLabelText("Valor aproximado (COP)"), {
      target: { value: "25000" },
    });
    await usuario.click(screen.getByRole("button", { name: "Agregar" }));

    await waitFor(() =>
      expect(agregarHabilidad).toHaveBeenCalledWith({
        tipo: "ofrezco",
        categoria: "Programación",
        nombre: "Clases de Guitarra",
        valor: 25_000,
      }),
    );
    expect(await screen.findByText("Habilidad agregada.")).toBeInTheDocument();
    expect(await screen.findByText("Clases de Guitarra")).toBeInTheDocument();
  });

  it("enfoca el nombre vacío, asocia el error y conserva el formulario", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);

    renderizar(<Perfil />);
    await screen.findByText("Clases de Python");

    const nombre = screen.getByLabelText(/^Nombre/);
    fireEvent.change(nombre, { target: { value: "   " } });
    fireEvent.change(screen.getByLabelText("Habilidad"), {
      target: { value: "Clases de Guitarra" },
    });
    await usuario.click(screen.getByRole("button", { name: "Guardar nombre" }));

    await waitFor(() => expect(nombre).toHaveFocus());
    expect(nombre).toHaveAttribute(
      "aria-describedby",
      "perfil-nombre-helper-text",
    );
    expect(
      document.getElementById("perfil-nombre-helper-text"),
    ).toHaveTextContent("El nombre es obligatorio.");
    expect(screen.getByLabelText("Habilidad")).toHaveValue(
      "Clases de Guitarra",
    );
    expect(actualizarPerfil).not.toHaveBeenCalled();
  });

  it("asocia el error del selector de categoría y enfoca ese control", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);
    vi.mocked(agregarHabilidad).mockRejectedValue(
      new ApiError("Revisa la categoría.", 400, "validacion", {
        categoria: "Elige una categoría válida.",
      }),
    );

    renderizar(<Perfil />);
    await screen.findByText("Clases de Python");

    fireEvent.change(screen.getByLabelText("Habilidad"), {
      target: { value: "Clases de Guitarra" },
    });
    fireEvent.change(screen.getByLabelText("Valor aproximado (COP)"), {
      target: { value: "25000" },
    });
    await usuario.click(screen.getByRole("button", { name: "Agregar" }));

    const selector = screen.getByRole("combobox", { name: "Categoría" });
    await waitFor(() => expect(selector).toHaveFocus());
    expect(selector).toHaveAttribute(
      "aria-describedby",
      "perfil-categoria-error",
    );
    expect(
      document.getElementById("perfil-categoria-error"),
    ).toHaveTextContent("Elige una categoría válida.");
    expect(screen.getByLabelText("Habilidad")).toHaveValue(
      "Clases de Guitarra",
    );
    expect(screen.getByLabelText("Valor aproximado (COP)")).toHaveValue(25000);
  });

  it("pide confirmación antes de eliminar y no llama a la API al cancelar", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);

    renderizar(<Perfil />);
    await screen.findByText("Clases de Python");

    await usuario.click(
      screen.getByRole("button", { name: "Eliminar Clases de Python" }),
    );

    const dialogo = await screen.findByRole("dialog", {
      name: "Eliminar habilidad",
    });
    expect(dialogo).toHaveTextContent(
      "Vas a eliminar “Clases de Python” de tus habilidades.",
    );
    const cancelar = screen.getByRole("button", { name: "Cancelar" });
    await waitFor(() => expect(cancelar).toHaveFocus());
    expect(eliminarHabilidad).not.toHaveBeenCalled();

    await usuario.click(cancelar);

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(eliminarHabilidad).not.toHaveBeenCalled();
    expect(screen.getByText("Clases de Python")).toBeInTheDocument();
  });

  it("elimina la habilidad al confirmar el diálogo", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);
    vi.mocked(eliminarHabilidad).mockResolvedValue({
      message: "Habilidad eliminada.",
    });

    renderizar(<Perfil />);
    await screen.findByText("Clases de Python");

    await usuario.click(
      screen.getByRole("button", { name: "Eliminar Clases de Python" }),
    );
    const dialogo = await screen.findByRole("dialog", {
      name: "Eliminar habilidad",
    });
    await usuario.click(
      within(dialogo).getByRole("button", { name: "Eliminar" }),
    );

    await waitFor(() => expect(eliminarHabilidad).toHaveBeenCalledWith(5));
    expect(await screen.findByText("Habilidad eliminada.")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("declara tipo, modo de entrada y autocompletado en los campos de cuenta", async () => {
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);

    renderizar(<Perfil />);
    await screen.findByText("Clases de Python");

    const nombre = screen.getByLabelText(/^Nombre/);
    expect(nombre).toHaveAttribute("type", "text");
    expect(nombre).toHaveAttribute("autocomplete", "name");
    expect(nombre).toHaveAttribute("spellcheck", "false");
    expect(nombre).toHaveAttribute("maxlength", "60");

    const habilidad = screen.getByLabelText("Habilidad");
    expect(habilidad).toHaveAttribute("autocomplete", "off");
    expect(habilidad).toHaveAttribute("spellcheck", "false");

    const valor = screen.getByLabelText("Valor aproximado (COP)");
    expect(valor).toHaveAttribute("type", "number");
    expect(valor).toHaveAttribute("inputmode", "numeric");
    expect(valor).toHaveAttribute("autocomplete", "off");
    expect(valor).toHaveAttribute("min", "0");
  });

  it("muestra nombres largos y deja la acción de eliminar fuera del texto", async () => {
    const nombreLargo =
      "Curso intensivo de programación funcional con TypeScript y React avanzado";
    vi.mocked(obtenerPerfil).mockResolvedValue({
      ...PERFIL_LAURA,
      ofrezco: [{ ...PERFIL_LAURA.ofrezco[0], nombre: nombreLargo }],
    });

    renderizar(<Perfil />);
    expect(await screen.findByText(nombreLargo)).toBeInTheDocument();

    const boton = screen.getByRole("button", {
      name: `Eliminar ${nombreLargo}`,
    });
    expect(boton.closest("li")).not.toBeNull();
    expect(boton.closest(".MuiListItemText-root")).toBeNull();
  });

  it("muestra la reputación y las habilidades separadas por tipo", async () => {
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);

    renderizar(<Perfil />);

    expect(await screen.findByText("Clases de Python")).toBeInTheDocument();
    expect(screen.getByText("Diseño de logo")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "4.5 de 5 estrellas" }),
    ).toBeInTheDocument();
    expect(screen.getByText("4.5")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("(2 calificaciones)")).toBeInTheDocument();
    expect(
      screen
        .getByRole("button", { name: "Eliminar Clases de Python" })
        .querySelector("svg"),
    ).toHaveAttribute("aria-hidden", "true");
    expect(
      screen.getByRole("heading", { name: "Habilidades que ofrezco" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Habilidades que busco" }),
    ).toBeInTheDocument();
  });

  it("conserva el formulario y lo escrito mientras recarga tras guardar", async () => {
    const usuario = userEvent.setup();
    let resolverRecarga!: (perfil: PerfilApi) => void;
    const recarga = new Promise<PerfilApi>((resolver) => {
      resolverRecarga = resolver;
    });

    vi.mocked(obtenerPerfil)
      .mockResolvedValueOnce(PERFIL_LAURA)
      .mockReturnValueOnce(recarga);
    vi.mocked(agregarHabilidad).mockResolvedValue({
      message: "Habilidad agregada.",
      skill: {
        id: 15,
        tipo: "ofrezco",
        categoria: "Música",
        nombre: "Clases de Piano",
        valor: 30_000,
        certificada: false,
      },
    });

    renderizar(<Perfil />);
    await screen.findByText("Clases de Python");

    fireEvent.change(screen.getByLabelText(/^Nombre/), {
      target: { value: "Laura Editada" },
    });
    fireEvent.change(screen.getByLabelText("Habilidad"), {
      target: { value: "Clases de Piano" },
    });
    await usuario.click(screen.getByRole("button", { name: "Agregar" }));

    await waitFor(() => expect(obtenerPerfil).toHaveBeenCalledTimes(2));
    expect(screen.getByLabelText(/^Nombre/)).toHaveValue("Laura Editada");
    expect(
      screen.getByText("Actualizando tu perfil…"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Agregar" }),
    ).toBeInTheDocument();

    await act(async () => {
      resolverRecarga(PERFIL_LAURA_ACTUALIZADO);
      await recarga;
    });

    await waitFor(() =>
      expect(
        screen.queryByText("Actualizando tu perfil…"),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByLabelText(/^Nombre/)).toHaveValue("Laura Editada");
    expect(screen.getByText("Clases de Guitarra")).toBeInTheDocument();
  });

  it("pone Tipo y Categoría en dos columnas y los apila en ancho reducido", async () => {
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);

    renderizar(<Perfil />);

    const tipo = await screen.findByRole("combobox", { name: "Tipo" });
    const categoria = screen.getByRole("combobox", { name: "Categoría" });
    const formulario = tipo.closest("form");
    expect(formulario).not.toBeNull();

    const cuadricula = formulario!.firstElementChild;
    expect(cuadricula).not.toBeNull();
    expect(cuadricula).toContainElement(tipo);
    expect(cuadricula).toContainElement(categoria);

    expect(declaracionesBase(cuadricula!)).toContain("grid-template-columns:1fr");
    expect(declaracionesEnAncho(cuadricula!, 600)).toContain(
      "grid-template-columns:1fr 1fr",
    );

    // El resto del formulario sigue disponible y se envía igual.
    expect(screen.getByLabelText("Habilidad")).toBeInTheDocument();
    expect(screen.getByLabelText("Valor aproximado (COP)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Agregar" })).toBeInTheDocument();
  });

  it("mantiene las opciones de Categoría tras cerrar e iniciar sesión", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);
    vi.mocked(obtenerSesion)
      .mockResolvedValueOnce(SESION_LAURA)
      .mockResolvedValueOnce(SESION_ANONIMA)
      .mockResolvedValue(SESION_LAURA);
    vi.mocked(cerrarSesionApi).mockResolvedValue({
      authenticated: false,
      user: null,
      csrfToken: "csrf-anonimo",
      message: "Sesión cerrada",
    });
    vi.mocked(iniciarSesionApi).mockResolvedValue({
      authenticated: true,
      user: USUARIO_LAURA,
      csrfToken: "csrf-laura",
      message: "Sesión iniciada",
    });

    renderizar(
      <>
        <Perfil />
        <CicloSesion />
      </>,
    );
    await screen.findByText("Clases de Python");

    await usuario.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    await waitFor(() => expect(tokenCsrfActual()).toBe("csrf-anonimo"));

    await usuario.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    await waitFor(() => expect(tokenCsrfActual()).toBe("csrf-laura"));

    await usuario.click(screen.getByRole("combobox", { name: "Categoría" }));
    expect(
      await screen.findByRole("option", { name: "Programación" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Diseño" }),
    ).toBeInTheDocument();
  });

  it("ofrece el catálogo completo de la sesión en el formulario", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerPerfil).mockResolvedValue(PERFIL_LAURA);

    renderizar(<Perfil />);
    await screen.findByText("Clases de Python");

    await usuario.click(screen.getByRole("combobox", { name: "Categoría" }));
    expect(
      screen.getAllByRole("option").map((opcion) => opcion.textContent),
    ).toEqual(CATEGORIAS);
  });
});
