"""Servicios de solicitud y resolución de certificaciones."""
from backend.domain.errors import DomainError
from backend.repositories import certificaciones as repo_certificaciones
from backend.repositories import habilidades as repo_habilidades
from backend.repositories import usuarios as repo_usuarios

MENSAJE_SIN_PERMISO = "Acceso denegado: esta acción es solo para certificadores."


def panel(conn, usuario_id, rol):
    if rol == "certificador":
        return {
            "es_certificador": True,
            "pendientes": repo_certificaciones.pendientes_para(conn, usuario_id),
            "resueltas": repo_certificaciones.resueltas_por(conn, usuario_id),
        }
    habilidades = repo_habilidades.listar_por_usuario(conn, usuario_id, "ofrezco")
    items = [
        {
            "hab": h,
            "cert": repo_certificaciones.ultima_por_habilidad(conn, h["id"]),
        }
        for h in habilidades
    ]
    return {"es_certificador": False, "items": items}


def solicitar(conn, usuario_id, habilidad_id, evidencia):
    habilidad = repo_habilidades.obtener(conn, habilidad_id)
    if (habilidad is None or habilidad["usuario_id"] != usuario_id
            or habilidad["tipo"] != "ofrezco"):
        raise DomainError(
            "Esa habilidad no está disponible para certificar.",
            status=404,
            code="no_encontrada",
        )

    evidencia = (evidencia or "").strip()
    if not 10 <= len(evidencia) <= 500:
        raise DomainError(
            "Describe tu evidencia en 10 a 500 caracteres (estudios, proyectos, enlaces).",
            fields={"evidencia": "Entre 10 y 500 caracteres."},
        )

    if repo_certificaciones.activa_por_habilidad(conn, habilidad_id):
        raise DomainError(
            "Esa habilidad ya está certificada o en revisión.",
            status=409,
            code="conflicto",
        )

    with conn:
        cert_id = repo_certificaciones.crear(
            conn, habilidad_id, usuario_id, habilidad["nombre"],
            habilidad["categoria"], evidencia,
        )
    return repo_certificaciones.obtener(conn, cert_id)


def resolver(conn, usuario_id, rol, cert_id, accion, observacion):
    if rol != "certificador":
        raise DomainError(MENSAJE_SIN_PERMISO, status=403, code="sin_permiso")

    observacion = (observacion or "").strip()
    if accion not in ("aprobada", "rechazada") or len(observacion) > 300:
        raise DomainError("Acción u observación no válida (máximo 300 caracteres).")
    if accion == "rechazada" and len(observacion) < 5:
        raise DomainError("Explica brevemente por qué se rechaza (mínimo 5 caracteres).")

    solicitud = repo_certificaciones.obtener(conn, cert_id)
    if solicitud is None:
        raise DomainError(
            "No se pudo resolver esa solicitud.", status=404, code="no_encontrada"
        )
    if solicitud["solicitante_id"] == usuario_id:
        raise DomainError(
            "No se pudo resolver esa solicitud.", status=403, code="sin_permiso"
        )
    if solicitud["estado"] != "pendiente":
        raise DomainError(
            "No se pudo resolver esa solicitud.", status=409, code="conflicto"
        )

    with conn:
        repo_certificaciones.resolver(conn, cert_id, usuario_id, accion, observacion)
    return repo_certificaciones.obtener(conn, cert_id)


def rol_de(usuario):
    return usuario["rol"] if usuario is not None else None


def certificador(usuario):
    return repo_usuarios.es_certificador(usuario)
