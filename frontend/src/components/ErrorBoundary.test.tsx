import { ThemeProvider } from "@mui/material/styles";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { tema } from "../theme";
import { LimiteErrores } from "./ErrorBoundary";

function ConRuta({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={tema}>
      <MemoryRouter>{children}</MemoryRouter>
    </ThemeProvider>
  );
}

describe("LimiteErrores", () => {
  it("recupera una página sin desmontar el layout ni mostrar trazas", async () => {
    let fallar = true;
    function PaginaInestable() {
      if (fallar) throw new Error("detalle interno del componente");
      return <p>Contenido recuperado</p>;
    }

    render(
      <ConRuta>
        <header>Cabecera de SkillMatch</header>
        <LimiteErrores>
          <PaginaInestable />
        </LimiteErrores>
      </ConRuta>,
    );

    expect(screen.getByText("Cabecera de SkillMatch")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "No se pudo mostrar esta sección",
    );
    expect(
      screen.queryByText(/detalle interno del componente/),
    ).not.toBeInTheDocument();

    fallar = false;
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("Contenido recuperado")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("la barrera global captura un fallo del layout y ofrece recargar", () => {
    function LayoutQueFalla(): ReactNode {
      throw new Error("fallo del layout");
    }

    render(
      <ConRuta>
        <LimiteErrores global>
          <LayoutQueFalla />
        </LimiteErrores>
      </ConRuta>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Algo salió mal");
    expect(
      screen.getByRole("button", { name: "Recargar la aplicación" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Volver al inicio" }),
    ).toHaveAttribute("href", "/");
    expect(screen.queryByText(/fallo del layout/)).not.toBeInTheDocument();
  });

  it("se reinicia al navegar a otra ruta", async () => {
    function PaginaQueFalla(): ReactNode {
      throw new Error("fallo puntual");
    }

    render(
      <ConRuta>
        <Link to="/otra">Ir a otra página</Link>
        <Routes>
          <Route
            path="/"
            element={
              <LimiteErrores>
                <PaginaQueFalla />
              </LimiteErrores>
            }
          />
          <Route path="/otra" element={<p>Otra página</p>} />
        </Routes>
      </ConRuta>,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("link", { name: "Ir a otra página" }));

    expect(await screen.findByText("Otra página")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
