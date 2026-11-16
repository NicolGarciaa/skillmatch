/**
 * Solo acepta destinos internos para evitar redirecciones abiertas desde el
 * parámetro `next` del inicio de sesión.
 */
export function destinoSeguro(valor: string | null | undefined): string | null {
  if (!valor) return null;
  if (!valor.startsWith("/") || valor.startsWith("//")) return null;
  return valor;
}
