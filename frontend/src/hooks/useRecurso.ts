import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

import { mensajeDeError } from "../utils/errores";

/**
 * Carga un recurso de la API y expone carga, error y una acción de reintento.
 *
 * - Cancela la petición anterior cuando cambian las dependencias o se desmonta.
 * - Conserva los datos vigentes mientras se actualiza el recurso.
 * - Distingue la carga inicial (`cargandoInicial`) de una actualización
 *   (`actualizando`); `cargando` se mantiene como alias de `actualizando` para
 *   las vistas que todavía sustituyen su contenido completo.
 */
export function useRecurso<T>(
  cargar: (senal: AbortSignal) => Promise<T>,
  dependencias: readonly unknown[] = [],
) {
  const cargarRef = useRef(cargar);
  cargarRef.current = cargar;

  const datosRef = useRef<T | null>(null);
  const [datos, setDatosEstado] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actualizando, setActualizando] = useState(true);
  const [version, setVersion] = useState(0);

  const setDatos = useCallback<Dispatch<SetStateAction<T | null>>>((valor) => {
    setDatosEstado((anterior) => {
      const siguiente =
        typeof valor === "function"
          ? (valor as (previo: T | null) => T | null)(anterior)
          : valor;
      datosRef.current = siguiente;
      return siguiente;
    });
  }, []);

  useEffect(() => {
    let activo = true;
    const controlador = new AbortController();

    setActualizando(true);
    setError(null);

    cargarRef
      .current(controlador.signal)
      .then((resultado) => {
        if (!activo || controlador.signal.aborted) return;
        datosRef.current = resultado;
        setDatosEstado(resultado);
      })
      .catch((fallo: unknown) => {
        if (!activo || controlador.signal.aborted) return;
        setError(mensajeDeError(fallo));
      })
      .finally(() => {
        if (activo) setActualizando(false);
      });

    return () => {
      activo = false;
      controlador.abort();
    };
  }, [...dependencias, version]);

  const recargar = useCallback(() => setVersion((actual) => actual + 1), []);

  return {
    datos,
    cargando: actualizando,
    cargandoInicial: actualizando && datosRef.current === null,
    actualizando,
    error,
    recargar,
    setDatos,
  };
}
