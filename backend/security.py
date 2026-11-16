"""Sesión, CSRF y cabeceras de seguridad compartidas por los adaptadores."""
import secrets

from flask import abort, current_app, jsonify, request, session

METODOS_MUTANTES = {"POST", "PUT", "PATCH", "DELETE"}


def es_api():
    return request.path == "/api" or request.path.startswith("/api/")


def token_csrf():
    if "_csrf" not in session:
        session["_csrf"] = secrets.token_hex(16)
    return session["_csrf"]


def respuesta_error(message, status=400, code="error", fields=None):
    error = {"code": code, "message": message}
    if fields:
        error["fields"] = fields
    return jsonify({"error": error}), status


def verificar_csrf():
    """Rechaza operaciones mutantes sin el token de la sesión vigente."""
    if request.method not in METODOS_MUTANTES or not current_app.config.get("CSRF", True):
        return None

    if es_api():
        enviado = request.headers.get("X-CSRF-Token", "")
    else:
        enviado = request.form.get("_csrf", "")
    esperado = session.get("_csrf", "")

    if not enviado or not esperado or not secrets.compare_digest(enviado, esperado):
        if es_api():
            return respuesta_error(
                "Falta el token CSRF de la sesión o no es válido.",
                400,
                "csrf",
            )
        abort(400)
    return None


def cabeceras_de_seguridad(respuesta):
    respuesta.headers["X-Content-Type-Options"] = "nosniff"
    respuesta.headers["X-Frame-Options"] = "DENY"
    respuesta.headers["Referrer-Policy"] = "same-origin"
    respuesta.headers["Content-Security-Policy"] = (
        "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; "
        "frame-ancestors 'none'; form-action 'self'"
    )
    return respuesta


def init_app(app):
    app.before_request(verificar_csrf)
    app.after_request(cabeceras_de_seguridad)
