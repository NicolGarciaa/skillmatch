"""Entrega del cliente React compilado desde ``frontend/dist``.

La API responde bajo ``/api/v1`` y conserva sus propios 404/405 JSON. Las rutas
humanas que no son archivos del build reciben ``index.html`` para que React
Router atienda la recarga directa.
"""
from pathlib import Path

from flask import current_app, request, send_from_directory

from backend.security import es_api, respuesta_error


def _directorio_dist():
    return Path(current_app.config["SPA_DIST"])


def _respuesta_indice():
    indice = _directorio_dist() / "index.html"
    if not indice.is_file():
        return (
            "El cliente web no está compilado. Ejecuta `npm run build` en "
            "frontend/ e inténtalo de nuevo.",
            503,
        )

    respuesta = current_app.response_class(
        indice.read_text(encoding="utf-8"), mimetype="text/html"
    )
    respuesta.headers["Cache-Control"] = "no-cache"
    return respuesta


def registrar_spa(app):
    """Registra la entrega del build y el fallback de rutas humanas."""

    @app.route("/")
    def inicio():
        return _respuesta_indice()

    @app.route("/assets/<path:ruta>")
    def assets(ruta):
        respuesta = send_from_directory(
            _directorio_dist(), f"assets/{ruta}", conditional=True
        )
        respuesta.headers["Cache-Control"] = "public, max-age=31536000, immutable"
        return respuesta

    @app.errorhandler(404)
    def no_encontrada(error):
        if es_api():
            return respuesta_error(
                "La ruta solicitada no existe.", 404, "no_encontrada"
            )
        if (
            request.method not in {"GET", "HEAD"}
            or request.path.startswith("/assets/")
            or Path(request.path).suffix
        ):
            return "La página solicitada no existe.", 404
        return _respuesta_indice()
