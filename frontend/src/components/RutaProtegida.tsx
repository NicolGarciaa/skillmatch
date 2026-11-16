import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useSesion } from "../auth/SesionContexto";
import { Cargando } from "./Cargando";

export function RutaProtegida() {
  const { usuario, cargando } = useSesion();
  const ubicacion = useLocation();

  if (cargando) return <Cargando mensaje="Comprobando tu sesión…" />;
  if (!usuario) {
    const destino = `${ubicacion.pathname}${ubicacion.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(destino)}`} replace />;
  }
  return <Outlet />;
}
