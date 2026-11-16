import { ApiError } from "../api/client";

export function mensajeDeError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "No se pudo completar la operación. Revisa tu conexión e inténtalo de nuevo.";
}

export function camposDeError(error: unknown): Record<string, string> {
  return error instanceof ApiError ? error.fields : {};
}

export function codigoDeError(error: unknown): string | null {
  return error instanceof ApiError ? error.code : null;
}
