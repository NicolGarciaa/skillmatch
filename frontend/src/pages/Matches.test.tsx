import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useLocation, useNavigate } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Coincidencia } from "../api/types";
import { obtenerCoincidencias, obtenerSesion } from "../api/skillmatch";
import { Matches } from "./Matches";
import { declaracionesBase, declaracionesEnAncho } from "../test/estilos";
import { renderizar } from "../test/utilidades";
import { CATEGORIAS, COINCIDENCIA_MATEO, SESION_LAURA } from "../test/datos";
import { formatearValor } from "../utils/formato";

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

type CambiosCoincidencia = Partial<Omit<Coincidencia, "habilidad">> & {
  habilidad?: Partial<Coincidencia["habilidad"]>;
};

function coincidencia(
  id: number,
  cambios: CambiosCoincidencia = {},
): Coincidencia {
  const { habilidad, ...resto } = cambios;
  return {
    ...COINCIDENCIA_MATEO,
    ...resto,
    habilidad: { ...COINCIDENCIA_MATEO.habilidad, id, ...habilidad },
  };
}

async function elegirOpcion(
  usuario: ReturnType<typeof userEvent.setup>,
  nombreControl: string,
  nombreOpcion: string,
) {
  await usuario.click(
    screen.getByRole("combobox", { name: nombreControl }),
  );
  await usuario.click(await screen.findByRole("option", { name: nombreOpcion }));
}

