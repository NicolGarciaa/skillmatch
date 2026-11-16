import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  obtenerCertificaciones,
  obtenerSesion,
  resolverCertificacion,
  solicitarCertificacion,
} from "../api/skillmatch";
import type { Certificacion as CertificacionApi } from "../api/types";
import { Certificacion } from "./Certificacion";
import { renderizar } from "../test/utilidades";
import { SESION_CERTIFICADOR, SESION_LAURA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    obtenerCertificaciones: vi.fn(),
    solicitarCertificacion: vi.fn(),
    resolverCertificacion: vi.fn(),
  };
});

const SOLICITUD_PENDIENTE: CertificacionApi = {
  id: 10,
  habilidadId: 5,
  solicitanteId: 3,
  certificadorId: null,
  nombreHabilidad: "Clases de Python",
  categoria: "Programación",
  evidencia: "Portafolio con proyectos publicados.",
  estado: "pendiente",
  observacion: "",
  solicitanteNombre: "Laura Gómez",
};

const SOLICITUD_RESUELTA: CertificacionApi = {
  ...SOLICITUD_PENDIENTE,
  certificadorId: 7,
  estado: "aprobada",
  observacion: "Cumple los requisitos.",
};

const CERTIFICACION_APROBADA: CertificacionApi = {
  id: 1,
  habilidadId: 5,
  solicitanteId: 3,
  certificadorId: 7,
  nombreHabilidad: "Clases de Python",
  categoria: "Programación",
  evidencia: "Portafolio con proyectos publicados.",
  estado: "aprobada",
  observacion: "",
  certificadorNombre: "Certificador Demo",
};

const CERTIFICACION_EN_REVISION: CertificacionApi = {
  id: 11,
  habilidadId: 14,
  solicitanteId: 3,
  certificadorId: null,
  nombreHabilidad: "Clases de Guitarra",
  categoria: "Música",
  evidencia: "Grabaciones y presentaciones en vivo.",
  estado: "pendiente",
  observacion: "",
};

