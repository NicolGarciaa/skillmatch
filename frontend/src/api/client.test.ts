import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ApiError,
  api,
  establecerTokenCsrf,
} from "./client";

function respuesta(cuerpo: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (cuerpo === undefined ? "" : JSON.stringify(cuerpo)),
  } as Response;
}

describe("cliente HTTP", () => {
  let fetchFalso: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchFalso = vi.fn();
    vi.stubGlobal("fetch", fetchFalso);
    establecerTokenCsrf("token-prueba");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    establecerTokenCsrf(null);
  });

  it("envía el token CSRF en operaciones mutantes y no en GET", async () => {
    fetchFalso.mockResolvedValue(respuesta({ ok: true }));

    await api.get("/session");
    const [, opcionesGet] = fetchFalso.mock.calls[0] as [string, RequestInit];
    expect(opcionesGet.headers).not.toHaveProperty("X-CSRF-Token");

    await api.post("/me/skills", { nombre: "Python" });
    const [, opcionesPost] = fetchFalso.mock.calls[1] as [string, RequestInit];
    expect(opcionesPost.headers).toMatchObject({
      "Content-Type": "application/json",
      "X-CSRF-Token": "token-prueba",
    });

    await api.patch("/me", { nombre: "Laura" });
    const [, opcionesPatch] = fetchFalso.mock.calls[2] as [string, RequestInit];
    expect(opcionesPatch.headers).toMatchObject({
      "X-CSRF-Token": "token-prueba",
    });

    await api.delete("/me/skills/5");
    const [, opcionesDelete] = fetchFalso.mock.calls[3] as [string, RequestInit];
    expect(opcionesDelete.headers).toMatchObject({
      "X-CSRF-Token": "token-prueba",
    });
  });

  it("convierte errores JSON en ApiError con código y campos", async () => {
    fetchFalso.mockResolvedValue(
      respuesta(
        {
          error: {
            code: "validacion",
            message: "Revisa los datos de la habilidad.",
            fields: { valor: "Debe estar entre 0 y 100000000." },
          },
        },
        400,
      ),
    );

    const fallo = await api
      .post("/me/skills", { valor: -1 })
      .catch((error: unknown) => error);

    expect(fallo).toBeInstanceOf(ApiError);
    expect(fallo).toMatchObject({
      status: 400,
      code: "validacion",
      fields: { valor: "Debe estar entre 0 y 100000000." },
    });
    expect((fallo as Error).message).toBe("Revisa los datos de la habilidad.");
  });

  it("reenvía la señal de cancelación y deja el aborto fuera de ApiError", async () => {
    const controlador = new AbortController();
    fetchFalso.mockImplementation((_ruta: string, opciones: RequestInit) => {
      return new Promise((_resolver, rechazar) => {
        opciones.signal?.addEventListener("abort", () =>
          rechazar(new DOMException("Operación cancelada.", "AbortError")),
        );
      });
    });

    const peticion = api
      .get("/matches", controlador.signal)
      .catch((error: unknown) => error);
    controlador.abort();
    const fallo = await peticion;

    const [, opciones] = fetchFalso.mock.calls[0] as [string, RequestInit];
    expect(opciones.signal).toBe(controlador.signal);
    expect(fallo).not.toBeInstanceOf(ApiError);
    expect(fallo).toMatchObject({ name: "AbortError" });
  });

  it("emite el evento de sesión expirada ante un 401 fuera de auth", async () => {
    const alExpirar = vi.fn();
    window.addEventListener("skillmatch:unauthorized", alExpirar);
    fetchFalso.mockResolvedValue(
      respuesta(
        {
          error: {
            code: "no_autenticado",
            message: "Inicia sesión para continuar.",
          },
        },
        401,
      ),
    );

    await expect(api.get("/me")).rejects.toBeInstanceOf(ApiError);
    expect(alExpirar).toHaveBeenCalledTimes(1);

    alExpirar.mockClear();
    fetchFalso.mockResolvedValue(
      respuesta(
        { error: { code: "credenciales", message: "Correo o contraseña incorrectos." } },
        401,
      ),
    );
    await expect(
      api.post("/auth/login", { correo: "x@y.com", password: "incorrecta" }),
    ).rejects.toBeInstanceOf(ApiError);
    expect(alExpirar).not.toHaveBeenCalled();

    window.removeEventListener("skillmatch:unauthorized", alExpirar);
  });
});
