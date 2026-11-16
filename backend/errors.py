"""Manejadores de error compartidos."""
from backend.domain.errors import DomainError
from backend.security import es_api, respuesta_error


def registrar_manejadores(app):
    @app.errorhandler(DomainError)
    def manejar_dominio(error):
        if es_api():
            return respuesta_error(
                error.message, error.status, error.code, error.fields or None
            )
        return error.message, error.status

    @app.errorhandler(400)
    def solicitud_invalida(error):
        if es_api():
            return respuesta_error(
                "Solicitud no válida (falta el token de seguridad).", 400, "solicitud"
            )
        return (
            "Solicitud no válida (falta el token de seguridad). "
            "Vuelve atrás y recarga la página.",
            400,
        )

    @app.errorhandler(403)
    def acceso_denegado(error):
        if es_api():
            return respuesta_error(
                "Acceso denegado: esta acción es solo para certificadores.",
                403,
                "sin_permiso",
            )
        return "Acceso denegado: esta acción es solo para certificadores.", 403

    @app.errorhandler(405)
    def metodo_no_permitido(error):
        if es_api():
            return respuesta_error(
                "Método no permitido para esta ruta.", 405, "metodo_no_permitido"
            )
        return "Método no permitido.", 405
