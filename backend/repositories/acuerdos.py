"""Consultas de acuerdos de intercambio."""


def crear(conn, proponente_id, receptor_id, nombre_prop, valor_prop,
          nombre_rec, valor_rec, estado="propuesto"):
    cur = conn.execute(
        "INSERT INTO acuerdos (proponente_id, receptor_id, nombre_prop, valor_prop, "
        "nombre_rec, valor_rec, estado) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (proponente_id, receptor_id, nombre_prop, valor_prop, nombre_rec, valor_rec, estado),
    )
    return cur.lastrowid


def obtener(conn, acuerdo_id):
    return conn.execute(
        "SELECT a.*, up.nombre AS nombre_proponente, ur.nombre AS nombre_receptor "
        "FROM acuerdos a "
        "JOIN usuarios up ON up.id = a.proponente_id "
        "JOIN usuarios ur ON ur.id = a.receptor_id "
        "WHERE a.id = ?",
        (acuerdo_id,),
    ).fetchone()


def obtener_elegible_para_calificar(conn, acuerdo_id, usuario_id):
    return conn.execute(
        "SELECT a.*, up.nombre AS nombre_proponente, ur.nombre AS nombre_receptor "
        "FROM acuerdos a "
        "JOIN usuarios up ON up.id = a.proponente_id "
        "JOIN usuarios ur ON ur.id = a.receptor_id "
        "WHERE a.id = ? AND a.estado = 'aceptado' "
        "AND (a.proponente_id = ? OR a.receptor_id = ?)",
        (acuerdo_id, usuario_id, usuario_id),
    ).fetchone()


def listar_de_usuario(conn, usuario_id):
    return conn.execute(
        "SELECT a.*, up.nombre AS nombre_proponente, ur.nombre AS nombre_receptor "
        "FROM acuerdos a "
        "JOIN usuarios up ON up.id = a.proponente_id "
        "JOIN usuarios ur ON ur.id = a.receptor_id "
        "WHERE a.proponente_id = ? OR a.receptor_id = ? ORDER BY a.id DESC",
        (usuario_id, usuario_id),
    ).fetchall()


def propuesta_pendiente_igual(conn, proponente_id, receptor_id, nombre_prop, nombre_rec):
    return conn.execute(
        "SELECT 1 FROM acuerdos WHERE proponente_id = ? AND receptor_id = ? "
        "AND nombre_prop = ? AND nombre_rec = ? AND estado = 'propuesto'",
        (proponente_id, receptor_id, nombre_prop, nombre_rec),
    ).fetchone()


def responder(conn, acuerdo_id, receptor_id, accion):
    cur = conn.execute(
        "UPDATE acuerdos SET estado = ? "
        "WHERE id = ? AND receptor_id = ? AND estado = 'propuesto'",
        (accion, acuerdo_id, receptor_id),
    )
    return cur.rowcount
