import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  obtenerAcuerdos,
  obtenerSesion,
  responderAcuerdo,
} from "../api/skillmatch";
import type { AcuerdoResumen } from "../api/types";
import { Acuerdos } from "./Acuerdos";
import { renderizar } from "../test/utilidades";
import { SESION_LAURA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    obtenerAcuerdos: vi.fn(),
    responderAcuerdo: vi.fn(),
  };
});

const PROPUESTA_RECIBIDA: AcuerdoResumen = {
  id: 1,
  estado: "propuesto",
  soyProponente: false,
  otroNombre: "Mateo Ruiz",
  doyNombre: "Clases de Python",
  doyValor: 50_000,
  reciboNombre: "Logo y branding",
  reciboValor: 40_000,
  resultado:
    "Lo que ofreces vale $10000 más. La otra persona te compensa con $10000.",
  yaCalifique: false,
};

describe("Acuerdos", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
    vi.mocked(obtenerAcuerdos).mockReset();
    vi.mocked(responderAcuerdo).mockReset();
  });

  it("acepta una propuesta recibida y muestra el estado actualizado", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerAcuerdos)
      .mockResolvedValueOnce({ agreements: [PROPUESTA_RECIBIDA] })
      .mockResolvedValueOnce({
        agreements: [{ ...PROPUESTA_RECIBIDA, estado: "aceptado" }],
      });
    vi.mocked(responderAcuerdo).mockResolvedValue({
      message: "Propuesta aceptada.",
      agreement: {
        id: 1,
        estado: "aceptado",
        proponenteId: 4,
        receptorId: 3,
        nombreProp: "Logo y branding",
        valorProp: 40_000,
        nombreRec: "Clases de Python",
        valorRec: 50_000,
        nombreProponente: "Mateo Ruiz",
        nombreReceptor: "Laura Gómez",
      },
    });

    renderizar(<Acuerdos />);

    expect(
      await screen.findByText("Propuesta recibida de Mateo Ruiz"),
    ).toBeInTheDocument();
    expect(screen.getByText(/Tú das:/).closest("p")).toHaveTextContent(
      "Clases de Python",
    );
    expect(screen.getByText(/Tú das:/).closest("p")).toHaveTextContent(
      "$ 50.000",
    );
    expect(screen.getByText(/Tú recibes:/).closest("p")).toHaveTextContent(
      "Logo y branding",
    );
    expect(screen.getByText(/Tú recibes:/).closest("p")).toHaveTextContent(
      "$ 40.000",
    );
    // compensación formateada en es-CO
    expect(
      screen.getByText(/La otra persona te compensa con/),
    ).toHaveTextContent("$ 10.000");

    await usuario.click(screen.getByRole("button", { name: "Aceptar" }));

    expect(responderAcuerdo).toHaveBeenCalledWith(1, "aceptado");
    expect(await screen.findByText("Propuesta aceptada.")).toBeInTheDocument();
    expect(await screen.findByText("Aceptado")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Calificar a Mateo Ruiz" }),
    ).toHaveAttribute("href", "/calificar/1");
  });

  it("no ofrece responder una propuesta que ya fue aceptada", async () => {
    vi.mocked(obtenerAcuerdos).mockResolvedValue({
      agreements: [{ ...PROPUESTA_RECIBIDA, estado: "aceptado" }],
    });

    renderizar(<Acuerdos />);

    await waitFor(() =>
      expect(screen.getByText("Aceptado")).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole("button", { name: "Aceptar" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Rechazar" }),
    ).not.toBeInTheDocument();
  });

  it("muestra nombres y resultados largos sin recortar", async () => {
    const otroNombre = "Mateo Alejandro Ruiz Fernández";
    const resultado = "La diferencia de valor es considerable. ".repeat(6);
    vi.mocked(obtenerAcuerdos).mockResolvedValue({
      agreements: [
        {
          ...PROPUESTA_RECIBIDA,
          estado: "aceptado",
          otroNombre,
          resultado,
        },
      ],
    });

    renderizar(<Acuerdos />);

    const tarjeta = await screen.findByRole("article");
    expect(tarjeta).toHaveTextContent(`Propuesta recibida de ${otroNombre}`);
    expect(tarjeta).toHaveTextContent(resultado.trim());
    expect(
      screen.getByRole("link", { name: `Calificar a ${otroNombre}` }),
    ).toBeInTheDocument();
  });

  it("pide confirmación antes de rechazar y no llama a la API al cancelar", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerAcuerdos).mockResolvedValue({
      agreements: [PROPUESTA_RECIBIDA],
    });

    renderizar(<Acuerdos />);
    await screen.findByText("Propuesta recibida de Mateo Ruiz");

    await usuario.click(screen.getByRole("button", { name: "Rechazar" }));

    const dialogo = await screen.findByRole("dialog", {
      name: "Rechazar propuesta",
    });
    expect(dialogo).toHaveTextContent(
      "Vas a rechazar la propuesta de Mateo Ruiz.",
    );
    const cancelar = screen.getByRole("button", { name: "Cancelar" });
    await waitFor(() => expect(cancelar).toHaveFocus());
    expect(responderAcuerdo).not.toHaveBeenCalled();

    await usuario.click(cancelar);

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(responderAcuerdo).not.toHaveBeenCalled();
    expect(
      screen.getByText("Propuesta recibida de Mateo Ruiz"),
    ).toBeInTheDocument();
  });

  it("rechaza la propuesta al confirmar el diálogo", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerAcuerdos)
      .mockResolvedValueOnce({ agreements: [PROPUESTA_RECIBIDA] })
      .mockResolvedValueOnce({
        agreements: [{ ...PROPUESTA_RECIBIDA, estado: "rechazado" }],
      });
    vi.mocked(responderAcuerdo).mockResolvedValue({
      message: "Propuesta rechazada.",
      agreement: {
        id: 1,
        estado: "rechazado",
        proponenteId: 4,
        receptorId: 3,
        nombreProp: "Logo y branding",
        valorProp: 40_000,
        nombreRec: "Clases de Python",
        valorRec: 50_000,
        nombreProponente: "Mateo Ruiz",
        nombreReceptor: "Laura Gómez",
      },
    });

    renderizar(<Acuerdos />);
    await screen.findByText("Propuesta recibida de Mateo Ruiz");

    await usuario.click(screen.getByRole("button", { name: "Rechazar" }));
    const dialogo = await screen.findByRole("dialog", {
      name: "Rechazar propuesta",
    });
    await usuario.click(
      within(dialogo).getByRole("button", { name: "Rechazar propuesta" }),
    );

    await waitFor(() =>
      expect(responderAcuerdo).toHaveBeenCalledWith(1, "rechazado"),
    );
    expect(await screen.findByText("Propuesta rechazada.")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("anuncia cada tarjeta con el encabezado que la identifica", async () => {
    vi.mocked(obtenerAcuerdos).mockResolvedValue({
      agreements: [PROPUESTA_RECIBIDA],
    });

    renderizar(<Acuerdos />);

    const tarjeta = await screen.findByRole("article");
    const titulo = screen.getByRole("heading", {
      name: "Propuesta recibida de Mateo Ruiz",
    });
    expect(titulo.id).not.toBe("");
    expect(tarjeta).toHaveAttribute("aria-labelledby", titulo.id);
  });

  it("muestra un estado vacío con ícono y texto breve, sin parecer un error", async () => {
    vi.mocked(obtenerAcuerdos).mockResolvedValue({ agreements: [] });

    renderizar(<Acuerdos />);

    const vacio = await screen.findByRole("region", {
      name: "Aún no tienes acuerdos",
    });
    expect(vacio).toBeInTheDocument();
    expect(
      screen.getByText("Cuando envíes o recibas una propuesta, aparecerá aquí."),
    ).toBeInTheDocument();
    expect(vacio.querySelector("svg[aria-hidden='true']")).not.toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
