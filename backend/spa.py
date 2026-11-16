"""Entrega del cliente React compilado desde ``frontend/dist``.

La API responde bajo ``/api/v1`` y conserva sus propios 404/405 JSON. Las rutas
humanas que no son archivos del build reciben ``index.html`` para que React
Router atienda la recarga directa.
"""
import mimetypes
from pathlib import Path

from flask import current_app, request, send_from_directory

from backend.security import es_api, respuesta_error

# Garantiza el tipo correcto aunque el registro del sistema no lo conozca.
mimetypes.add_type("image/webp", ".webp")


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


def _archivo_dist_existente(ruta_solicitada):
    """Devuelve la ruta relativa dentro de dist si apunta a un archivo real."""
    if not ruta_solicitada or ruta_solicitada.startswith("/"):
        relativa = (ruta_solicitada or "").lstrip("/")
    else:
        relativa = ruta_solicitada
    if not relativa:
        return None
    base = _directorio_dist().resolve()
    candidato = (base / relativa).resolve()
    try:
        candidato.relative_to(base)
    except ValueError:
        return None
    if candidato.is_file():
        return candidato.relative_to(base).as_posix()
    return None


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

        if request.method not in {"GET", "HEAD"}:
            return "La página solicitada no existe.", 404

        archivo = _archivo_dist_existente(request.path)
        if archivo:
            # Archivos existentes del build (p. ej. img/, favicon) se sirven tal cual.
            # Los de assets/ conservan caché inmutable si llegan por aquí.
            respuesta = send_from_directory(
                _directorio_dist(), archivo, conditional=True
            )
            if archivo.startswith("assets/"):
                respuesta.headers["Cache-Control"] = (
                    "public, max-age=31536000, immutable"
                )
            return respuesta

        if request.path.startswith("/assets/") or Path(request.path).suffix:
            return "La página solicitada no existe.", 404

        return _respuesta_indice()
