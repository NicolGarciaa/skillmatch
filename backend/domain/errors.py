"""Errores de dominio independientes del transporte HTTP."""


class DomainError(Exception):
    """Error de negocio con un mensaje apto para la interfaz.

    ``status`` describe el código HTTP que el adaptador HTTP debería usar. Las
    rutas HTML lo traducen a mensajes flash; la API lo serializa como JSON.
    """

    def __init__(self, message, *, status=400, code="validacion", fields=None):
        super().__init__(message)
        self.message = message
        self.status = status
        self.code = code
        self.fields = fields or {}
