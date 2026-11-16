"""Bootstrap de sesión, registro, login y cierre de sesión."""
import secrets

from flask import jsonify, session

from backend.config import CATEGORIAS
from backend.db import get_db
from backend.api import bp, deps, serializers
from backend.repositories import usuarios as repo_usuarios
from backend.security import token_csrf
from backend.services import cuentas as servicio_cuentas


@bp.get("/categories")
def categorias():
    return jsonify({"categories": CATEGORIAS})


@bp.get("/session")
def estado_sesion():
    usuario_id = session.get("usuario_id")
    usuario = None
    if usuario_id:
        conn = get_db()
        try:
            fila = repo_usuarios.por_id(conn, usuario_id)
        finally:
            conn.close()
        if fila is None:
            session.clear()
        else:
            usuario = serializers.usuario(fila)

    return jsonify({
        "authenticated": usuario is not None,
        "user": usuario,
        "csrfToken": token_csrf(),
        "categories": CATEGORIAS,
    })


@bp.post("/auth/register")
def registro():
    datos = deps.cuerpo_json()
    with deps.conexion() as conn:
        usuario = servicio_cuentas.registrar(
            conn, datos.get("nombre"), datos.get("correo"), datos.get("password")
        )
    return jsonify({
        "message": "Registro exitoso. Ahora inicia sesión.",
        "user": serializers.usuario(usuario),
    }), 201


@bp.post("/auth/login")
def login():
    datos = deps.cuerpo_json()
    with deps.conexion() as conn:
        usuario = servicio_cuentas.autenticar(
            conn, datos.get("correo"), datos.get("password")
        )

    session.clear()
    session["usuario_id"] = usuario["id"]
    session["nombre"] = usuario["nombre"]
    session["rol"] = usuario["rol"]
    session["_csrf"] = secrets.token_hex(16)

    return jsonify({
        "authenticated": True,
        "user": serializers.usuario(usuario),
        "csrfToken": session["_csrf"],
        "message": "Sesión iniciada.",
    })


@bp.post("/auth/logout")
def logout():
    session.clear()
    return jsonify({
        "authenticated": False,
        "user": None,
        "csrfToken": token_csrf(),
        "message": "Sesión cerrada.",
    })
