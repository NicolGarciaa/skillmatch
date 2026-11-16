"""Blueprint JSON versionado de SkillMatch."""
from flask import Blueprint

bp = Blueprint("api", __name__)

from backend.api import auth, perfil, matching, acuerdos, calificaciones, certificaciones  # noqa: E402,F401
