import { ThemeProvider } from "@mui/material/styles";
import { render } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

import { ProveedorSesion } from "../auth/SesionContexto";
import { tema } from "../theme";

export function Envoltorio({
  children,
  ruta = "/",
}: {
  children: ReactNode;
  ruta?: string;
}) {
  return (
    <ThemeProvider theme={tema}>
      <MemoryRouter initialEntries={[ruta]}>
        <ProveedorSesion>{children}</ProveedorSesion>
      </MemoryRouter>
    </ThemeProvider>
  );
}

export function renderizar(ui: ReactElement, ruta = "/") {
  return render(<Envoltorio ruta={ruta}>{ui}</Envoltorio>);
}
