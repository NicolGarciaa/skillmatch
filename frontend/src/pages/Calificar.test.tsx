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
import {
  cssInyectado,
  declaracionesBase,
  declaracionesEnAncho,
} from "../test/estilos";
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

  it("usa un único contenedor de rejilla para las cuatro tarjetas", async () => {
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

    const regiones = await screen.findAllByRole("region");
    expect(regiones).toHaveLength(4);
    const contenedor = regiones[0].parentElement;
    expect(contenedor).not.toBeNull();
    expect(
      regiones.every((region) => region.parentElement === contenedor),
    ).toBe(true);

    const estilos = declaracionesBase(contenedor!);
    expect(estilos).toContain("display:grid");
    expect(estilos).toContain("gap:24px");
    expect(estilos).toContain("grid-template-columns:1fr");
    expect(declaracionesEnAncho(contenedor!, 900)).toContain(
      "grid-template-columns:1fr 1fr",
    );
    expect(declaracionesBase(regiones[0])).toContain("grid-column:1/-1");
    expect(declaracionesBase(regiones[1])).toContain("grid-column:1/-1");
    expect(declaracionesBase(regiones[2])).not.toContain("grid-column");
    expect(declaracionesBase(regiones[3])).not.toContain("grid-column");
  });

  it("separa el título y el contenido de cada tarjeta por 16 px sin márgenes sueltos", async () => {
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

    const css = cssInyectado();
    const regiones = await screen.findAllByRole("region");
    for (const region of regiones) {
      const pila = region.querySelector(".MuiStack-root");
      expect(pila).not.toBeNull();
      const separa16 = Array.from(pila!.classList).some((clase) =>
        new RegExp(`\\.${clase}[^{]*\\{[^}]*margin-top:16px[^}]*\\}`).test(css),
      );
      expect(separa16).toBe(true);

      const titulo = region.querySelector("h2");
      expect(titulo).not.toBeNull();
      expect(declaracionesBase(titulo!)).not.toContain("margin-bottom");
    }

    const intercambios = screen.getByRole("region", {
      name: "Intercambios por calificar",
    });
    const pie = intercambios.querySelector(".MuiTypography-body2");
    expect(pie).not.toBeNull();
    expect(declaracionesBase(pie!)).not.toContain("margin-top");
  });

  it("mantiene las cuatro regiones accesibles dentro del contenedor único", async () => {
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

    const nombres = [
      "Tu reputación",
      "Intercambios por calificar",
      "Calificaciones que recibiste",
      "Calificaciones que hiciste",
    ];
    const contenedor = (
      await screen.findByRole("region", { name: nombres[0] })
    ).parentElement;

    for (const nombre of nombres) {
      expect(
        await screen.findByRole("region", { name: nombre }),
      ).toHaveAttribute("aria-labelledby");
      expect(screen.getByRole("region", { name: nombre }).parentElement).toBe(
        contenedor,
      );
    }
  });
});
