import { useCallback, useRef, useState } from "react";

import { camposDeError, mensajeDeError } from "../utils/errores";

interface OpcionesMutacion<TResultado, TVariables> {
  onExito?: (resultado: TResultado, variables: TVariables) => void | Promise<void>;
  onError?: (fallo: unknown, variables: TVariables) => void;
}

export interface Mutacion<TResultado, TVariables> {
  mutar: (variables: TVariables) => Promise<TResultado | null>;
  reintentar: () => Promise<TResultado | null>;
  limpiarError: () => void;
  enviando: boolean;
  campos: Record<string, string>;
  mensajeError: string | null;
}

export interface MutacionSinVariables<TResultado>
  extends Omit<Mutacion<TResultado, void>, "mutar"> {
  mutar: () => Promise<TResultado | null>;
}

/**
 * Envuelve una operación mutante con estado de envío, error general y errores
 * por campo, además de reintento con las últimas variables enviadas.
 *
 * - `mutar` nunca rechaza: resuelve con el resultado o con `null` si falló.
 * - Los valores del formulario no se tocan; el llamador decide cuándo limpiarlos.
 * - `reintentar` reutiliza la última llamada, sin necesidad de recordarla fuera.
 */
export function useMutacion<TResultado>(
  ejecutar: () => Promise<TResultado>,
  opciones?: OpcionesMutacion<TResultado, void>,
): MutacionSinVariables<TResultado>;
export function useMutacion<TResultado, TVariables>(
  ejecutar: (variables: TVariables) => Promise<TResultado>,
  opciones?: OpcionesMutacion<TResultado, TVariables>,
): Mutacion<TResultado, TVariables>;
export function useMutacion<TResultado, TVariables>(
  ejecutar: (variables: TVariables) => Promise<TResultado>,
  opciones: OpcionesMutacion<TResultado, TVariables> = {},
): Mutacion<TResultado, TVariables> {
  const ejecutarRef = useRef(ejecutar);
  ejecutarRef.current = ejecutar;
  const opcionesRef = useRef(opciones);
  opcionesRef.current = opciones;

  const enCurso = useRef(false);
  const ultimaVariable = useRef<TVariables | undefined>(undefined);
  const hayUltima = useRef(false);

  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState<unknown>(null);
  const [campos, setCampos] = useState<Record<string, string>>({});

  const mutar = useCallback(async (variables: TVariables) => {
    if (enCurso.current) return null;

    enCurso.current = true;
    ultimaVariable.current = variables;
    hayUltima.current = true;
    setEnviando(true);
    setFallo(null);
    setCampos({});

    try {
      const resultado = await ejecutarRef.current(variables);
      await opcionesRef.current.onExito?.(resultado, variables);
      return resultado;
    } catch (error) {
      setFallo(error);
      setCampos(camposDeError(error));
      opcionesRef.current.onError?.(error, variables);
      return null;
    } finally {
      enCurso.current = false;
      setEnviando(false);
    }
  }, []);

  const reintentar = useCallback(() => {
    if (!hayUltima.current) return Promise.resolve(null);
    return mutar(ultimaVariable.current as TVariables);
  }, [mutar]);

  const limpiarError = useCallback(() => {
    setFallo(null);
    setCampos({});
  }, []);

  return {
    mutar,
    reintentar,
    limpiarError,
    enviando,
    campos,
    mensajeError: fallo ? mensajeDeError(fallo) : null,
  };
}
