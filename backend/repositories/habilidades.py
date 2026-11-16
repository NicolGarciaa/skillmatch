"""Consultas de habilidades."""


def listar_por_usuario(conn, usuario_id, tipo=None):
    if tipo is None:
        return conn.execute(
            "SELECT * FROM habilidades WHERE usuario_id = ? ORDER BY id", (usuario_id,)
        ).fetchall()
    return conn.execute(
        "SELECT * FROM habilidades WHERE usuario_id = ? AND tipo = ? ORDER BY id",
        (usuario_id, tipo),
    ).fetchall()


def mis_ofertas(conn, usuario_id):
    return listar_por_usuario(conn, usuario_id, "ofrezco")


def obtener(conn, habilidad_id):
    return conn.execute("SELECT * FROM habilidades WHERE id = ?", (habilidad_id,)).fetchone()


def obtener_oferta_con_dueno(conn, habilidad_id):
    return conn.execute(
        "SELECT h.*, u.nombre AS usuario_nombre FROM habilidades h "
        "JOIN usuarios u ON u.id = h.usuario_id "
        "WHERE h.id = ? AND h.tipo = 'ofrezco'",
        (habilidad_id,),
    ).fetchone()


def ofertas_de_otros(conn, usuario_id):
    return conn.execute(
        "SELECT h.*, u.nombre AS usuario_nombre FROM habilidades h "
        "JOIN usuarios u ON u.id = h.usuario_id "
        "WHERE h.usuario_id != ? AND h.tipo = 'ofrezco'",
        (usuario_id,),
    ).fetchall()


def busquedas_de_otros(conn, usuario_id):
    return conn.execute(
        "SELECT * FROM habilidades WHERE usuario_id != ? AND tipo = 'busco'", (usuario_id,)
    ).fetchall()


def documentos(conn):
    return [f["nombre"] for f in conn.execute("SELECT nombre FROM habilidades")]


def crear(conn, usuario_id, tipo, categoria, nombre, valor):
    cur = conn.execute(
        "INSERT INTO habilidades (usuario_id, tipo, categoria, nombre, valor) "
        "VALUES (?, ?, ?, ?, ?)",
        (usuario_id, tipo, categoria, nombre, valor),
    )
    return cur.lastrowid


def eliminar(conn, habilidad_id, usuario_id):
    cur = conn.execute(
        "DELETE FROM habilidades WHERE id = ? AND usuario_id = ?",
        (habilidad_id, usuario_id),
    )
    return cur.rowcount
