import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EstadoAsync } from "./EstadoAsync";

const base = {
  cargandoInicial: false,
  actualizando: false,
  error: null,
  recargar: () => {},
  mensajeCarga: "Cargando…",
};

describe("EstadoAsync", () => {
  it("muestra el esqueleto y anuncia la carga inicial", () => {
    render(
      <EstadoAsync {...base} datos={null} cargandoInicial>
        {() => <p>contenido</p>}
      </EstadoAsync>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Cargando…");
    expect(screen.getByTestId("esqueleto-lista")).toBeInTheDocument();
    expect(screen.queryByText("contenido")).not.toBeInTheDocument();
  });

  it("mantiene los datos previos visibles y ocupados durante la actualización", () => {
    render(
      <EstadoAsync
        {...base}
        datos={{ total: 2 }}
        actualizando
        mensajeActualizando="Actualizando coincidencias…"
      >
        {(datos) => <p>resultado {datos.total}</p>}
      </EstadoAsync>,
    );

    const contenido = screen.getByText("resultado 2");
    expect(contenido).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Actualizando coincidencias…",
    );
    expect(contenido.closest("[aria-busy]")).toHaveAttribute("aria-busy", "true");
  });

  it("conserva el contenido y ofrece reintentar cuando falla una recarga", async () => {
    const recargar = vi.fn();
    render(
      <EstadoAsync
        {...base}
        datos={{ total: 1 }}
        error="La conexión falló."
        recargar={recargar}
      >
        {(datos) => <p>resultado {datos.total}</p>}
      </EstadoAsync>,
    );

    expect(screen.getByText("resultado 1")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("La conexión falló.");

    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(recargar).toHaveBeenCalledTimes(1);
  });

  it("distingue la ausencia de resultados de un error", () => {
    render(
      <EstadoAsync
        {...base}
        datos={[] as string[]}
        mensajeVacio="Aún no hay coincidencias."
        estaVacio={(lista) => lista.length === 0}
      >
        {() => <p>lista</p>}
      </EstadoAsync>,
    );

    expect(screen.getByText("Aún no hay coincidencias.")).toBeInTheDocument();
    expect(screen.queryByText("lista")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("muestra solo el error recuperable cuando no hay datos", () => {
    render(
      <EstadoAsync {...base} datos={null} error="No se pudo cargar.">
        {() => <p>contenido</p>}
      </EstadoAsync>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar.");
    expect(screen.queryByText("contenido")).not.toBeInTheDocument();
  });
});
