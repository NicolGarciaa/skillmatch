"""Servicios de cuentas, sesión y perfil."""
import re
import sqlite3

from werkzeug.security import check_password_hash, generate_password_hash

from backend.domain.errors import DomainError
from backend.repositories import usuarios as repo_usuarios

CORREO_VALIDO = re.compile(r"[^@\s]+@[^@\s]+\.[^@\s]+")


def registrar(conn, nombre, correo, password):
    nombre = (nombre or "").strip()
    correo = (correo or "").strip().lower()
    password = password or ""

    if not nombre or not correo or len(password) < 6:
        raise DomainError(
            "Completa todos los campos. La contraseña debe tener mínimo 6 caracteres.",
            fields={
                **({"nombre": "Obligatorio."} if not nombre else {}),
                **({"correo": "Obligatorio."} if not correo else {}),
                **({"password": "Mínimo 6 caracteres."} if len(password) < 6 else {}),
            },
        )
    if (len(nombre) > 60 or len(correo) > 120 or len(password) > 128
            or not CORREO_VALIDO.fullmatch(correo)):
        raise DomainError(
            "Revisa el nombre y el correo (el correo debe tener un formato válido).",
            fields={"correo": "Formato de correo no válido."},
        )

    try:
        with conn:
            usuario_id = repo_usuarios.crear(
                conn, nombre, correo, generate_password_hash(password)
            )
    except sqlite3.IntegrityError:
        raise DomainError(
            "Ese correo ya está registrado.",
            status=409,
            code="conflicto",
            fields={"correo": "Ese correo ya está registrado."},
        ) from None
    return repo_usuarios.por_id(conn, usuario_id)


def autenticar(conn, correo, password):
    correo = (correo or "").strip().lower()
    usuario = repo_usuarios.por_correo(conn, correo)
    if usuario and check_password_hash(usuario["password"], password or ""):
        return usuario
    raise DomainError(
        "Correo o contraseña incorrectos.",
        status=401,
        code="credenciales",
        fields={"credenciales": "Correo o contraseña incorrectos."},
    )


def actualizar_perfil(conn, usuario_id, nombre):
    nombre = (nombre or "").strip()
    if not nombre or len(nombre) > 60:
        raise DomainError(
            "Revisa el nombre (obligatorio, máximo 60 caracteres).",
            fields={"nombre": "Obligatorio, máximo 60 caracteres."},
        )
    with conn:
        repo_usuarios.actualizar_nombre(conn, usuario_id, nombre)
    return repo_usuarios.por_id(conn, usuario_id)


def perfil_completo(conn, usuario_id):
    from backend.repositories import calificaciones as repo_calificaciones
    from backend.repositories import certificaciones as repo_certificaciones
    from backend.repositories import habilidades as repo_habilidades

    usuario = repo_usuarios.por_id(conn, usuario_id)
    if usuario is None:
        raise DomainError(
            "La cuenta de la sesión ya no existe.", status=401, code="no_autenticado"
        )
    habilidades = repo_habilidades.listar_por_usuario(conn, usuario_id)
    certificadas = repo_certificaciones.habilidades_certificadas(conn)
    reputacion = repo_calificaciones.reputacion_de(conn, usuario_id)
    return {
        "usuario": usuario,
        "habilidades": habilidades,
        "certificadas": certificadas,
        "reputacion": reputacion,
    }
