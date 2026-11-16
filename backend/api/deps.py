"""Utilidades compartidas por los adaptadores HTTP de la API."""
from contextlib import contextmanager

from flask import request, session

from backend.db import get_db
from backend.domain.errors import DomainError
from backend.repositories import usuarios as repo_usuarios


@contextmanager
def conexion():
    conn = get_db()
    try:
        yield conn
    finally:
        conn.close()


def cuerpo_json():
    datos = request.get_json(silent=True)
    if datos is None:
        return {}
    if not isinstance(datos, dict):
        raise DomainError("El cuerpo de la solicitud debe ser un objeto JSON.")
    return datos


def id_sesion():
    usuario_id = session.get("usuario_id")
    if not usuario_id:
        raise DomainError(
            "Inicia sesión para continuar.", status=401, code="no_autenticado"
        )
    return usuario_id


def usuario_de_sesion(conn):
    usuario = repo_usuarios.por_id(conn, id_sesion())
    if usuario is None:
        session.clear()
        raise DomainError(
            "Tu sesión ya no es válida. Inicia sesión de nuevo.",
            status=401,
            code="no_autenticado",
        )
    return usuario
