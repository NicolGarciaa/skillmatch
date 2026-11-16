import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "../api/client";
import {
  calificarAcuerdo,
  obtenerCalificaciones,
  obtenerDetalleCalificacion,
  obtenerSesion,
} from "../api/skillmatch";
import { Calificar } from "./Calificar";
import { Calificaciones } from "./Calificaciones";
import { renderizar } from "../test/utilidades";
import { SESION_LAURA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    obtenerDetalleCalificacion: vi.fn(),
    calificarAcuerdo: vi.fn(),
    obtenerCalificaciones: vi.fn(),
  };
});

describe("Calificar", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
    vi.mocked(obtenerDetalleCalificacion).mockReset();
    vi.mocked(calificarAcuerdo).mockReset();
    vi.mocked(obtenerCalificaciones).mockReset();
  });

  it("envía la puntuación y el comentario del intercambio", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerDetalleCalificacion).mockResolvedValue({
      acuerdoId: 1,
      otroNombre: "Mateo Ruiz",
      recibo: "Logo y branding",
    });
    vi.mocked(calificarAcuerdo).mockResolvedValue({
      message: "Gracias por tu calificación.",
    });
    vi.mocked(obtenerCalificaciones).mockResolvedValue({
      reputacion: { promedio: 4, cantidad: 1 },
      pendientes: [],
      recibidas: [],
      hechas: [],
    });

    renderizar(
      <Routes>
        <Route path="/calificar/:acuerdoId" element={<Calificar />} />
        <Route path="/calificaciones" element={<Calificaciones />} />
      </Routes>,
      "/calificar/1",
    );

    expect(
      await screen.findByText("Intercambio con Mateo Ruiz. Recibiste: Logo y branding."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "4 estrellas" }));
    fireEvent.change(screen.getByLabelText(/comentario \(opcional\)/i), {
      target: { value: "Muy puntual" },
    });
    await usuario.click(
      screen.getByRole("button", { name: "Enviar calificación" }),
    );

    expect(calificarAcuerdo).toHaveBeenCalledWith(1, {
      puntuacion: 4,
      comentario: "Muy puntual",
    });
    expect(
      await screen.findByText("Gracias por tu calificación."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Calificaciones y comentarios" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("img", { name: "4.0 de 5 estrellas" }),
    ).toBeInTheDocument();
  });

  it("asocia y enfoca los errores de campo devueltos por la API", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerDetalleCalificacion).mockResolvedValue({
      acuerdoId: 1,
      otroNombre: "Mateo Ruiz",
      recibo: "Logo y branding",
    });
    vi.mocked(calificarAcuerdo).mockRejectedValue(
      new ApiError("Revisa la puntuación.", 400, "validacion", {
        puntuacion: "Elige una puntuación de 1 a 5.",
      }),
    );

    renderizar(
      <Routes>
        <Route path="/calificar/:acuerdoId" element={<Calificar />} />
        <Route path="/calificaciones" element={<Calificaciones />} />
      </Routes>,
      "/calificar/1",
    );

    expect(
      await screen.findByText(
        "Intercambio con Mateo Ruiz. Recibiste: Logo y branding.",
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "4 estrellas" }));
    const comentario = screen.getByLabelText(/comentario \(opcional\)/i);
    fireEvent.change(comentario, { target: { value: "Muy puntual" } });
    await usuario.click(
      screen.getByRole("button", { name: "Enviar calificación" }),
    );

    const grupo = document.getElementById("calificar-puntuacion");
    await waitFor(() =>
      expect(grupo).toHaveAttribute(
        "aria-describedby",
        "calificar-puntuacion-error",
      ),
    );
    expect(
      document.getElementById("calificar-puntuacion-error"),
    ).toHaveTextContent("Elige una puntuación de 1 a 5.");
    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "4 estrellas" })).toHaveFocus(),
    );
    expect(comentario).toHaveAttribute(
      "aria-describedby",
      "calificar-comentario-helper-text",
    );
    expect(comentario).toHaveValue("Muy puntual");
  });

  it("nombra las secciones de calificaciones con sus encabezados", async () => {
    vi.mocked(obtenerCalificaciones).mockResolvedValue({
      reputacion: { promedio: 4.5, cantidad: 2 },
      pendientes: [],
      recibidas: [],
      hechas: [],
    });

    renderizar(
      <Routes>
        <Route path="/calificaciones" element={<Calificaciones />} />
      </Routes>,
      "/calificaciones",
    );

    expect(
      await screen.findByRole("region", { name: "Tu reputación" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Intercambios por calificar" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Calificaciones que recibiste" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Calificaciones que hiciste" }),
    ).toBeInTheDocument();
  });
});
