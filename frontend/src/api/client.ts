const METODOS_MUTANTES = new Set(["POST", "PUT", "PATCH", "DELETE"]);

let tokenCsrf: string | null = null;

export function establecerTokenCsrf(token: string | null) {
  tokenCsrf = token;
}

export function tokenCsrfActual() {
  return tokenCsrf;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(
    message: string,
    status: number,
    code = "error",
    fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

interface Opciones {
  method?: string;
  body?: unknown;
  senal?: AbortSignal;
}

async function solicitar<T>(ruta: string, opciones: Opciones = {}): Promise<T> {
  const method = opciones.method ?? "GET";
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opciones.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (METODOS_MUTANTES.has(method) && tokenCsrf) {
    headers["X-CSRF-Token"] = tokenCsrf;
  }

  const respuesta = await fetch(`/api/v1${ruta}`, {
    method,
    headers,
    credentials: "same-origin",
    body: opciones.body === undefined ? undefined : JSON.stringify(opciones.body),
    signal: opciones.senal,
  });

  const texto = await respuesta.text();
  let datos: unknown = null;
  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch {
      datos = null;
    }
  }

  if (!respuesta.ok) {
    const error = (datos as { error?: { message?: string; code?: string; fields?: Record<string, string> } } | null)?.error;
    if (respuesta.status === 401 && !ruta.startsWith("/auth/")) {
      window.dispatchEvent(new CustomEvent("skillmatch:unauthorized"));
    }
    throw new ApiError(
      error?.message ?? "No se pudo completar la operación.",
      respuesta.status,
      error?.code ?? "error",
      error?.fields ?? {},
    );
  }

  return datos as T;
}

export const api = {
  get: <T>(ruta: string, senal?: AbortSignal) => solicitar<T>(ruta, { senal }),
  post: <T>(ruta: string, body?: unknown, senal?: AbortSignal) =>
    solicitar<T>(ruta, { method: "POST", body: body ?? {}, senal }),
  patch: <T>(ruta: string, body?: unknown, senal?: AbortSignal) =>
    solicitar<T>(ruta, { method: "PATCH", body: body ?? {}, senal }),
  delete: <T>(ruta: string, senal?: AbortSignal) =>
    solicitar<T>(ruta, { method: "DELETE", senal }),
};
