export type Rol = "usuario" | "certificador";

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
}

export interface Reputacion {
  promedio: number;
  cantidad: number;
}

export interface Habilidad {
  id: number;
  tipo: "ofrezco" | "busco";
  categoria: string;
  nombre: string;
  valor: number;
  certificada: boolean;
  usuarioId?: number;
  usuarioNombre?: string;
}

export interface Sesion {
  authenticated: boolean;
  user: Usuario | null;
  csrfToken: string;
  categories: string[];
}

export interface Perfil {
  user: Usuario;
  reputacion: Reputacion | null;
  ofrezco: Habilidad[];
  busco: Habilidad[];
}

export interface DetallePuntaje {
  factor: string;
  puntos: number;
}

export interface Coincidencia {
  otroNombre: string;
  habilidad: Habilidad;
  miBusco: Habilidad;
  score: number;
  detalle: DetallePuntaje[];
  palabrasComunes: string[];
  mutuo: boolean;
  mutuoInfo: string[];
  reputacion: Reputacion | null;
}

export interface Coincidencias {
  tieneBusco: boolean;
  filtros: {
    categoria: string;
    soloMutuo: boolean;
    soloCertificadas: boolean;
  };
  matches: Coincidencia[];
}

export interface AcuerdoResumen {
  id: number;
  estado: "propuesto" | "aceptado" | "rechazado";
  soyProponente: boolean;
  otroNombre: string;
  doyNombre: string;
  doyValor: number;
  reciboNombre: string;
  reciboValor: number;
  resultado: string;
  yaCalifique: boolean;
}

export interface Acuerdo {
  id: number;
  estado: "propuesto" | "aceptado" | "rechazado";
  proponenteId: number;
  receptorId: number;
  nombreProp: string;
  valorProp: number;
  nombreRec: string;
  valorRec: number;
  nombreProponente: string | null;
  nombreReceptor: string | null;
}

export interface OpcionesAcuerdo {
  oferta: Habilidad;
  misHabilidades: Habilidad[];
  seleccion: {
    miHabilidad: Habilidad;
    diferencia: number;
    resultado: string;
  } | null;
  reputacion: Reputacion | null;
}

export interface Calificacion {
  id: number;
  acuerdoId: number;
  calificadorId: number;
  calificadoId: number;
  puntuacion: number;
  comentario: string;
  deNombre?: string;
  paraNombre?: string;
}

export interface ResumenCalificaciones {
  reputacion: Reputacion | null;
  pendientes: Array<{
    acuerdoId: number;
    otroNombre: string;
    reciboNombre: string;
  }>;
  recibidas: Calificacion[];
  hechas: Calificacion[];
}

export interface DetalleCalificacion {
  acuerdoId: number;
  otroNombre: string;
  recibo: string;
}

export interface Certificacion {
  id: number;
  habilidadId: number;
  solicitanteId: number;
  certificadorId: number | null;
  nombreHabilidad: string;
  categoria: string;
  evidencia: string;
  estado: "pendiente" | "aprobada" | "rechazada";
  observacion: string;
  solicitanteNombre?: string;
  certificadorNombre?: string;
}

export interface ItemCertificacion {
  habilidad: Habilidad;
  certificacion: Certificacion | null;
}

export interface PanelCertificacionesUsuario {
  role: "usuario";
  items: ItemCertificacion[];
}

export interface PanelCertificacionesCertificador {
  role: "certificador";
  pending: Certificacion[];
  resolved: Certificacion[];
}

export type PanelCertificaciones =
  | PanelCertificacionesUsuario
  | PanelCertificacionesCertificador;
