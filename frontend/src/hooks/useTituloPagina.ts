import { useEffect } from "react";

/**
 * Escribe el título de la página en el documento con el sufijo de la marca.
 * Se ejecuta al cambiar de ruta, aunque la página aún se esté cargando.
 */
export function useTituloPagina(titulo: string) {
  useEffect(() => {
    document.title = `${titulo} · SkillMatch`;
  }, [titulo]);
}
