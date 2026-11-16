"""Punto de entrada compatible de SkillMatch.

La implementación vive en el paquete ``backend``. Este módulo conserva la
fachada histórica (``app``, ``get_db``, helpers de matching) que usan los
scripts de demostración, la administración y las pruebas. En ejecución local
sirve la API y, si existe ``frontend/dist``, también el cliente React.
"""
import os

from backend import create_app
from backend.config import CATEGORIAS
from backend.db import get_db, init_db
from backend.domain.agreements import calcular_diferencia
from backend.domain.matching import (cercania_valor, palabras_clave, puntuar,
                                     similitud_texto, tokens)
from backend.repositories.calificaciones import reputaciones
from backend.repositories.certificaciones import habilidades_certificadas
from backend.security import token_csrf

app = create_app()

__all__ = [
    "app", "create_app", "get_db", "init_db", "CATEGORIAS",
    "calcular_diferencia", "palabras_clave", "tokens", "similitud_texto",
    "puntuar", "cercania_valor", "reputaciones", "habilidades_certificadas",
    "token_csrf",
]


if __name__ == "__main__":
    init_db()
    app.run(
        debug=app.config["SKILLMATCH_ENV"] == "development",
        host=os.environ.get("SKILLMATCH_HOST", "127.0.0.1"),
        port=int(os.environ.get("SKILLMATCH_PORT", "5000")),
    )
