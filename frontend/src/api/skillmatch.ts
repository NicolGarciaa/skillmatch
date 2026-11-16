import { api } from "./client";
import type {
  Acuerdo,
  AcuerdoResumen,
  Calificacion,
  Certificacion,
  Coincidencias,
  DetalleCalificacion,
  Habilidad,
  OpcionesAcuerdo,
  PanelCertificaciones,
  Perfil,
  ResumenCalificaciones,
  Sesion,
  Usuario,
} from "./types";

export interface RespuestaMensaje {
  message: string;
}

export const obtenerSesion = (senal?: AbortSignal) =>
  api.get<Sesion>("/session", senal);

export const registrarCuenta = (datos: {
  nombre: string;
  correo: string;
  password: string;
}) => api.post<RespuestaMensaje & { user: Usuario }>("/auth/register", datos);

export const iniciarSesion = (datos: { correo: string; password: string }) =>
  api.post<{
    authenticated: boolean;
    user: Usuario;
    csrfToken: string;
    message: string;
  }>("/auth/login", datos);

export const cerrarSesion = () =>
  api.post<{
    authenticated: boolean;
    user: null;
    csrfToken: string;
    message: string;
  }>("/auth/logout");

export const obtenerPerfil = (senal?: AbortSignal) =>
  api.get<Perfil>("/me", senal);

export const actualizarPerfil = (nombre: string) =>
  api.patch<{ message: string; user: Usuario }>("/me", { nombre });

export const agregarHabilidad = (datos: {
  tipo: "ofrezco" | "busco";
  categoria: string;
  nombre: string;
  valor: number;
}) => api.post<{ message: string; skill: Habilidad }>("/me/skills", datos);

export const eliminarHabilidad = (habilidadId: number) =>
  api.delete<RespuestaMensaje>(`/me/skills/${habilidadId}`);

export const obtenerCoincidencias = (
  filtros: {
    categoria?: string;
    soloMutuo?: boolean;
    soloCertificadas?: boolean;
  },
  senal?: AbortSignal,
) => {
  const params = new URLSearchParams();
  if (filtros.categoria) params.set("categoria", filtros.categoria);
  if (filtros.soloMutuo) params.set("solo_mutuo", "1");
  if (filtros.soloCertificadas) params.set("solo_certificadas", "1");
  const consulta = params.toString();
  return api.get<Coincidencias>(
    `/matches${consulta ? `?${consulta}` : ""}`,
    senal,
  );
};

export const obtenerOpcionesAcuerdo = (
  habilidadId: number,
  miHabilidadId?: number,
  senal?: AbortSignal,
) => {
  const params = new URLSearchParams({ habilidad_id: String(habilidadId) });
  if (miHabilidadId) params.set("mi_habilidad_id", String(miHabilidadId));
  return api.get<OpcionesAcuerdo>(
    `/agreements/new?${params.toString()}`,
    senal,
  );
};

export const proponerAcuerdo = (datos: {
  habilidadId: number;
  miHabilidadId: number;
}) =>
  api.post<{ message: string; agreement: Acuerdo }>("/agreements", datos);

export const obtenerAcuerdos = (senal?: AbortSignal) =>
  api.get<{ agreements: AcuerdoResumen[] }>("/agreements", senal);

export const responderAcuerdo = (
  acuerdoId: number,
  accion: "aceptado" | "rechazado",
) =>
  api.post<{ message: string; agreement: Acuerdo }>(
    `/agreements/${acuerdoId}/respond`,
    { accion },
  );

export const obtenerCalificaciones = (senal?: AbortSignal) =>
  api.get<ResumenCalificaciones>("/ratings", senal);

export const obtenerDetalleCalificacion = (
  acuerdoId: number,
  senal?: AbortSignal,
) => api.get<DetalleCalificacion>(`/agreements/${acuerdoId}/rating`, senal);

export const calificarAcuerdo = (
  acuerdoId: number,
  datos: { puntuacion: number; comentario: string },
) =>
  api.post<RespuestaMensaje>(`/agreements/${acuerdoId}/rating`, datos);

export const obtenerCertificaciones = (senal?: AbortSignal) =>
  api.get<PanelCertificaciones>("/certifications", senal);

export const solicitarCertificacion = (datos: {
  habilidadId: number;
  evidencia: string;
}) =>
  api.post<{ message: string; certification: Certificacion }>(
    "/certifications",
    datos,
  );

export const resolverCertificacion = (
  certId: number,
  datos: { accion: "aprobada" | "rechazada"; observacion: string },
) =>
  api.post<{ message: string; certification: Certificacion }>(
    `/certifications/${certId}/resolve`,
    datos,
  );

export type { Calificacion };
