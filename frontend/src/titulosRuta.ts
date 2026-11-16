import { matchPath } from "react-router-dom";

/**
 * Títulos de documento por ruta. Se declaran junto a las rutas para que el
 * título no dependa de que la página diferida ya se haya cargado.
 */
export const TITULOS_RUTA = [
  { ruta: "/", titulo: "Inicio" },
  { ruta: "/registro", titulo: "Crear cuenta" },
  { ruta: "/login", titulo: "Iniciar sesión" },
  { ruta: "/perfil", titulo: "Mi perfil" },
  { ruta: "/matches", titulo: "Coincidencias" },
  { ruta: "/acuerdos", titulo: "Mis acuerdos" },
  { ruta: "/acuerdo/:habilidadId", titulo: "Nueva propuesta" },
  { ruta: "/certificacion", titulo: "Certificación" },
  { ruta: "/calificaciones", titulo: "Calificaciones" },
  { ruta: "/calificar/:acuerdoId", titulo: "Calificar acuerdo" },
] as const;

export function tituloDeRuta(pathname: string): string {
  const coincidencia = TITULOS_RUTA.find(({ ruta }) =>
    matchPath({ path: ruta, end: true }, pathname),
  );
  return coincidencia?.titulo ?? "Página no encontrada";
}
