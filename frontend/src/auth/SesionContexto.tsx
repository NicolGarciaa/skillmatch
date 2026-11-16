import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { establecerTokenCsrf } from "../api/client";
import {
  cerrarSesion as cerrarSesionApi,
  iniciarSesion as iniciarSesionApi,
  obtenerSesion,
  registrarCuenta,
} from "../api/skillmatch";
import type { Usuario } from "../api/types";

interface ValorSesion {
  usuario: Usuario | null;
  categorias: string[];
  cargando: boolean;
  mensajeSesion: string | null;
  iniciarSesion: (correo: string, password: string) => Promise<void>;
  registrarse: (nombre: string, correo: string, password: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
  refrescar: () => Promise<void>;
  limpiarMensajeSesion: () => void;
}

export const ContextoSesion = createContext<ValorSesion | null>(null);

const EVENTO_SESION_EXPIRADA = "skillmatch:unauthorized";

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mensajeSesion, setMensajeSesion] = useState<string | null>(null);

  const refrescar = useCallback(async () => {
    const sesion = await obtenerSesion();
    establecerTokenCsrf(sesion.csrfToken);
    setUsuario(sesion.user);
    setCategorias(sesion.categories);
  }, []);

  useEffect(() => {
    let activo = true;
    refrescar()
      .catch(() => {
        if (activo) {
          setMensajeSesion(
            "No se pudo conectar con el servidor. Revisa que el backend esté en ejecución.",
          );
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [refrescar]);

  useEffect(() => {
    const alExpirar = () => {
      setUsuario(null);
      setMensajeSesion(
        "Tu sesión terminó. Inicia sesión de nuevo para continuar.",
      );
    };
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, []);

  const iniciarSesion = useCallback(async (correo: string, password: string) => {
    const respuesta = await iniciarSesionApi({ correo, password });
    establecerTokenCsrf(respuesta.csrfToken);
    setUsuario(respuesta.user);
    setMensajeSesion(null);
  }, []);

  const registrarse = useCallback(
    async (nombre: string, correo: string, password: string) => {
      await registrarCuenta({ nombre, correo, password });
    },
    [],
  );

  const cerrarSesion = useCallback(async () => {
    const respuesta = await cerrarSesionApi();
    establecerTokenCsrf(respuesta.csrfToken);
    setUsuario(null);
    setCategorias([]);
    setMensajeSesion(null);
  }, []);

  const valor = useMemo<ValorSesion>(
    () => ({
      usuario,
      categorias,
      cargando,
      mensajeSesion,
      iniciarSesion,
      registrarse,
      cerrarSesion,
      refrescar,
      limpiarMensajeSesion: () => setMensajeSesion(null),
    }),
    [
      usuario,
      categorias,
      cargando,
      mensajeSesion,
      iniciarSesion,
      registrarse,
      cerrarSesion,
      refrescar,
    ],
  );

  return (
    <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>
  );
}

export function useSesion() {
  const valor = useContext(ContextoSesion);
  if (!valor) {
    throw new Error("useSesion debe usarse dentro de ProveedorSesion");
  }
  return valor;
}
