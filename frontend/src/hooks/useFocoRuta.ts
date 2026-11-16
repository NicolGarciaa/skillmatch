import { useEffect, useRef, type RefObject } from "react";

/**
 * Lleva el foco al contenido principal cuando cambia la ruta, sin moverlo en
 * el montaje inicial para no interrumpir la lectura de la página de entrada.
 */
export function useFocoRuta(
  pathname: string,
  destino: RefObject<HTMLElement | null>,
) {
  const rutaAnterior = useRef(pathname);

  useEffect(() => {
    if (rutaAnterior.current === pathname) return;
    rutaAnterior.current = pathname;
    destino.current?.focus();
  }, [pathname, destino]);
}
