"""Solicitudes de certificación y cola del certificador."""
from flask import jsonify

from backend.api import bp, deps, serializers
from backend.domain.errors import DomainError
from backend.services import certificaciones as servicio_certificaciones


@bp.get("/certifications")
def panel_certificaciones():
    with deps.conexion() as conn:
        usuario = deps.usuario_de_sesion(conn)
        datos = servicio_certificaciones.panel(
            conn, usuario["id"], usuario["rol"]
        )
    if datos["es_certificador"]:
        return jsonify({
            "role": "certificador",
            "pending": [
                serializers.certificacion(c) for c in datos["pendientes"]
            ],
            "resolved": [
                serializers.certificacion(c) for c in datos["resueltas"]
            ],
        })
    return jsonify({
        "role": "usuario",
        "items": [
            serializers.item_certificacion(item) for item in datos["items"]
        ],
    })


@bp.post("/certifications")
def solicitar_certificacion():
    datos = deps.cuerpo_json()
    habilidad_id = datos.get("habilidadId", datos.get("habilidad_id"))
    if habilidad_id is None:
        raise DomainError("Falta la habilidad que quieres certificar.")
    with deps.conexion() as conn:
        usuario = deps.usuario_de_sesion(conn)
        solicitud = servicio_certificaciones.solicitar(
            conn, usuario["id"], int(habilidad_id), datos.get("evidencia")
        )
    return jsonify({
        "message": "Solicitud enviada. Un certificador la revisará.",
        "certification": serializers.certificacion(solicitud),
    }), 201


@bp.post("/certifications/<int:cert_id>/resolve")
def resolver_certificacion(cert_id):
    datos = deps.cuerpo_json()
    with deps.conexion() as conn:
        usuario = deps.usuario_de_sesion(conn)
        solicitud = servicio_certificaciones.resolver(
            conn, usuario["id"], usuario["rol"], cert_id,
            datos.get("accion"), datos.get("observacion", ""),
        )
    return jsonify({
        "message": f"Solicitud {datos.get('accion')}.",
        "certification": serializers.certificacion(solicitud),
    })
