import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useRecurso } from "./useRecurso";

function diferido<T>() {
  let resolver!: (valor: T) => void;
  const promesa = new Promise<T>((resolverPromesa) => {
    resolver = resolverPromesa;
  });
  return { promesa, resolver };
}

function resolverCon<T>({ promesa, resolver }: ReturnType<typeof diferido<T>>, valor: T) {
  return act(async () => {
    resolver(valor);
    await promesa;
  });
}

describe("useRecurso", () => {
  it("cancela la petición anterior cuando cambian las dependencias", async () => {
    const senales: AbortSignal[] = [];
    const primera = diferido<string>();
    const segunda = diferido<string>();
    const cargar = vi.fn((senal: AbortSignal) => {
      senales.push(senal);
      return senales.length === 1 ? primera.promesa : segunda.promesa;
    });

    const { rerender, result } = renderHook(
      ({ id }: { id: number }) => useRecurso(cargar, [id]),
      { initialProps: { id: 1 } },
    );

    await waitFor(() => expect(senales).toHaveLength(1));
    rerender({ id: 2 });
    await waitFor(() => expect(senales).toHaveLength(2));

    expect(senales[0].aborted).toBe(true);
    expect(senales[1].aborted).toBe(false);

    await resolverCon(segunda, "recurso nuevo");

    expect(result.current.datos).toBe("recurso nuevo");
    expect(result.current.error).toBeNull();
  });

  it("cancela la petición en curso al desmontar", async () => {
    const senales: AbortSignal[] = [];
    const cargar = vi.fn((senal: AbortSignal) => {
      senales.push(senal);
      return new Promise<string>(() => {});
    });

    const { unmount } = renderHook(() => useRecurso(cargar));
    await waitFor(() => expect(senales).toHaveLength(1));

    unmount();

    expect(senales[0].aborted).toBe(true);
  });

  it("ignora las respuestas que llegan después de cancelar", async () => {
    const senales: AbortSignal[] = [];
    const primera = diferido<string>();
    const segunda = diferido<string>();
    const cargar = vi.fn((senal: AbortSignal) => {
      senales.push(senal);
      return senales.length === 1 ? primera.promesa : segunda.promesa;
    });

    const { rerender, result } = renderHook(
      ({ id }: { id: number }) => useRecurso(cargar, [id]),
      { initialProps: { id: 1 } },
    );

    await waitFor(() => expect(senales).toHaveLength(1));
    rerender({ id: 2 });
    await waitFor(() => expect(senales).toHaveLength(2));

    await resolverCon(primera, "respuesta tardía");

    expect(result.current.datos).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.actualizando).toBe(true);

    await resolverCon(segunda, "respuesta vigente");

    expect(result.current.datos).toBe("respuesta vigente");
  });

  it("conserva los datos durante la recarga y distingue la carga inicial", async () => {
    const primera = diferido<string>();
    const segunda = diferido<string>();
    const cargar = vi.fn(() => (cargar.mock.calls.length === 1 ? primera.promesa : segunda.promesa));

    const { rerender, result } = renderHook(
      ({ id }: { id: number }) => useRecurso(cargar, [id]),
      { initialProps: { id: 1 } },
    );

    expect(result.current.cargandoInicial).toBe(true);
    expect(result.current.actualizando).toBe(true);
    expect(result.current.datos).toBeNull();

    await resolverCon(primera, "datos iniciales");

    expect(result.current.cargandoInicial).toBe(false);
    expect(result.current.actualizando).toBe(false);
    expect(result.current.datos).toBe("datos iniciales");

    rerender({ id: 2 });

    expect(result.current.cargandoInicial).toBe(false);
    expect(result.current.actualizando).toBe(true);
    expect(result.current.datos).toBe("datos iniciales");

    await resolverCon(segunda, "datos actualizados");

    expect(result.current.datos).toBe("datos actualizados");
    expect(result.current.actualizando).toBe(false);
  });

  it("no muestra error visible cuando la petición se cancela", async () => {
    const senales: AbortSignal[] = [];
    const cargar = vi.fn(
      (senal: AbortSignal) =>
        new Promise<string>((_, rechazar) => {
          senales.push(senal);
          senal.addEventListener("abort", () =>
            rechazar(new DOMException("Operación cancelada", "AbortError")),
          );
        }),
    );

    const { rerender, result } = renderHook(
      ({ id }: { id: number }) => useRecurso(cargar, [id]),
      { initialProps: { id: 1 } },
    );

    await waitFor(() => expect(senales).toHaveLength(1));
    rerender({ id: 2 });
    await waitFor(() => expect(senales).toHaveLength(2));

    await act(async () => {});

    expect(senales[0].aborted).toBe(true);
    expect(result.current.error).toBeNull();
    expect(result.current.actualizando).toBe(true);
  });
});
