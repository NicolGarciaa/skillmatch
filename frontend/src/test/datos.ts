import type {
  Coincidencia,
  Perfil,
  Sesion,
  Usuario,
} from "../api/types";

export const CATEGORIAS = [
  "Programación",
  "Diseño",
  "Idiomas",
  "Música",
  "Marketing",
  "Matemáticas",
  "Otro",
  "Diseño gráfico",
  "Educación y tutorías",
  "Fotografía y video",
  "Redacción y traducción",
  "Contabilidad y finanzas",
  "Cocina",
  "Deporte y bienestar",
  "Manualidades",
  "Mantenimiento y reparaciones",
];

export const USUARIO_LAURA: Usuario = {
  id: 3,
  nombre: "Laura Gómez",
  correo: "laura@demo.com",
  rol: "usuario",
};

export const USUARIO_CERTIFICADOR: Usuario = {
  id: 7,
  nombre: "Certificador Demo",
  correo: "certificador@demo.com",
  rol: "certificador",
};

export const SESION_ANONIMA: Sesion = {
  authenticated: false,
  user: null,
  csrfToken: "csrf-anonimo",
  categories: CATEGORIAS,
};

export const SESION_LAURA: Sesion = {
  authenticated: true,
  user: USUARIO_LAURA,
  csrfToken: "csrf-laura",
  categories: CATEGORIAS,
};

export const SESION_CERTIFICADOR: Sesion = {
  authenticated: true,
  user: USUARIO_CERTIFICADOR,
  csrfToken: "csrf-certificador",
  categories: CATEGORIAS,
};

export const PERFIL_LAURA: Perfil = {
  user: USUARIO_LAURA,
  reputacion: { promedio: 4.5, cantidad: 2 },
  ofrezco: [
    {
      id: 5,
      tipo: "ofrezco",
      categoria: "Programación",
      nombre: "Clases de Python",
      valor: 50_000,
      certificada: true,
    },
  ],
  busco: [
    {
      id: 6,
      tipo: "busco",
      categoria: "Diseño",
      nombre: "Diseño de logo",
      valor: 30_000,
      certificada: false,
    },
  ],
};

export const PERFIL_LAURA_ACTUALIZADO: Perfil = {
  ...PERFIL_LAURA,
  ofrezco: [
    ...PERFIL_LAURA.ofrezco,
    {
      id: 14,
      tipo: "ofrezco",
      categoria: "Programación",
      nombre: "Clases de Guitarra",
      valor: 25_000,
      certificada: false,
    },
  ],
};

export const COINCIDENCIA_MATEO: Coincidencia = {
  otroNombre: "Mateo Ruiz",
  habilidad: {
    id: 8,
    tipo: "ofrezco",
    categoria: "Diseño",
    nombre: "Logo y branding",
    valor: 40_000,
    certificada: true,
  },
  miBusco: {
    id: 6,
    tipo: "busco",
    categoria: "Diseño",
    nombre: "Diseño de logo",
    valor: 30_000,
    certificada: false,
  },
  score: 86,
  detalle: [
    { factor: "Misma categoría", puntos: 30 },
    { factor: "Similitud de texto", puntos: 18 },
    { factor: "Match mutuo", puntos: 20 },
    { factor: "Habilidad certificada", puntos: 10 },
    { factor: "Reputación", puntos: 4 },
    { factor: "Valor cercano", puntos: 4 },
  ],
  palabrasComunes: ["logo"],
  mutuo: true,
  mutuoInfo: ["Aprender Python"],
  reputacion: { promedio: 4.5, cantidad: 2 },
};
