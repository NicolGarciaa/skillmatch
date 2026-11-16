import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useLocation, useNavigate } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { obtenerCoincidencias, obtenerSesion } from "../api/skillmatch";
import { Matches } from "./Matches";
import { declaracionesBase, declaracionesEnAncho } from "../test/estilos";
import { renderizar } from "../test/utilidades";
import { COINCIDENCIA_MATEO, SESION_LAURA } from "../test/datos";

vi.mock("../api/skillmatch", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/skillmatch")>();
  return {
    ...actual,
    obtenerSesion: vi.fn(),
    obtenerCoincidencias: vi.fn(),
  };
});

const FILTROS_VACIOS = {
  categoria: "",
  soloMutuo: false,
  soloCertificadas: false,
};

/** Expone la URL actual y un botón para retroceder en el historial. */
function ControlesUrl() {
  const { search } = useLocation();
  const navegar = useNavigate();
  return (
    <>
      <output data-testid="url">{search}</output>
      <button type="button" onClick={() => navegar(-1)}>
        atrás
      </button>
    </>
  );
}

describe("Matches", () => {
  beforeEach(() => {
    vi.mocked(obtenerSesion).mockResolvedValue(SESION_LAURA);
    vi.mocked(obtenerCoincidencias).mockReset();
  });

  it("muestra puntajes, desglose y coincidencias calculadas por el backend", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(<Matches />);

    expect(await screen.findByText("86%")).toBeInTheDocument();
    expect(screen.getByText("Misma categoría +30")).toBeInTheDocument();
    expect(screen.getByText("Habilidad certificada +10")).toBeInTheDocument();
    expect(screen.getByText("Palabras en común: logo.")).toBeInTheDocument();
    expect(
      screen.getByText("Además, Mateo Ruiz busca: Aprender Python."),
    ).toBeInTheDocument();
    expect(screen.getByText("4.5 (2)")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "4.5 de 5 estrellas · 2 calificaciones",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("4.5 (2)")).toHaveAttribute("aria-hidden", "true");
    expect(
      screen.getByRole("link", { name: "Proponer acuerdo" }),
    ).toHaveAttribute("href", "/acuerdo/8");
  });

  it("envía los filtros elegidos a la API y los conserva en la vista", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(<Matches />);
    await screen.findByText("86%");

    await usuario.click(screen.getByLabelText("Categoría"));
    await usuario.click(await screen.findByRole("option", { name: "Diseño" }));

    await waitFor(() =>
      expect(obtenerCoincidencias).toHaveBeenLastCalledWith(
        {
          categoria: "Diseño",
          soloMutuo: false,
          soloCertificadas: false,
        },
        expect.anything(),
      ),
    );

    await usuario.click(
      screen.getByRole("checkbox", { name: "Solo match mutuo" }),
    );
    await waitFor(() =>
      expect(obtenerCoincidencias).toHaveBeenLastCalledWith(
        {
          categoria: "Diseño",
          soloMutuo: true,
          soloCertificadas: false,
        },
        expect.anything(),
      ),
    );
  });

  it("restaura desde la URL la categoría, los filtros y el orden", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(
      <Matches />,
      "/matches?categoria=Dise%C3%B1o&solo_mutuo=1&solo_certificadas=1&orden=valor",
    );

    await waitFor(() =>
      expect(obtenerCoincidencias).toHaveBeenCalledWith(
        {
          categoria: "Diseño",
          soloMutuo: true,
          soloCertificadas: true,
        },
        expect.anything(),
      ),
    );
    expect(
      screen.getByRole("combobox", { name: "Categoría" }),
    ).toHaveTextContent("Diseño");
    expect(
      screen.getByRole("checkbox", { name: "Solo match mutuo" }),
    ).toBeChecked();
    expect(
      screen.getByRole("checkbox", { name: "Solo certificadas" }),
    ).toBeChecked();
    expect(
      screen.getByRole("combobox", { name: "Ordenar por" }),
    ).toHaveTextContent("Mayor valor");
  });

  it("escribe los filtros en la URL y restaura el estado al volver atrás", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(
      <>
        <Matches />
        <ControlesUrl />
      </>,
    );
    await screen.findByText("86%");

    await usuario.click(screen.getByLabelText("Categoría"));
    await usuario.click(await screen.findByRole("option", { name: "Diseño" }));
    expect(screen.getByTestId("url")).toHaveTextContent(
      "?categoria=Dise%C3%B1o",
    );

    await usuario.click(
      screen.getByRole("checkbox", { name: "Solo match mutuo" }),
    );
    expect(screen.getByTestId("url")).toHaveTextContent(
      "?categoria=Dise%C3%B1o&solo_mutuo=1",
    );

    await usuario.click(screen.getByRole("button", { name: "atrás" }));
    expect(screen.getByTestId("url")).toHaveTextContent(
      "?categoria=Dise%C3%B1o",
    );
    expect(
      screen.getByRole("checkbox", { name: "Solo match mutuo" }),
    ).not.toBeChecked();
    expect(
      screen.getByRole("combobox", { name: "Categoría" }),
    ).toHaveTextContent("Diseño");
    await waitFor(() =>
      expect(obtenerCoincidencias).toHaveBeenLastCalledWith(
        {
          categoria: "Diseño",
          soloMutuo: false,
          soloCertificadas: false,
        },
        expect.anything(),
      ),
    );
  });

  it("omite los valores por defecto en la URL", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(
      <>
        <Matches />
        <ControlesUrl />
      </>,
      "/matches?solo_mutuo=1",
    );
    await screen.findByText("86%");
    expect(screen.getByTestId("url")).toHaveTextContent("?solo_mutuo=1");

    await usuario.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    expect(screen.getByTestId("url")).toHaveTextContent("");
  });

  it("normaliza un orden desconocido sin perder la categoría válida", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(
      <>
        <Matches />
        <ControlesUrl />
      </>,
      "/matches?categoria=Dise%C3%B1o&orden=inventado",
    );

    await waitFor(() =>
      expect(obtenerCoincidencias).toHaveBeenCalledWith(
        {
          categoria: "Diseño",
          soloMutuo: false,
          soloCertificadas: false,
        },
        expect.anything(),
      ),
    );
    expect(
      screen.getByRole("combobox", { name: "Ordenar por" }),
    ).toHaveTextContent("Mejor compatibilidad");
    expect(screen.getByTestId("url")).toHaveTextContent(
      "?categoria=Dise%C3%B1o",
    );
    expect(screen.queryByText("No se pudo completar la operación")).toBeNull();
  });

  it("descarta una categoría desconocida y conserva el resto de filtros", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(
      <>
        <Matches />
        <ControlesUrl />
      </>,
      "/matches?categoria=Inventada&solo_mutuo=1",
    );
    await screen.findByText("86%");

    await waitFor(() =>
      expect(obtenerCoincidencias).toHaveBeenLastCalledWith(
        {
          categoria: "",
          soloMutuo: true,
          soloCertificadas: false,
        },
        expect.anything(),
      ),
    );
    await waitFor(() =>
      expect(screen.getByTestId("url")).toHaveTextContent("?solo_mutuo=1"),
    );
    expect(
      screen.getByRole("checkbox", { name: "Solo match mutuo" }),
    ).toBeChecked();
    expect(screen.queryByText("No se pudo completar la operación")).toBeNull();
  });

  it("acepta los alias mutuo y certificadas y los reescribe al nombre canónico", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(
      <>
        <Matches />
        <ControlesUrl />
      </>,
      "/matches?mutuo=1&certificadas=true",
    );
    await screen.findByText("86%");

    await waitFor(() =>
      expect(screen.getByTestId("url")).toHaveTextContent(
        "?solo_mutuo=1&solo_certificadas=1",
      ),
    );
    expect(
      screen.getByRole("checkbox", { name: "Solo match mutuo" }),
    ).toBeChecked();
    expect(
      screen.getByRole("checkbox", { name: "Solo certificadas" }),
    ).toBeChecked();
    expect(obtenerCoincidencias).toHaveBeenCalledWith(
      { categoria: "", soloMutuo: true, soloCertificadas: true },
      expect.anything(),
    );
  });

  it("indica la carga mientras espera la respuesta", async () => {
    vi.mocked(obtenerCoincidencias).mockReturnValue(new Promise(() => undefined));

    renderizar(<Matches />);

    expect(
      await screen.findByText("Buscando coincidencias…"),
    ).toBeInTheDocument();
  });

  it("muestra el error recuperable y reintenta la consulta", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias)
      .mockRejectedValueOnce(new Error("fallo de red"))
      .mockResolvedValueOnce({
        tieneBusco: true,
        filtros: FILTROS_VACIOS,
        matches: [],
      });

    renderizar(<Matches />);

    expect(
      await screen.findByText("No se pudo completar la operación"),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(
      await screen.findByText(
        "Por ahora nadie ofrece algo que coincida con lo que buscas. Vuelve a revisar más tarde.",
      ),
    ).toBeInTheDocument();
  });

  it("invita a agregar una búsqueda cuando no hay habilidades buscadas", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: false,
      filtros: FILTROS_VACIOS,
      matches: [],
    });

    renderizar(<Matches />);

    expect(
      await screen.findByText(
        "Primero agrega al menos una habilidad que buscas para calcular coincidencias.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ir a Mi perfil" }),
    ).toHaveAttribute("href", "/perfil");
  });

  it("organiza las coincidencias en una cuadrícula de una, dos y tres columnas", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [
        COINCIDENCIA_MATEO,
        {
          ...COINCIDENCIA_MATEO,
          otroNombre: "Sofía Lozano",
          habilidad: { ...COINCIDENCIA_MATEO.habilidad, id: 12 },
        },
      ],
    });

    renderizar(<Matches />);

    const tarjetas = await screen.findAllByRole("article");
    expect(tarjetas).toHaveLength(2);

    const cuadricula = tarjetas[0].parentElement;
    expect(cuadricula).not.toBeNull();
    expect(declaracionesBase(cuadricula!)).toContain("display:grid");
    expect(declaracionesBase(cuadricula!)).toContain(
      "grid-template-columns:1fr",
    );
    expect(declaracionesEnAncho(cuadricula!, 600)).toContain(
      "grid-template-columns:1fr 1fr",
    );
    expect(declaracionesEnAncho(cuadricula!, 1200)).toContain(
      "grid-template-columns:repeat(3, 1fr)",
    );
  });

  it("estira las tarjetas con su contenido y ancla la acción al pie sin recortarlo", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(<Matches />);

    const tarjeta = await screen.findByRole("article");
    const estilos = declaracionesBase(tarjeta);
    expect(estilos).toContain("display:flex");
    expect(estilos).toContain("flex-direction:column");

    // La cuadrícula no impone alturas ni filas fijas: cada fila crece con su
    // contenido y la acción queda al pie de la tarjeta.
    expect(declaracionesBase(tarjeta.parentElement!)).not.toContain(
      "grid-auto-rows",
    );
    const accion = screen.getByRole("link", { name: "Proponer acuerdo" });
    expect(accion.parentElement?.getAttribute("style")).toContain(
      "margin-top: auto",
    );
  });

  it("muestra el puntaje en una barra de progreso con su escala accesible", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(<Matches />);

    expect(await screen.findByText("86%")).toBeInTheDocument();

    const barra = screen.getByRole("progressbar", {
      name: "Compatibilidad de Mateo Ruiz",
    });
    expect(barra).toHaveAttribute("aria-valuenow", "86");
    expect(barra).toHaveAttribute("aria-valuemin", "0");
    expect(barra).toHaveAttribute("aria-valuemax", "100");
  });

  it("representa los extremos 0 y 100 dentro del rango de la barra", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [
        { ...COINCIDENCIA_MATEO, otroNombre: "Ana Cero", score: 0 },
        {
          ...COINCIDENCIA_MATEO,
          otroNombre: "Bruno Cien",
          score: 100,
          habilidad: { ...COINCIDENCIA_MATEO.habilidad, id: 9 },
        },
      ],
    });

    renderizar(<Matches />);

    const minimo = await screen.findByRole("progressbar", {
      name: "Compatibilidad de Ana Cero",
    });
    const maximo = screen.getByRole("progressbar", {
      name: "Compatibilidad de Bruno Cien",
    });

    expect(minimo).toHaveAttribute("aria-valuenow", "0");
    expect(minimo).toHaveAttribute("aria-valuemin", "0");
    expect(maximo).toHaveAttribute("aria-valuenow", "100");
    expect(maximo).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("muestra la insignia de certificación y la reputación, sin inventar valores cuando no hay calificaciones", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [
        COINCIDENCIA_MATEO,
        {
          ...COINCIDENCIA_MATEO,
          otroNombre: "Sin Calificar",
          reputacion: null,
          habilidad: {
            ...COINCIDENCIA_MATEO.habilidad,
            id: 15,
            certificada: false,
          },
        },
      ],
    });

    renderizar(<Matches />);

    await screen.findAllByRole("article");

    // Insignia con texto y reputación con estrellas, promedio y cantidad.
    expect(screen.getByText("Certificada")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "4.5 de 5 estrellas · 2 calificaciones",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("4.5 (2)")).toBeInTheDocument();

    // Sin calificaciones: ni estrellas ni promedios inventados.
    expect(screen.getByText("Sin calificaciones")).toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(1);
  });

  it("reserva la forma de las tarjetas mientras carga, sin dejar la pantalla en blanco", async () => {
    vi.mocked(obtenerCoincidencias).mockReturnValue(new Promise(() => undefined));

    renderizar(<Matches />);

    const esqueleto = await screen.findByTestId("esqueleto-coincidencias");
    expect(esqueleto).toHaveAttribute("aria-hidden", "true");
    expect(esqueleto.childElementCount).toBe(3);
    expect(
      esqueleto.querySelectorAll(".MuiSkeleton-root").length,
    ).toBeGreaterThan(0);
    expect(screen.getByText("Buscando coincidencias…")).toBeInTheDocument();
  });

  it("distingue la lista vacía de un error y ofrece la acción siguiente", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [],
    });

    renderizar(<Matches />);

    const vacio = await screen.findByRole("region", {
      name: "Aún no hay coincidencias",
    });
    expect(vacio).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Revisar mi perfil" }),
    ).toHaveAttribute("href", "/perfil");
  });

  it("ofrece quitar los filtros cuando la lista queda vacía por ellos", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [],
    });

    renderizar(<Matches />, "/matches?solo_mutuo=1");

    expect(
      await screen.findByRole("region", {
        name: "Sin resultados con estos filtros",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Quitar filtros" }),
    ).toBeInTheDocument();
  });
});
