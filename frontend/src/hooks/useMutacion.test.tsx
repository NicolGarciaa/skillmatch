import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ApiError } from "../api/client";
import { useMutacion } from "./useMutacion";

function diferido<T>() {
  let resolver!: (valor: T) => void;
  let rechazar!: (motivo: unknown) => void;
  const promesa = new Promise<T>((resolverPromesa, rechazarPromesa) => {
    resolver = resolverPromesa;
    rechazar = rechazarPromesa;
  });
  return { promesa, resolver, rechazar };
}

describe("useMutacion", () => {
  it("anuncia el envío y notifica el éxito una sola vez", async () => {
    const operacion = diferido<string>();
    const onExito = vi.fn();
    const ejecutar = vi.fn(() => operacion.promesa);

    const { result } = renderHook(() =>
      useMutacion(ejecutar, { onExito }),
    );

    let pendiente!: Promise<string | null>;
    act(() => {
      pendiente = result.current.mutar();
    });

    expect(result.current.enviando).toBe(true);
    expect(result.current.mensajeError).toBeNull();

    await act(async () => {
      operacion.resolver("guardado");
      await pendiente;
    });

    expect(ejecutar).toHaveBeenCalledTimes(1);
    expect(onExito).toHaveBeenCalledTimes(1);
    expect(result.current.enviando).toBe(false);
    expect(result.current.mensajeError).toBeNull();
  });

  it("expone el mensaje general y los errores por campo", async () => {
    const onError = vi.fn();
    const fallo = new ApiError(
      "Revisa los datos de la habilidad.",
      400,
      "validacion",
      { nombre: "Usa máximo 80 caracteres." },
    );
    const ejecutar = vi.fn(() => Promise.reject(fallo));

    const { result } = renderHook(() =>
      useMutacion(ejecutar, { onError }),
    );

    let resultado: unknown;
    await act(async () => {
      resultado = await result.current.mutar();
    });

    expect(resultado).toBeNull();
    expect(onError).toHaveBeenCalledWith(fallo, undefined);
    expect(result.current.mensajeError).toBe("Revisa los datos de la habilidad.");
    expect(result.current.campos).toEqual({
      nombre: "Usa máximo 80 caracteres.",
    });

    act(() => result.current.limpiarError());

    expect(result.current.mensajeError).toBeNull();
    expect(result.current.campos).toEqual({});
  });

  it("reintenta la última operación con las mismas variables", async () => {
    const ejecutar = vi
      .fn<(variables: string) => Promise<string>>()
      .mockRejectedValueOnce(new ApiError("Falló.", 500))
      .mockResolvedValueOnce("ok");

    const { result } = renderHook(() =>
      useMutacion((variables: string) => ejecutar(variables)),
    );

    await act(async () => {
      await result.current.mutar("Python");
    });
    expect(result.current.mensajeError).toBe("Falló.");

    await act(async () => {
      await result.current.reintentar();
    });

    expect(ejecutar.mock.calls).toEqual([["Python"], ["Python"]]);
    expect(result.current.mensajeError).toBeNull();
  });

  it("ignora una segunda mutación mientras la primera está en curso", async () => {
    const operacion = diferido<string>();
    const ejecutar = vi.fn(() => operacion.promesa);

    const { result } = renderHook(() => useMutacion(ejecutar));

    let primera!: Promise<string | null>;
    let segunda!: Promise<string | null>;
    act(() => {
      primera = result.current.mutar();
      segunda = result.current.mutar();
    });

    await expect(segunda).resolves.toBeNull();

    await act(async () => {
      operacion.resolver("ok");
      await primera;
    });

    expect(ejecutar).toHaveBeenCalledTimes(1);
  });
});
