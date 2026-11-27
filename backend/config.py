"""Configuración central del backend SkillMatch."""
import os
from pathlib import Path

# La raíz del repositorio, no el directorio del paquete: la base de datos y los
# archivos compartidos deben resolverse siempre contra el proyecto completo.
REPO_ROOT = Path(__file__).resolve().parent.parent
INSTANCE_DIR = REPO_ROOT / "instance"
DEFAULT_DB_PATH = INSTANCE_DIR / "skillmatch.db"
FRONTEND_DIST = REPO_ROOT / "frontend" / "dist"

CATEGORIAS = [
    "Programación",
    "Diseño",
    "Idiomas",
    "Música",
    "Marketing",
    "Matemáticas",
    "Otro",
    "Diseño gráfico",
    "Educación y tutorías",
    "Fotografía y video",
    "Redacción y traducción",
    "Contabilidad y finanzas",
    "Cocina",
    "Deporte y bienestar",
    "Manualidades",
    "Mantenimiento y reparaciones",
]

PALABRAS_VACIAS = {
    "clases", "clase", "curso", "ayuda", "del", "las", "los", "una",
    "uno", "unos", "unas", "para", "con", "por", "que", "mis", "tus",
}

# Grupos de términos relacionados: ayudan a detectar que "Java" y "Python"
# pertenecen a la misma categoría conceptual.
GRUPOS = {
    "programacion": {
        "programacion", "python", "java", "javascript", "web", "codigo", "software",
        "app", "aplicacion", "desarrollo", "backend", "frontend", "datos", "html", "sql",
    },
    "diseno": {
        "diseno", "logo", "branding", "marca", "afiche", "afiches", "grafico",
        "ilustracion", "figma", "canva", "poster", "identidad",
    },
    "marketing": {
        "marketing", "publicidad", "redes", "ventas", "campana", "social", "seo", "anuncios",
    },
    "idiomas": {
        "ingles", "english", "frances", "aleman", "idioma", "idiomas", "conversacion", "toefl",
    },
    "musica": {
        "musica", "guitarra", "piano", "canto", "bateria", "violin", "instrumento",
    },
    "matematicas": {
        "matematicas", "calculo", "algebra", "estadistica", "geometria", "fisica",
    },
}


def _bandera_entorno(nombre, por_defecto=False):
    valor = os.environ.get(nombre)
    if valor is None:
        return por_defecto
    return valor.strip().lower() in {"1", "true", "si", "sí", "yes", "on"}


def construir_config(test_config=None):
    """Construye la configuración de Flask a partir del entorno y del test."""
    entorno = os.environ.get("SKILLMATCH_ENV", "development").strip().lower()
    secreto = os.environ.get("SKILLMATCH_SECRET")
    if not secreto:
        if entorno == "production":
            raise RuntimeError(
                "Configura SKILLMATCH_SECRET antes de iniciar SkillMatch en producción."
            )
        # Compatibilidad con el desarrollo local; nunca debe usarse en producción.
        secreto = "cambia-esta-clave"

    config = {
        "SECRET_KEY": secreto,
        "DB": str(DEFAULT_DB_PATH),
        "SPA_DIST": str(FRONTEND_DIST),
        "CSRF": True,
        "SESSION_COOKIE_HTTPONLY": True,
        "SESSION_COOKIE_SAMESITE": "Lax",
        "SESSION_COOKIE_SECURE": _bandera_entorno("SKILLMATCH_SECURE_COOKIES"),
        "SKILLMATCH_ENV": entorno,
    }
    if test_config:
        config.update(test_config)
    return config
