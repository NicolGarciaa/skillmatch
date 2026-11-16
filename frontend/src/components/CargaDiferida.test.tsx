import { act, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { obtenerSesion } from "../api/skillmatch";
import { renderizar } from "../test/utilidades";
import { SESION_LAURA } from "../test/datos";
import { paginaDiferida } from "../utils/cargaDiferida";
import { Layout } from "./Layout";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return { ...actual, obtenerSesion: vi.fn() };
});

type ModuloDiferido = { Pagina: () => ReactElement };

describe("carga diferida de páginas", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
  });

  it("mantiene cabecera y pie visibles mientras llega el fragmento", async () => {
    let resolver!: (modulo: ModuloDiferido) => void;
    const moduloPendiente = new Promise<ModuloDiferido>((resolverPromesa) => {
      resolver = resolverPromesa;
    });
    const Pagina = paginaDiferida(
      () => moduloPendiente,
      "Pagina",
    );

    renderizar(
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Pagina />} />
        </Route>
      </Routes>,
    );

    expect(await screen.findByText("Cargando la página…")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "SkillMatch" })).toBeInTheDocument();
    expect(
      screen.getByText(/Proyecto Integrador de Área/),
    ).toBeInTheDocument();

    await act(async () => {
      resolver({ Pagina: () => <p>Contenido de la página diferida</p> });
      await moduloPendiente;
    });

    expect(
      await screen.findByText("Contenido de la página diferida"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Cargando la página…")).not.toBeInTheDocument();
  });

  it("reintenta la importación y renderiza la página cuando el fragmento falla una vez", async () => {
    const importar = vi
      .fn<() => Promise<ModuloDiferido>>()
      .mockRejectedValueOnce(new Error("fallo de red"))
      .mockResolvedValueOnce({
        Pagina: () => <p>Contenido recuperado</p>,
      });
    const Pagina = paginaDiferida(importar, "Pagina");

    renderizar(
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Pagina />} />
        </Route>
      </Routes>,
    );

    expect(await screen.findByText("Contenido recuperado")).toBeInTheDocument();
    expect(importar).toHaveBeenCalledTimes(2);
  });
});
