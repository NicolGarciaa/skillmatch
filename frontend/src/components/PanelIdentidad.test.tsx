import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { tema } from "../theme";
import { declaracionesBase, declaracionesEnAncho } from "../test/estilos";
import { renderizar } from "../test/utilidades";
import { PanelIdentidad } from "./PanelIdentidad";

describe("PanelIdentidad", () => {
  it("muestra el degradado de la marca, la descripción y tres beneficios cortos, sin repetir el nombre", () => {
    renderizar(<PanelIdentidad />);

    const panel = screen.getByTestId("panel-identidad");
    const estilos = getComputedStyle(panel);

    expect(estilos.backgroundImage).toContain(tema.palette.primary.main);
    expect(estilos.backgroundImage).toContain(tema.palette.secondary.main);
    expect(estilos.color).toBe("rgb(255, 255, 255)");

    expect(panel).not.toHaveTextContent("SkillMatch");

    const beneficios = screen.getAllByRole("listitem");
    expect(beneficios).toHaveLength(3);
    for (const beneficio of beneficios) {
      expect(beneficio.textContent?.trim()).not.toBe("");
    }
  });

  it("oculta los íconos de los beneficios a las tecnologías de asistencia", () => {
    const { container } = renderizar(<PanelIdentidad />);

    const iconos = container.querySelectorAll("svg");
    expect(iconos.length).toBeGreaterThan(0);
    for (const icono of iconos) {
      expect(icono).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("se oculta por debajo de 900 px y aparece como columna desde 900 px", () => {
    renderizar(<PanelIdentidad />);

    const panel = screen.getByTestId("panel-identidad");

    expect(declaracionesBase(panel)).toContain("display:none");
    expect(declaracionesEnAncho(panel, 900)).toContain("display:flex");
  });

  it("es estático: no declara animación ni transición propias", () => {
    renderizar(<PanelIdentidad />);

    const panel = screen.getByTestId("panel-identidad");
    const declaraciones = declaracionesBase(panel);

    expect(declaraciones).not.toContain("animation");
    expect(declaraciones).not.toContain("transition");
  });
});
