import { CssBaseline } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { ProveedorSesion } from "./auth/SesionContexto";
import { LimiteErrores } from "./components/ErrorBoundary";
import { Layout } from "./components/Layout";
import { RutaProtegida } from "./components/RutaProtegida";
import { tema } from "./theme";
import { paginaDiferida } from "./utils/cargaDiferida";

const Inicio = paginaDiferida(() => import("./pages/Inicio"), "Inicio");
const Registro = paginaDiferida(() => import("./pages/Registro"), "Registro");
const Login = paginaDiferida(() => import("./pages/Login"), "Login");
const Perfil = paginaDiferida(() => import("./pages/Perfil"), "Perfil");
const Matches = paginaDiferida(() => import("./pages/Matches"), "Matches");
const Acuerdos = paginaDiferida(() => import("./pages/Acuerdos"), "Acuerdos");
const NuevoAcuerdo = paginaDiferida(
  () => import("./pages/NuevoAcuerdo"),
  "NuevoAcuerdo",
);
const Certificacion = paginaDiferida(
  () => import("./pages/Certificacion"),
  "Certificacion",
);
const Calificaciones = paginaDiferida(
  () => import("./pages/Calificaciones"),
  "Calificaciones",
);
const Calificar = paginaDiferida(() => import("./pages/Calificar"), "Calificar");
const NoEncontrada = paginaDiferida(
  () => import("./pages/NoEncontrada"),
  "NoEncontrada",
);

export default function App() {
  return (
    <ThemeProvider theme={tema}>
      <CssBaseline />
      <BrowserRouter>
        <LimiteErrores global>
          <ProveedorSesion>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Inicio />} />
                <Route path="registro" element={<Registro />} />
                <Route path="login" element={<Login />} />

                <Route element={<RutaProtegida />}>
                  <Route path="perfil" element={<Perfil />} />
                  <Route path="matches" element={<Matches />} />
                  <Route path="acuerdos" element={<Acuerdos />} />
                  <Route
                    path="acuerdo/:habilidadId"
                    element={<NuevoAcuerdo />}
                  />
                  <Route path="certificacion" element={<Certificacion />} />
                  <Route
                    path="calificaciones"
                    element={<Calificaciones />}
                  />
                  <Route
                    path="calificar/:acuerdoId"
                    element={<Calificar />}
                  />
                </Route>

                <Route path="*" element={<NoEncontrada />} />
              </Route>
            </Routes>
          </ProveedorSesion>
        </LimiteErrores>
      </BrowserRouter>
    </ThemeProvider>
  );
}
