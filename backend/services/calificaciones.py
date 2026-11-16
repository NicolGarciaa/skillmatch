"""Servicios de calificaciones y reputación."""
import sqlite3

from backend.domain.errors import DomainError
from backend.repositories import acuerdos as repo_acuerdos
from backend.repositories import calificaciones as repo_calificaciones


def resumen(conn, usuario_id):
    return {
        "pendientes": repo_calificaciones.pendientes_de(conn, usuario_id),
        "recibidas": repo_calificaciones.recibidas_de(conn, usuario_id),
        "hechas": repo_calificaciones.hechas_por(conn, usuario_id),
        "reputacion": repo_calificaciones.reputacion_de(conn, usuario_id),
    }


def detalle(conn, usuario_id, acuerdo_id):
    acuerdo = repo_acuerdos.obtener_elegible_para_calificar(conn, acuerdo_id, usuario_id)
    if acuerdo is None:
        raise DomainError(
            "Ese intercambio no está disponible para calificar.",
            status=404,
            code="no_encontrada",
        )
    if repo_calificaciones.ya_califico(conn, acuerdo_id, usuario_id):
        raise DomainError(
            "Ya calificaste este intercambio.", status=409, code="conflicto"
        )
    soy_proponente = acuerdo["proponente_id"] == usuario_id
    return {
        "acuerdo": acuerdo,
        "otro_id": acuerdo["receptor_id"] if soy_proponente else acuerdo["proponente_id"],
        "otro_nombre": (
            acuerdo["nombre_receptor"] if soy_proponente else acuerdo["nombre_proponente"]
        ),
        "recibo": acuerdo["nombre_rec"] if soy_proponente else acuerdo["nombre_prop"],
    }


def calificar(conn, usuario_id, acuerdo_id, puntuacion, comentario=""):
    detalle = detalle_para_calificar(conn, usuario_id, acuerdo_id)
    try:
        valor = int(puntuacion)
    except (TypeError, ValueError):
        valor = 0
    comentario = (comentario or "").strip()
    if not 1 <= valor <= 5 or len(comentario) > 300:
        raise DomainError(
            "Revisa la puntuación (de 1 a 5) y el comentario (máximo 300 caracteres).",
            fields={
                "puntuacion": "Debe estar entre 1 y 5.",
                **({"comentario": "Máximo 300 caracteres."} if len(comentario) > 300 else {}),
            },
        )

    try:
        with conn:
            calificacion_id = repo_calificaciones.crear(
                conn,
                acuerdo_id,
                usuario_id,
                detalle["otro_id"],
                valor,
                comentario,
            )
    except sqlite3.IntegrityError:
        raise DomainError(
            "Ya calificaste este intercambio.", status=409, code="conflicto"
        ) from None
    return calificacion_id


def detalle_para_calificar(conn, usuario_id, acuerdo_id):
    """Alias explícito usado por los adaptadores."""
    return detalle(conn, usuario_id, acuerdo_id)
