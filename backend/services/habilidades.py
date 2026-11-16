"""Servicios de gestión de habilidades propias."""
from backend.config import CATEGORIAS
from backend.domain.errors import DomainError
from backend.repositories import certificaciones as repo_certificaciones
from backend.repositories import habilidades as repo_habilidades


def agregar(conn, usuario_id, datos):
    tipo = (datos.get("tipo") or "").strip()
    categoria = (datos.get("categoria") or "").strip()
    nombre = (datos.get("nombre") or "").strip()
    try:
        valor = int(datos.get("valor") if datos.get("valor") not in (None, "") else 0)
    except (TypeError, ValueError):
        valor = -1

    fields = {}
    if tipo not in ("ofrezco", "busco"):
        fields["tipo"] = "Debe ser ofrezco o busco."
    if categoria not in CATEGORIAS:
        fields["categoria"] = "Categoría no válida."
    if not nombre or len(nombre) > 80:
        fields["nombre"] = "Obligatorio, máximo 80 caracteres."
    if valor < 0 or valor > 100_000_000:
        fields["valor"] = "Debe estar entre 0 y 100000000."
    if fields:
        raise DomainError(
            "Revisa los datos de la habilidad.", fields=fields
        )

    with conn:
        habilidad_id = repo_habilidades.crear(
            conn, usuario_id, tipo, categoria, nombre, valor
        )
    return repo_habilidades.obtener(conn, habilidad_id)


def eliminar(conn, usuario_id, habilidad_id):
    habilidad = repo_habilidades.obtener(conn, habilidad_id)
    if habilidad is None:
        raise DomainError("La habilidad no existe.", status=404, code="no_encontrada")
    if habilidad["usuario_id"] != usuario_id:
        raise DomainError(
            "No puedes eliminar una habilidad de otra cuenta.",
            status=403,
            code="sin_permiso",
        )
    with conn:
        repo_certificaciones.eliminar_pendiente_de_habilidad(
            conn, habilidad_id, usuario_id
        )
        repo_habilidades.eliminar(conn, habilidad_id, usuario_id)
    return habilidad
