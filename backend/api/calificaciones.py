"""Calificaciones recibidas, realizadas y pendientes."""
from flask import jsonify

from backend.api import bp, deps, serializers
from backend.services import calificaciones as servicio_calificaciones


@bp.get("/ratings")
def resumen_calificaciones():
    with deps.conexion() as conn:
        usuario_id = deps.id_sesion()
        datos = servicio_calificaciones.resumen(conn, usuario_id)
    return jsonify({
        "reputacion": serializers.reputacion(datos["reputacion"]),
        "pendientes": [
            {
                "acuerdoId": p["id"],
                "otroNombre": p["otro_nombre"],
                "reciboNombre": p["recibo_nombre"],
            }
            for p in datos["pendientes"]
        ],
        "recibidas": [serializers.calificacion(c) for c in datos["recibidas"]],
        "hechas": [serializers.calificacion(c) for c in datos["hechas"]],
    })