describe("Certificacion", () => {
  beforeEach(() => {
    vi.mocked(obtenerCertificaciones).mockReset();
    vi.mocked(resolverCertificacion).mockReset();
    vi.mocked(solicitarCertificacion).mockReset();
  });

  it("permite a un certificador resolver una solicitud ajena", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_CERTIFICADOR);
    vi.mocked(obtenerCertificaciones)
      .mockResolvedValueOnce({
        role: "certificador",
        pending: [SOLICITUD_PENDIENTE],
        resolved: [],
      })
      .mockResolvedValueOnce({
        role: "certificador",
        pending: [],
        resolved: [SOLICITUD_RESUELTA],
      });
    vi.mocked(resolverCertificacion).mockResolvedValue({
      message: "Solicitud aprobada.",
      certification: SOLICITUD_RESUELTA,
    });

    renderizar(<Certificacion />);

    expect(await screen.findByText("Solicitudes pendientes")).toBeInTheDocument();
    expect(screen.getByText(/Laura Gómez/)).toBeInTheDocument();

    fireEvent.change(
      screen.getByLabelText(/Observación \(obligatoria si rechazas\)/i),
      { target: { value: "Cumple los requisitos" } },
    );
    await usuario.click(screen.getByRole("button", { name: "Aprobar" }));

    expect(resolverCertificacion).toHaveBeenCalledWith(10, {
      accion: "aprobada",
      observacion: "Cumple los requisitos",
    });
    expect(await screen.findByText("Solicitud aprobada.")).toBeInTheDocument();
    expect(
      await screen.findByText("Solicitudes que resolviste"),
    ).toBeInTheDocument();
  });

  it("un usuario normal no ve acciones de certificador y puede solicitar", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
    vi.mocked(obtenerCertificaciones)
      .mockResolvedValueOnce({
        role: "usuario",
        items: [
          {
            habilidad: {
              id: 5,
              tipo: "ofrezco",
              categoria: "Programación",
              nombre: "Clases de Python",
              valor: 50_000,
              certificada: true,
            },
            certificacion: CERTIFICACION_APROBADA,
          },
          {
            habilidad: {
              id: 14,
              tipo: "ofrezco",
              categoria: "Música",
              nombre: "Clases de Guitarra",
              valor: 25_000,
              certificada: false,
            },
            certificacion: null,
          },
        ],
      })
      .mockResolvedValueOnce({
        role: "usuario",
        items: [
          {
            habilidad: {
              id: 5,
              tipo: "ofrezco",
              categoria: "Programación",
              nombre: "Clases de Python",
              valor: 50_000,
              certificada: true,
            },
            certificacion: CERTIFICACION_APROBADA,
          },
          {
            habilidad: {
              id: 14,
              tipo: "ofrezco",
              categoria: "Música",
              nombre: "Clases de Guitarra",
              valor: 25_000,
              certificada: false,
            },
            certificacion: CERTIFICACION_EN_REVISION,
          },
        ],
      });
    vi.mocked(solicitarCertificacion).mockResolvedValue({
      message: "Solicitud enviada. Un certificador la revisará.",
      certification: CERTIFICACION_EN_REVISION,
    });

    renderizar(<Certificacion />);

    expect(await screen.findByText("Clases de Guitarra")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Aprobar" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Rechazar" }),
    ).not.toBeInTheDocument();

    fireEvent.change(
      screen.getByLabelText(/Evidencia \(estudios, proyectos, enlaces\)/i),
      { target: { value: "Grabaciones y presentaciones en vivo." } },
    );
    await usuario.click(
      screen.getByRole("button", { name: "Solicitar certificación" }),
    );

    expect(solicitarCertificacion).toHaveBeenCalledWith({
      habilidadId: 14,
      evidencia: "Grabaciones y presentaciones en vivo.",
    });
    expect(
      await screen.findByText(
        "Solicitud enviada. Un certificador la revisará.",
      ),
    ).toBeInTheDocument();
  });

  it("muestra evidencias y observaciones largas completas", async () => {
    const evidencia =
      "https://portafolio.example.com/proyectos/" + "a".repeat(120);
    const observacion = "Revisión detallada del portafolio. ".repeat(8);
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_CERTIFICADOR);
    vi.mocked(obtenerCertificaciones).mockResolvedValue({
      role: "certificador",
      pending: [{ ...SOLICITUD_PENDIENTE, evidencia }],
      resolved: [{ ...SOLICITUD_RESUELTA, observacion }],
    });

    renderizar(<Certificacion />);

    const articulos = await screen.findAllByRole("article");
    const pendiente = articulos.find((a) => a.textContent?.includes(evidencia));
    expect(pendiente).toBeTruthy();
    expect(pendiente).toHaveTextContent(`Evidencia: ${evidencia}`);

    const resuelta = articulos.find((a) =>
      a.textContent?.includes(`Observación: ${observacion.trim()}`),
    );
    expect(resuelta).toBeTruthy();
  });

  it("enfoca la evidencia inválida, asocia el error y conserva el texto", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
    vi.mocked(obtenerCertificaciones).mockResolvedValue({
      role: "usuario",
      items: [
        {
          habilidad: {
            id: 14,
            tipo: "ofrezco",
            categoria: "Música",
            nombre: "Clases de Guitarra",
            valor: 25_000,
            certificada: false,
          },
          certificacion: null,
        },
      ],
    });

    renderizar(<Certificacion />);

    const evidencia = await screen.findByLabelText(/Evidencia/);
    fireEvent.change(evidencia, { target: { value: "corto" } });
    await usuario.click(
      screen.getByRole("button", { name: "Solicitar certificación" }),
    );

    await waitFor(() => expect(evidencia).toHaveFocus());
    expect(evidencia).toHaveAttribute(
      "aria-describedby",
      "evidencia-14-helper-text",
    );
    expect(
      document.getElementById("evidencia-14-helper-text"),
    ).toHaveTextContent("Describe tu evidencia en 10 a 500 caracteres.");
    expect(evidencia).toHaveValue("corto");
    expect(solicitarCertificacion).not.toHaveBeenCalled();
  });

  it("enfoca la observación al rechazar sin explicación", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_CERTIFICADOR);
    vi.mocked(obtenerCertificaciones).mockResolvedValue({
      role: "certificador",
      pending: [SOLICITUD_PENDIENTE],
      resolved: [],
    });

    renderizar(<Certificacion />);

    const observacion = await screen.findByLabelText(/Observación/);
    await usuario.click(screen.getByRole("button", { name: "Rechazar" }));

    await waitFor(() => expect(observacion).toHaveFocus());
    expect(observacion).toHaveAttribute(
      "aria-describedby",
      "observacion-10-helper-text",
    );
    expect(
      document.getElementById("observacion-10-helper-text"),
    ).toHaveTextContent(
      "Explica brevemente por qué se rechaza (mínimo 5 caracteres).",
    );
    expect(observacion).toHaveValue("");
    expect(resolverCertificacion).not.toHaveBeenCalled();
  });

  it("nombra las secciones del panel certificador con sus encabezados", async () => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_CERTIFICADOR);
    vi.mocked(obtenerCertificaciones).mockResolvedValue({
      role: "certificador",
      pending: [SOLICITUD_PENDIENTE],
      resolved: [SOLICITUD_RESUELTA],
    });

    renderizar(<Certificacion />);

    expect(
      await screen.findByRole("region", { name: "Solicitudes pendientes" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Solicitudes que resolviste" }),
    ).toBeInTheDocument();
  });

  it("explica la lista vacía de habilidades por certificar con su acción", async () => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
    vi.mocked(obtenerCertificaciones).mockResolvedValue({
      role: "usuario",
      items: [],
    });

    renderizar(<Certificacion />);

    const vacio = await screen.findByRole("region", {
      name: "Sin habilidades por certificar",
    });
    expect(vacio).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Agrégala en Mi perfil" }),
    ).toHaveAttribute("href", "/perfil");
  });
});
