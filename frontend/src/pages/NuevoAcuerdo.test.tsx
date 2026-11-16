import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  obtenerOpcionesAcuerdo,
  obtenerSesion,
  proponerAcuerdo,
} from "../api/skillmatch";
import { NuevoAcuerdo } from "./NuevoAcuerdo";
import { renderizar } from "../test/utilidades";
import { SESION_LAURA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    obtenerOpcionesAcuerdo: vi.fn(),
    proponerAcuerdo: vi.fn(),
  };
});

const OPCIONES = {
  oferta: {
    id: 8,
    tipo: "ofrezco" as const,
    categoria: "Diseño",
    nombre: "Logo y branding",
    valor: 40_000,
    certificada: true,
    usuarioNombre: "Mateo Ruiz",
  },
  misHabilidades: [
    {
      id: 5,
      tipo: "ofrezco" as const,
      categoria: "Programación",
      nombre: "Clases de Python",
      valor: 50_000,
      certificada: true,
    },
  ],
  seleccion: {
    miHabilidad: {
      id: 5,
      tipo: "ofrezco" as const,
      categoria: "Programación",
      nombre: "Clases de Python",
      valor: 50_000,
      certificada: true,
    },
    diferencia: 10_000,
    resultado:
      "Lo que ofreces vale $10000 más. La otra persona te compensa con $10000.",
  },
  reputacion: { promedio: 4.5, cantidad: 2 },
};

function renderizarPagina() {
  return renderizar(
    <Routes>
      <Route path="/acuerdo/:habilidadId" element={<NuevoAcuerdo />} />
      <Route path="/acuerdos" element={<p>Destino de acuerdos</p>} />
    </Routes>,
    "/acuerdo/8",
  );
}

describe("NuevoAcuerdo", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
    vi.mocked(obtenerOpcionesAcuerdo).mockReset();
    vi.mocked(proponerAcuerdo).mockReset();
  });

  it("muestra el cálculo enviado por el backend sin recalcularlo", async () => {
    vi.mocked(obtenerOpcionesAcuerdo).mockResolvedValue(OPCIONES);

    renderizarPagina();

    expect(await screen.findByText("Cálculo del acuerdo")).toBeInTheDocument();
    expect(screen.getByText(/Diferencia:/)).toHaveTextContent("10.000");
    expect(screen.getByText(OPCIONES.seleccion.resultado)).toBeInTheDocument();
  });

  it("propone el acuerdo con las habilidades elegidas y navega al listado", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerOpcionesAcuerdo).mockResolvedValue(OPCIONES);
    vi.mocked(proponerAcuerdo).mockResolvedValue({
      message: "Propuesta enviada.",
      agreement: {
        id: 5,
        estado: "propuesto",
        proponenteId: 3,
        receptorId: 4,
        nombreProp: "Clases de Python",
        valorProp: 50_000,
        nombreRec: "Logo y branding",
        valorRec: 40_000,
        nombreProponente: "Laura Gómez",
        nombreReceptor: "Mateo Ruiz",
      },
    });

    renderizarPagina();
    await screen.findByText("Cálculo del acuerdo");

    await usuario.click(screen.getByRole("combobox", { name: "Tu habilidad" }));
    await usuario.click(
      await screen.findByRole("option", { name: /Clases de Python/ }),
    );

    const enviar = screen.getByRole("button", { name: "Enviar propuesta" });
    enviar.focus();
    await usuario.keyboard("{Enter}");

    expect(proponerAcuerdo).toHaveBeenCalledWith({
      habilidadId: 8,
      miHabilidadId: 5,
    });
    expect(await screen.findByText("Destino de acuerdos")).toBeInTheDocument();
  });
});
