"""Servicios de propuestas, respuestas y vista de acuerdos."""
from backend.domain.agreements import calcular_diferencia
from backend.domain.errors import DomainError
from backend.repositories import acuerdos as repo_acuerdos
from backend.repositories import calificaciones as repo_calificaciones
from backend.repositories import certificaciones as repo_certificaciones
from backend.repositories import habilidades as repo_habilidades


def _oferta_disponible(conn, usuario_id, habilidad_id):
    oferta = repo_habilidades.obtener_oferta_con_dueno(conn, habilidad_id)
    if oferta is None or oferta["usuario_id"] == usuario_id:
        raise DomainError(
            "Esa habilidad no está disponible para un acuerdo.",
            status=404,
            code="no_encontrada",
        )
    return oferta


def opciones(conn, usuario_id, habilidad_id, mi_habilidad_id=None):
    """Datos para la pantalla de propuesta y cálculo de la diferencia."""
    oferta = _oferta_disponible(conn, usuario_id, habilidad_id)
    mis_ofertas = repo_habilidades.mis_ofertas(conn, usuario_id)

    mi = None
    if mi_habilidad_id not in (None, ""):
        try:
            mi_id = int(mi_habilidad_id)
        except (TypeError, ValueError):
            mi_id = None
        mi = next((h for h in mis_ofertas if h["id"] == mi_id), None)
        if mi is None:
            raise DomainError(
                "Elige una de tus habilidades para proponer el acuerdo."
            )

    diferencia = None
    resultado = None
    if mi is not None:
        diferencia, resultado = calcular_diferencia(mi["valor"], oferta["valor"])

    return {
        "oferta": oferta,
        "mis_ofertas": mis_ofertas,
        "mi": mi,
        "diferencia": diferencia,
        "resultado": resultado,
        "reputacion": repo_calificaciones.reputacion_de(conn, oferta["usuario_id"]),
        "certificada": oferta["id"] in repo_certificaciones.habilidades_certificadas(conn),
    }


def proponer(conn, usuario_id, habilidad_id, mi_habilidad_id):
    datos = opciones(conn, usuario_id, habilidad_id, mi_habilidad_id)
    mi = datos["mi"]
    oferta = datos["oferta"]
    if mi is None:
        raise DomainError("Elige una de tus habilidades para proponer el acuerdo.")

    if repo_acuerdos.propuesta_pendiente_igual(
        conn, usuario_id, oferta["usuario_id"], mi["nombre"], oferta["nombre"]
    ):
        raise DomainError(
            "Ya enviaste una propuesta igual que sigue pendiente.",
            status=409,
            code="conflicto",
        )

    with conn:
        acuerdo_id = repo_acuerdos.crear(
            conn,
            usuario_id,
            oferta["usuario_id"],
            mi["nombre"],
            mi["valor"],
            oferta["nombre"],
            oferta["valor"],
        )
    return repo_acuerdos.obtener(conn, acuerdo_id)


def listar(conn, usuario_id):
    filas = repo_acuerdos.listar_de_usuario(conn, usuario_id)
    calificados = repo_calificaciones.calificados_por(conn, usuario_id)
    lista = []
    for a in filas:
        soy_proponente = a["proponente_id"] == usuario_id
        if soy_proponente:
            doy_n, doy_v = a["nombre_prop"], a["valor_prop"]
            rec_n, rec_v = a["nombre_rec"], a["valor_rec"]
            otro = a["nombre_receptor"]
        else:
            doy_n, doy_v = a["nombre_rec"], a["valor_rec"]
            rec_n, rec_v = a["nombre_prop"], a["valor_prop"]
            otro = a["nombre_proponente"]
        _, texto = calcular_diferencia(doy_v, rec_v)
        lista.append({
            "id": a["id"],
            "estado": a["estado"],
            "soy_proponente": soy_proponente,
            "otro_nombre": otro,
            "doy_nombre": doy_n,
            "doy_valor": doy_v,
            "recibo_nombre": rec_n,
            "recibo_valor": rec_v,
            "resultado": texto,
            "ya_califique": a["id"] in calificados,
        })
    return lista


def responder(conn, usuario_id, acuerdo_id, accion):
    if accion not in ("aceptado", "rechazado"):
        raise DomainError("Acción no válida.")
    acuerdo = repo_acuerdos.obtener(conn, acuerdo_id)
    if acuerdo is None:
        raise DomainError("La propuesta no existe.", status=404, code="no_encontrada")
    if acuerdo["receptor_id"] != usuario_id:
        raise DomainError(
            "Solo la persona receptora puede responder esta propuesta.",
            status=403,
            code="sin_permiso",
        )
    if acuerdo["estado"] != "propuesto":
        raise DomainError(
            "No se pudo actualizar esa propuesta.", status=409, code="conflicto"
        )
    with conn:
        repo_acuerdos.responder(conn, acuerdo_id, usuario_id, accion)
    return repo_acuerdos.obtener(conn, acuerdo_id)
