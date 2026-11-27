import { ThemeProvider } from "@mui/material/styles";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";

import { tema } from "../theme";
import { LogoMarca } from "./LogoMarca";

function rgb(hex: string): string {
  const [rojo, verde, azul] = hex
    .replace("#", "")
    .match(/../g)!
    .map((canal) => parseInt(canal, 16));
  return `rgb(${rojo}, ${verde}, ${azul})`;
}

function renderLogo(ui: ReactElement) {
  return render(<ThemeProvider theme={tema}>{ui}</ThemeProvider>);
}

describe("LogoMarca", () => {
  it("reserva las dimensiones intrínsecas y carga de inmediato en la barra", () => {
    renderLogo(
      <LogoMarca
        src="/img/logo/logo-horizontal-blanco.png"
        alt="SkillMatch"
        alto={40}
        cargaInmediata
      />,
    );

    const imagen = screen.getByRole("img", { name: "SkillMatch" });
    expect(imagen).toHaveAttribute("width", "2152");
    expect(imagen).toHaveAttribute("height", "612");
    expect(imagen).toHaveAttribute("loading", "eager");
    expect(imagen.style.height).toBe("40px");
  });

  it("limita el ancho y difiere la carga fuera de la barra", () => {
    renderLogo(
      <LogoMarca
        src="/img/logo/logo-completo.png"
        alt="SkillMatch"
        anchoMaximo={280}
        tonoRespaldo="texto"
      />,
    );

    const imagen = screen.getByRole("img", { name: "SkillMatch" });
    expect(imagen).toHaveAttribute("width", "2033");
    expect(imagen).toHaveAttribute("height", "612");
    expect(imagen).toHaveAttribute("loading", "lazy");
    expect(imagen.style.maxWidth).toBe("280px");
  });

  it("muestra SkillMatch con el estilo del tema cuando falla la imagen", () => {
    const { container } = renderLogo(
      <LogoMarca src="/img/logo/logo-icono-blanco.png" alt="" />,
    );
    const imagen = container.querySelector("img")!;

    fireEvent.error(imagen);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    const respaldo = screen.getByText("SkillMatch");
    expect(getComputedStyle(respaldo).color).toBe(
      rgb(tema.palette.primary.contrastText),
    );
  });
});
