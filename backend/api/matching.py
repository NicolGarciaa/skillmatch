"""Coincidencias y cálculo de compatibilidad."""
from flask import jsonify, request

from backend.api import bp, deps, serializers
from backend.services import matching as servicio_matching


@bp.get("/matches")
def coincidencias():
    with deps.conexion() as conn:
        usuario_id = deps.id_sesion()
        datos = servicio_matching.coincidencias(
            conn,
            usuario_id,
            request.args.get("categoria", ""),
            request.args.get("solo_mutuo") == "1",
            request.args.get("solo_certificadas") == "1",
        )
    filtros = datos["filtros"]
    return jsonify({
        "tieneBusco": datos["tiene_busco"],
        "filtros": {
            "categoria": filtros["categoria"],
            "soloMutuo": filtros["solo_mutuo"],
            "soloCertificadas": filtros["solo_certificadas"],
        },
        "matches": [serializers.coincidencia(m) for m in datos["resultados"]],
    })
