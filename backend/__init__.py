"""Fábrica de la aplicación Flask de SkillMatch."""
from pathlib import Path

from flask import Flask

from backend.config import construir_config


def create_app(test_config=None):
    app = Flask(__name__, static_folder=None)
    app.config.update(construir_config(test_config))
    Path(app.config["DB"]).parent.mkdir(parents=True, exist_ok=True)

    from backend.db import init_app as init_db
    from backend.errors import registrar_manejadores
    from backend.security import init_app as init_seguridad

    init_db(app)
    init_seguridad(app)
    registrar_manejadores(app)

    from backend.api import bp as api_bp

    app.register_blueprint(api_bp, url_prefix="/api/v1")

    from backend.spa import registrar_spa

    registrar_spa(app)

    return app
