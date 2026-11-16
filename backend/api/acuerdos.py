"""Acuerdos: vista previa, propuesta, listado y respuesta."""
from flask import jsonify, request

from backend.api import bp, deps, serializers
from backend.domain.errors import DomainError
from backend.services import acuerdos as servicio_acuerdos
from backend.services import calificaciones as servicio_calificaciones


@bp.get("/agreements")
def listar_acuerdos():
    with deps.conexion() as conn:
        usuario_id = deps.id_sesion()
        lista = servicio_acuerdos.listar(conn, usuario_id)
    return jsonify({"agreements": [serializers.acuerdo_resumen(a) for a in lista]})


@bp.get("/agreements/new")
def nueva_propuesta():
    habilidad_id = request.args.get("habilidad_id", type=int)
    mi_habilidad_id = request.args.get("mi_habilidad_id", type=int)
    if habilidad_id is None:
        raise DomainError("Falta la habilidad que quieres recibir.")

    with deps.conexion() as conn:
        usuario_id = deps.id_sesion()
        datos = servicio_acuerdos.opciones(
            conn, usuario_id, habilidad_id, mi_habilidad_id
        )

    seleccion = None
    if datos["mi"] is not None:
        seleccion = {
            "miHabilidad": serializers.habilidad(datos["mi"]),
            "diferencia": datos["diferencia"],
            "resultado": datos["resultado"],
        }

    return jsonify({
        "oferta": serializers.habilidad(datos["oferta"], datos["certificada"]),
        "misHabilidades": [
            serializers.habilidad(h) for h in datos["mis_ofertas"]
        ],
        "seleccion": seleccion,
        "reputacion": serializers.reputacion(datos["reputacion"]),
    })


@bp.post("/agreements")
def proponer_acuerdo():
    datos = deps.cuerpo_json()
    habilidad_id = datos.get("habilidadId", datos.get("habilidad_id"))
    mi_habilidad_id = datos.get("miHabilidadId", datos.get("mi_habilidad_id"))
    if habilidad_id is None:
        raise DomainError("Falta la habilidad que quieres recibir.")
    if mi_habilidad_id is None:
        raise DomainError("Elige una de tus habilidades para proponer el acuerdo.")

    with deps.conexion() as conn:
        usuario_id = deps.id_sesion()
        acuerdo = servicio_acuerdos.proponer(
            conn, usuario_id, int(habilidad_id), mi_habilidad_id
        )
    return jsonify({
        "message": "Propuesta enviada.",
        "agreement": serializers.acuerdo(acuerdo),
    }), 201


@bp.post("/agreements/<int:acuerdo_id>/respond")
def responder_acuerdo(acuerdo_id):
    datos = deps.cuerpo_json()
    with deps.conexion() as conn:
        usuario_id = deps.id_sesion()
        acuerdo = servicio_acuerdos.responder(
            conn, usuario_id, acuerdo_id, datos.get("accion")
        )
    mensaje = "Propuesta aceptada." if datos.get("accion") == "aceptado" else "Propuesta rechazada."
    return jsonify({"message": mensaje, "agreement": serializers.acuerdo(acuerdo)})


@bp.get("/agreements/<int:acuerdo_id>/rating")
def detalle_calificacion(acuerdo_id):
    with deps.conexion() as conn:
        usuario_id = deps.id_sesion()
        datos = servicio_calificaciones.detalle(conn, usuario_id, acuerdo_id)
    return jsonify({
        "acuerdoId": acuerdo_id,
        "otroNombre": datos["otro_nombre"],
        "recibo": datos["recibo"],
    })


@bp.post("/agreements/<int:acuerdo_id>/rating")
def calificar_acuerdo(acuerdo_id):
    datos = deps.cuerpo_json()
    with deps.conexion() as conn:
        usuario_id = deps.id_sesion()
        servicio_calificaciones.calificar(
            conn, usuario_id, acuerdo_id,
            datos.get("puntuacion"), datos.get("comentario", ""),
        )
    return jsonify({"message": "Gracias por tu calificación."}), 201
