"""Consultas de usuarios y cuentas."""


def crear(conn, nombre, correo, password_hash, rol="usuario"):
    cur = conn.execute(
        "INSERT INTO usuarios (nombre, correo, password, rol) VALUES (?, ?, ?, ?)",
        (nombre, correo, password_hash, rol),
    )
    return cur.lastrowid


def por_correo(conn, correo):
    return conn.execute("SELECT * FROM usuarios WHERE correo = ?", (correo,)).fetchone()


def por_id(conn, usuario_id):
    return conn.execute("SELECT * FROM usuarios WHERE id = ?", (usuario_id,)).fetchone()


def actualizar_nombre(conn, usuario_id, nombre):
    cur = conn.execute(
        "UPDATE usuarios SET nombre = ? WHERE id = ?", (nombre, usuario_id)
    )
    return cur.rowcount


def marcar_certificador(conn, correo):
    cur = conn.execute(
        "UPDATE usuarios SET rol = 'certificador' WHERE correo = ?", (correo.strip().lower(),)
    )
    return cur.rowcount > 0


def listar(conn):
    return conn.execute("SELECT * FROM usuarios ORDER BY id").fetchall()


def es_certificador(usuario):
    return bool(usuario) and usuario["rol"] == "certificador"


__all__ = [
    "crear", "por_correo", "por_id", "actualizar_nombre", "marcar_certificador",
    "listar", "es_certificador",
]