function nombresVisibles() {
  return screen
    .getAllByRole("article")
    .map((articulo) =>
      within(articulo).getByRole("heading", { level: 2 }).textContent,
    );
}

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
    expect(screen.getByText("1 coincidencias encontradas")).toBeInTheDocument();
  });

  it("toma el catálogo de la sesión en el filtro de Categoría", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(<Matches />);
    await screen.findByText("86%");

    await usuario.click(screen.getByRole("combobox", { name: "Categoría" }));
    expect(
      screen.getAllByRole("option").map((opcion) => opcion.textContent),
    ).toEqual(["Todas", ...CATEGORIAS]);
  });

  it("muestra los filtros nuevos en la misma tarjeta y los apila en móvil", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(<Matches />);
    await screen.findByText("86%");

    const filtros = screen.getByRole("region", { name: "Filtros" });
    expect(within(filtros).getByRole("textbox", { name: "Buscar" })).toBeInTheDocument();
    expect(
      within(filtros).getByRole("combobox", { name: "Compatibilidad mínima" }),
    ).toBeInTheDocument();
    expect(
      within(filtros).getByRole("combobox", { name: "Calificación mínima" }),
    ).toBeInTheDocument();
    expect(
      within(filtros).getByRole("textbox", { name: "Valor mínimo (COP)" }),
    ).toBeInTheDocument();
    expect(
      within(filtros).getByRole("textbox", { name: "Valor máximo (COP)" }),
    ).toBeInTheDocument();

    const fila = filtros.querySelector(".MuiStack-root");
    expect(fila).not.toBeNull();
    expect(declaracionesBase(fila!)).toContain("flex-direction:column");
    expect(declaracionesEnAncho(fila!, 900)).toContain("flex-direction:row");
  });

  it("busca por persona o habilidad sin distinguir tildes ni mayúsculas", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [
        coincidencia(101, { otroNombre: "José Pérez" }),
        coincidencia(102, {
          otroNombre: "Ana Lozano",
          habilidad: { nombre: "Música para niños" },
        }),
      ],
    });

    renderizar(<Matches />);
    expect(await screen.findAllByRole("article")).toHaveLength(2);

    await usuario.type(
      screen.getByRole("textbox", { name: "Buscar" }),
      "JOSE",
    );
    expect(nombresVisibles()).toEqual(["José Pérez"]);

    await usuario.clear(screen.getByRole("textbox", { name: "Buscar" }));
    await usuario.type(
      screen.getByRole("textbox", { name: "Buscar" }),
      "musica",
    );
    expect(nombresVisibles()).toEqual(["Ana Lozano"]);
    expect(obtenerCoincidencias).toHaveBeenCalledTimes(1);
  });

  it("aplica umbrales inclusivos de compatibilidad del 0, 25, 50 y 75 %", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [
        coincidencia(111, { otroNombre: "Cero", score: 0 }),
        coincidencia(112, { otroNombre: "Veinticinco", score: 25 }),
        coincidencia(113, { otroNombre: "Cincuenta", score: 50 }),
        coincidencia(114, { otroNombre: "Setenta y cinco", score: 75 }),
        coincidencia(115, { otroNombre: "Cien", score: 100 }),
      ],
    });

    renderizar(<Matches />);
    expect(await screen.findAllByRole("article")).toHaveLength(5);

    await elegirOpcion(usuario, "Compatibilidad mínima", "0 %");
    expect(nombresVisibles()).toHaveLength(5);

    await elegirOpcion(usuario, "Compatibilidad mínima", "25 %");
    expect(nombresVisibles()).toEqual([
      "Cien",
      "Setenta y cinco",
      "Cincuenta",
      "Veinticinco",
    ]);

    await elegirOpcion(usuario, "Compatibilidad mínima", "50 %");
    expect(nombresVisibles()).toEqual([
      "Cien",
      "Setenta y cinco",
      "Cincuenta",
    ]);

    await elegirOpcion(usuario, "Compatibilidad mínima", "75 %");
    expect(nombresVisibles()).toEqual(["Cien", "Setenta y cinco"]);
    expect(obtenerCoincidencias).toHaveBeenCalledTimes(1);
  });

  it("excluye a quien no tiene calificación y aplica los mínimos 3+ y 4+", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [
        coincidencia(121, {
          otroNombre: "Sin calificar",
          reputacion: null,
        }),
        coincidencia(122, {
          otroNombre: "Tres",
          reputacion: { promedio: 3, cantidad: 1 },
        }),
        coincidencia(123, {
          otroNombre: "Cuatro",
          reputacion: { promedio: 4, cantidad: 1 },
        }),
      ],
    });

    renderizar(<Matches />);
    expect(await screen.findAllByRole("article")).toHaveLength(3);

    await elegirOpcion(usuario, "Calificación mínima", "3+");
    expect(nombresVisibles()).toEqual(["Tres", "Cuatro"]);

    await elegirOpcion(usuario, "Calificación mínima", "4+");
    expect(nombresVisibles()).toEqual(["Cuatro"]);

    await elegirOpcion(usuario, "Calificación mínima", "Cualquiera");
    expect(nombresVisibles()).toHaveLength(3);
    expect(obtenerCoincidencias).toHaveBeenCalledTimes(1);
  });

  it("acepta importes formateados en COP como límites inclusivos", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [
        coincidencia(131, {
          otroNombre: "Menor",
          habilidad: { valor: 29_999 },
        }),
        coincidencia(132, {
          otroNombre: "En el mínimo",
          habilidad: { valor: 30_000 },
        }),
        coincidencia(133, {
          otroNombre: "En el máximo",
          habilidad: { valor: 40_000 },
        }),
        coincidencia(134, {
          otroNombre: "Mayor",
          habilidad: { valor: 40_001 },
        }),
      ],
    });

    renderizar(<Matches />);
    expect(await screen.findAllByRole("article")).toHaveLength(4);

    await usuario.type(
      screen.getByRole("textbox", { name: "Valor mínimo (COP)" }),
      formatearValor(30_000),
    );
    await usuario.type(
      screen.getByRole("textbox", { name: "Valor máximo (COP)" }),
      formatearValor(40_000),
    );

    expect(nombresVisibles()).toEqual(["En el mínimo", "En el máximo"]);
    expect(obtenerCoincidencias).toHaveBeenCalledTimes(1);
  });

  it("combina todos los filtros sin reconsultar ni alterar el puntaje", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [
        coincidencia(141, {
          otroNombre: "José Pérez",
          habilidad: { valor: 35_000 },
          score: 75,
          reputacion: { promedio: 4, cantidad: 2 },
        }),
        coincidencia(142, {
          otroNombre: "Ana Lozano",
          habilidad: { valor: 35_000 },
          score: 80,
          reputacion: { promedio: 4.5, cantidad: 1 },
        }),
        coincidencia(143, {
          otroNombre: "Luis Poco",
          habilidad: { valor: 35_000 },
          score: 74,
          reputacion: { promedio: 4.2, cantidad: 1 },
        }),
        coincidencia(144, {
          otroNombre: "Marta Barata",
          habilidad: { valor: 20_000 },
          score: 80,
          reputacion: { promedio: 4.1, cantidad: 1 },
        }),
        coincidencia(145, {
          otroNombre: "Nora Media",
          habilidad: { valor: 35_000 },
          score: 80,
          reputacion: { promedio: 3.9, cantidad: 1 },
        }),
        coincidencia(146, {
          otroNombre: "Óscar Caro",
          habilidad: { valor: 45_000 },
          score: 80,
          reputacion: { promedio: 4.1, cantidad: 1 },
        }),
      ],
    });

    renderizar(<Matches />, "/matches?categoria=Dise%C3%B1o");
    expect(await screen.findAllByRole("article")).toHaveLength(6);

    await usuario.type(
      screen.getByRole("textbox", { name: "Buscar" }),
      "JOSE",
    );
    await elegirOpcion(usuario, "Compatibilidad mínima", "75 %");
    await elegirOpcion(usuario, "Calificación mínima", "4+");
    await usuario.type(
      screen.getByRole("textbox", { name: "Valor mínimo (COP)" }),
      formatearValor(30_000),
    );
    await usuario.type(
      screen.getByRole("textbox", { name: "Valor máximo (COP)" }),
      formatearValor(40_000),
    );

    expect(nombresVisibles()).toEqual(["José Pérez"]);
    expect(
      screen.getByRole("progressbar", {
        name: "Compatibilidad de José Pérez",
      }),
    ).toHaveAttribute("aria-valuenow", "75");
    expect(screen.getByText("Misma categoría +30")).toBeInTheDocument();
    expect(obtenerCoincidencias).toHaveBeenCalledTimes(1);
    expect(obtenerCoincidencias).toHaveBeenCalledWith(
      {
        categoria: "Diseño",
        soloMutuo: false,
        soloCertificadas: false,
      },
      expect.anything(),
    );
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

  it("limpia los filtros locales sin perder el orden elegido", async () => {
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
      "/matches?orden=valor&solo_mutuo=1",
    );
    await screen.findByText("86%");

    await usuario.type(
      screen.getByRole("textbox", { name: "Buscar" }),
      "Mateo",
    );
    await elegirOpcion(usuario, "Compatibilidad mínima", "25 %");
    await elegirOpcion(usuario, "Calificación mínima", "3+");
    await usuario.type(
      screen.getByRole("textbox", { name: "Valor mínimo (COP)" }),
      formatearValor(10_000),
    );
    await usuario.type(
      screen.getByRole("textbox", { name: "Valor máximo (COP)" }),
      formatearValor(50_000),
    );
    expect(screen.getByTestId("url")).toHaveTextContent(
      "?solo_mutuo=1&orden=valor",
    );

    await usuario.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    expect(screen.getByTestId("url")).toHaveTextContent("?orden=valor");
    expect(screen.getByRole("textbox", { name: "Buscar" })).toHaveValue("");
    expect(
      screen.getByRole("combobox", { name: "Compatibilidad mínima" }),
    ).toHaveTextContent("0 %");
    expect(
      screen.getByRole("combobox", { name: "Calificación mínima" }),
    ).toHaveTextContent("Cualquiera");
    expect(
      screen.getByRole("textbox", { name: "Valor mínimo (COP)" }),
    ).toHaveValue("");
    expect(
      screen.getByRole("textbox", { name: "Valor máximo (COP)" }),
    ).toHaveValue("");
    expect(
      screen.getByRole("checkbox", { name: "Solo match mutuo" }),
    ).not.toBeChecked();
    expect(
      screen.getByRole("combobox", { name: "Ordenar por" }),
    ).toHaveTextContent("Mayor valor");
    await waitFor(() =>
      expect(obtenerCoincidencias).toHaveBeenLastCalledWith(
        {
          categoria: "",
          soloMutuo: false,
          soloCertificadas: false,
        },
        expect.anything(),
      ),
    );
    expect(screen.getByText("86%")).toBeInTheDocument();
  });

  it("ofrece las cuatro opciones de orden sin duplicados funcionales", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(<Matches />);
    await screen.findByText("86%");

    await usuario.click(
      screen.getByRole("combobox", { name: "Ordenar por" }),
    );

    expect(
      screen.getAllByRole("option").map((opcion) => opcion.textContent),
    ).toEqual([
      "Mayor compatibilidad",
      "Mayor valor",
      "Nombre",
      "Mejor reputación",
    ]);
  });

  it("ordena por reputación descendente y deja las sin calificar al final", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [
        coincidencia(151, {
          otroNombre: "Sin calificar",
          score: 100,
          reputacion: null,
        }),
        coincidencia(152, {
          otroNombre: "Tres y media",
          score: 90,
          reputacion: { promedio: 3.5, cantidad: 1 },
        }),
        coincidencia(153, {
          otroNombre: "Cuatro",
          score: 80,
          reputacion: { promedio: 4, cantidad: 2 },
        }),
        coincidencia(154, {
          otroNombre: "Cinco",
          score: 10,
          reputacion: { promedio: 5, cantidad: 3 },
        }),
      ],
    });

    renderizar(
      <>
        <Matches />
        <ControlesUrl />
      </>,
    );
    expect(await screen.findAllByRole("article")).toHaveLength(4);

    await elegirOpcion(usuario, "Ordenar por", "Mejor reputación");

    expect(nombresVisibles()).toEqual([
      "Cinco",
      "Cuatro",
      "Tres y media",
      "Sin calificar",
    ]);
    expect(screen.getByText("Sin calificaciones")).toBeInTheDocument();
    expect(screen.queryByText("0.0 (0)")).not.toBeInTheDocument();
    expect(screen.getByTestId("url")).toHaveTextContent("?orden=reputacion");
    expect(obtenerCoincidencias).toHaveBeenCalledTimes(1);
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
    ).toHaveTextContent("Mayor compatibilidad");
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

  it("muestra el estado filtrado cuando un filtro local deja cero resultados", async () => {
    const usuario = userEvent.setup();
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [COINCIDENCIA_MATEO],
    });

    renderizar(<Matches />);
    await screen.findByText("86%");

    await usuario.type(
      screen.getByRole("textbox", { name: "Buscar" }),
      "Nadie",
    );

    const vacio = await screen.findByRole("region", {
      name: "No hay coincidencias con estos filtros",
    });
    expect(vacio.querySelector("svg[aria-hidden='true']")).not.toBeNull();
    expect(screen.getByText("0 coincidencias encontradas")).toBeInTheDocument();

    await usuario.click(
      within(vacio).getByRole("button", { name: "Limpiar filtros" }),
    );

    expect(screen.getByRole("textbox", { name: "Buscar" })).toHaveValue("");
    expect(await screen.findByRole("article")).toBeInTheDocument();
  });

  it("ofrece quitar los filtros cuando la lista queda vacía por ellos", async () => {
    vi.mocked(obtenerCoincidencias).mockResolvedValue({
      tieneBusco: true,
      filtros: FILTROS_VACIOS,
      matches: [],
    });

    renderizar(<Matches />, "/matches?solo_mutuo=1");

    const vacio = await screen.findByRole("region", {
      name: "No hay coincidencias con estos filtros",
    });
    expect(vacio).toBeInTheDocument();
    expect(vacio.querySelector("svg[aria-hidden='true']")).not.toBeNull();
    expect(
      within(vacio).getByRole("button", { name: "Limpiar filtros" }),
    ).toBeInTheDocument();
    expect(screen.getByText("0 coincidencias encontradas")).toBeInTheDocument();
  });
});
