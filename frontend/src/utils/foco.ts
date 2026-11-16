/** Control de formulario al que se puede devolver el foco tras un error. */
export interface CampoEnfocable {
  /** Clave del campo en el mapa de errores del formulario. */
  campo: string;
  /** Devuelve el control enfocable, o `null` si no está en el documento. */
  obtener: () => HTMLElement | null;
}

/** Crea un buscador de elementos por su id, evaluado al enfocar. */
export function elementoPorId(id: string): () => HTMLElement | null {
  return () => document.getElementById(id);
}

/**
 * Lleva el foco al primer control con error según el orden visual del
 * formulario. Devuelve `true` cuando encontró un campo que enfocar.
 *
 * Se llama inmediatamente después de registrar los errores: los controles ya están
 * montados, así que no hace falta esperar al siguiente renderizado.
 */
export function enfocarPrimerError(
  orden: readonly CampoEnfocable[],
  errores: Record<string, string | undefined>,
): boolean {
  const primero = orden.find(({ campo }) => Boolean(errores[campo]));
  const elemento = primero?.obtener() ?? null;
  if (!elemento) return false;
  // Se aplaza el foco para que no lo pise el evento que originó el envío
  // (por ejemplo, el clic que enfoca el botón de enviar).
  window.setTimeout(() => elemento.focus(), 0);
  return true;
}
