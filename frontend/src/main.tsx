import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";

const contenedor = document.getElementById("root");
if (!contenedor) {
  throw new Error("No se encontró el contenedor principal de la aplicación.");
}

createRoot(contenedor).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
