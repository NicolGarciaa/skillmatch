"""Consultas de calificaciones y reputación."""


def crear(conn, acuerdo_id, calificador_id, calificado_id, puntuacion, comentario=""):
    cur = conn.execute(
        "INSERT INTO calificaciones (acuerdo_id, calificador_id, calificado_id, "
        "puntuacion, comentario) VALUES (?, ?, ?, ?, ?)",
        (acuerdo_id, calificador_id, calificado_id, puntuacion, comentario),
    )
    return cur.lastrowid


def ya_califico(conn, acuerdo_id, calificador_id):
    return conn.execute(
        "SELECT 1 FROM calificaciones WHERE acuerdo_id = ? AND calificador_id = ?",
        (acuerdo_id, calificador_id),
    ).fetchone()


def calificados_por(conn, usuario_id):
    return {
        r["acuerdo_id"]
        for r in conn.execute(
            "SELECT acuerdo_id FROM calificaciones WHERE calificador_id = ?", (usuario_id,)
        )
    }


def reputaciones(conn):
    """Promedio y cantidad de calificaciones por usuario."""
    filas = conn.execute(
        "SELECT calificado_id, AVG(puntuacion) AS prom, COUNT(*) AS n "
        "FROM calificaciones GROUP BY calificado_id"
    ).fetchall()
    return {f["calificado_id"]: (round(f["prom"], 1), f["n"]) for f in filas}


def reputacion_de(conn, usuario_id):
    return reputaciones(conn).get(usuario_id)


def pendientes_de(conn, usuario_id):
    return conn.execute(
        "SELECT a.id, "
        "CASE WHEN a.proponente_id = ? THEN ur.nombre ELSE up.nombre END AS otro_nombre, "
        "CASE WHEN a.proponente_id = ? THEN a.nombre_rec ELSE a.nombre_prop END AS recibo_nombre "
        "FROM acuerdos a "
        "JOIN usuarios up ON up.id = a.proponente_id "
        "JOIN usuarios ur ON ur.id = a.receptor_id "
        "WHERE a.estado = 'aceptado' AND (a.proponente_id = ? OR a.receptor_id = ?) "
        "AND NOT EXISTS (SELECT 1 FROM calificaciones c "
        "WHERE c.acuerdo_id = a.id AND c.calificador_id = ?) ORDER BY a.id DESC",
        (usuario_id, usuario_id, usuario_id, usuario_id, usuario_id),
    ).fetchall()


def recibidas_de(conn, usuario_id):
    return conn.execute(
        "SELECT c.*, u.nombre AS de_nombre FROM calificaciones c "
        "JOIN usuarios u ON u.id = c.calificador_id "
        "WHERE c.calificado_id = ? ORDER BY c.id DESC", (usuario_id,)
    ).fetchall()


def hechas_por(conn, usuario_id):
    return conn.execute(
        "SELECT c.*, u.nombre AS para_nombre FROM calificaciones c "
        "JOIN usuarios u ON u.id = c.calificado_id "
        "WHERE c.calificador_id = ? ORDER BY c.id DESC", (usuario_id,)
    ).fetchall()
