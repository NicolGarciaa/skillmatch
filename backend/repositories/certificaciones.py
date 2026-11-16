"""Consultas de solicitudes de certificación."""


def crear(conn, habilidad_id, solicitante_id, nombre_habilidad, categoria, evidencia):
    cur = conn.execute(
        "INSERT INTO certificaciones (habilidad_id, solicitante_id, nombre_habilidad, "
        "categoria, evidencia) VALUES (?, ?, ?, ?, ?)",
        (habilidad_id, solicitante_id, nombre_habilidad, categoria, evidencia),
    )
    return cur.lastrowid


def obtener(conn, cert_id):
    return conn.execute("SELECT * FROM certificaciones WHERE id = ?", (cert_id,)).fetchone()


def activa_por_habilidad(conn, habilidad_id):
    return conn.execute(
        "SELECT 1 FROM certificaciones WHERE habilidad_id = ? "
        "AND estado IN ('pendiente', 'aprobada')",
        (habilidad_id,),
    ).fetchone()


def ultima_por_habilidad(conn, habilidad_id):
    return conn.execute(
        "SELECT c.*, u.nombre AS certificador_nombre FROM certificaciones c "
        "LEFT JOIN usuarios u ON u.id = c.certificador_id "
        "WHERE c.habilidad_id = ? ORDER BY c.id DESC LIMIT 1",
        (habilidad_id,),
    ).fetchone()


def pendientes_para(conn, certificador_id):
    return conn.execute(
        "SELECT c.*, u.nombre AS solicitante_nombre FROM certificaciones c "
        "JOIN usuarios u ON u.id = c.solicitante_id "
        "WHERE c.estado = 'pendiente' AND c.solicitante_id != ? ORDER BY c.id",
        (certificador_id,),
    ).fetchall()


def resueltas_por(conn, certificador_id):
    return conn.execute(
        "SELECT c.*, u.nombre AS solicitante_nombre FROM certificaciones c "
        "JOIN usuarios u ON u.id = c.solicitante_id "
        "WHERE c.certificador_id = ? ORDER BY c.id DESC",
        (certificador_id,),
    ).fetchall()


def resolver(conn, cert_id, certificador_id, accion, observacion):
    cur = conn.execute(
        "UPDATE certificaciones SET estado = ?, certificador_id = ?, observacion = ? "
        "WHERE id = ? AND estado = 'pendiente' AND solicitante_id != ?",
        (accion, certificador_id, observacion, cert_id, certificador_id),
    )
    return cur.rowcount


def eliminar_pendiente_de_habilidad(conn, habilidad_id, solicitante_id):
    cur = conn.execute(
        "DELETE FROM certificaciones WHERE habilidad_id = ? AND solicitante_id = ? "
        "AND estado = 'pendiente'",
        (habilidad_id, solicitante_id),
    )
    return cur.rowcount


def habilidades_certificadas(conn):
    """Conjunto de ids de habilidades con una certificación aprobada."""
    return {
        f["habilidad_id"]
        for f in conn.execute(
            "SELECT habilidad_id FROM certificaciones WHERE estado = 'aprobada'"
        )
    }
