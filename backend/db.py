"""Acceso a la base SQLite compartida de SkillMatch."""
import os
import sqlite3

from flask import current_app, has_app_context

from backend.config import DEFAULT_DB_PATH

_app_por_defecto = None


def registrar_app(app):
    """Recuerda la primera app creada para scripts que consultan sin contexto.

    No se reemplaza en fábricas posteriores: la fachada ``app.py`` es el punto
    de compatibilidad y debe conservar su configuración, mientras que cada app
    adicional (por ejemplo en pruebas) usa su propio contexto.
    """
    global _app_por_defecto
    if _app_por_defecto is None:
        _app_por_defecto = app


def ruta_base_datos():
    """Ruta efectiva de SQLite.

    Usa la configuración de Flask cuando hay contexto de aplicación. Fuera de
    él (scripts de administración incompatibles con la fábrica) recurre a la
    configuración de la última app creada y, en su defecto, a la base del
    repositorio, nunca a una base relativa al paquete ``backend``.
    """
    if has_app_context():
        return current_app.config["DB"]
    if _app_por_defecto is not None:
        return _app_por_defecto.config["DB"]
    return str(DEFAULT_DB_PATH)


def get_db():
    ruta = ruta_base_datos()
    os.makedirs(os.path.dirname(os.path.abspath(ruta)), exist_ok=True)
    conn = sqlite3.connect(ruta)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Crea el esquema actual sin borrar ni recrear datos existentes."""
    conn = get_db()
    try:
        with conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS usuarios (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    nombre TEXT NOT NULL,
                    correo TEXT NOT NULL UNIQUE,
                    password TEXT NOT NULL,
                    rol TEXT NOT NULL DEFAULT 'usuario'
                )
            """)
            conn.execute("""
                CREATE TABLE IF NOT EXISTS habilidades (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    usuario_id INTEGER NOT NULL,
                    tipo TEXT NOT NULL CHECK (tipo IN ('ofrezco', 'busco')),
                    categoria TEXT NOT NULL,
                    nombre TEXT NOT NULL,
                    valor INTEGER NOT NULL DEFAULT 0,
                    FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
                )
            """)
            conn.execute("""
                CREATE TABLE IF NOT EXISTS acuerdos (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    proponente_id INTEGER NOT NULL,
                    receptor_id INTEGER NOT NULL,
                    nombre_prop TEXT NOT NULL,
                    valor_prop INTEGER NOT NULL,
                    nombre_rec TEXT NOT NULL,
                    valor_rec INTEGER NOT NULL,
                    estado TEXT NOT NULL DEFAULT 'propuesto'
                        CHECK (estado IN ('propuesto', 'aceptado', 'rechazado')),
                    FOREIGN KEY (proponente_id) REFERENCES usuarios (id),
                    FOREIGN KEY (receptor_id) REFERENCES usuarios (id)
                )
            """)
            conn.execute("""
                CREATE TABLE IF NOT EXISTS calificaciones (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    acuerdo_id INTEGER NOT NULL,
                    calificador_id INTEGER NOT NULL,
                    calificado_id INTEGER NOT NULL,
                    puntuacion INTEGER NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
                    comentario TEXT NOT NULL DEFAULT '',
                    UNIQUE (acuerdo_id, calificador_id),
                    FOREIGN KEY (acuerdo_id) REFERENCES acuerdos (id),
                    FOREIGN KEY (calificador_id) REFERENCES usuarios (id),
                    FOREIGN KEY (calificado_id) REFERENCES usuarios (id)
                )
            """)
            conn.execute("""
                CREATE TABLE IF NOT EXISTS certificaciones (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    habilidad_id INTEGER NOT NULL,
                    solicitante_id INTEGER NOT NULL,
                    certificador_id INTEGER,
                    nombre_habilidad TEXT NOT NULL,
                    categoria TEXT NOT NULL,
                    evidencia TEXT NOT NULL,
                    estado TEXT NOT NULL DEFAULT 'pendiente'
                        CHECK (estado IN ('pendiente', 'aprobada', 'rechazada')),
                    observacion TEXT NOT NULL DEFAULT '',
                    FOREIGN KEY (habilidad_id) REFERENCES habilidades (id),
                    FOREIGN KEY (solicitante_id) REFERENCES usuarios (id),
                    FOREIGN KEY (certificador_id) REFERENCES usuarios (id)
                )
            """)
            # Bases creadas en semanas anteriores no tienen la columna "rol".
            columnas = [f["name"] for f in conn.execute("PRAGMA table_info(usuarios)")]
            if "rol" not in columnas:
                conn.execute("ALTER TABLE usuarios ADD COLUMN rol TEXT NOT NULL DEFAULT 'usuario'")
    finally:
        conn.close()


def init_app(app):
    """Registra la configuración de la base en la aplicación Flask."""
    registrar_app(app)
    app.logger.debug("SQLite de SkillMatch: %s", app.config["DB"])
