"""Perfil propio y gestión de habilidades."""
from flask import jsonify

from backend.api import bp, deps, serializers
from backend.repositories import certificaciones as repo_certificaciones
from backend.repositories import habilidades as repo_habilidades
from backend.services import cuentas as servicio_cuentas
from backend.services import habilidades as servicio_habilidades


def _perfil(conn, usuario_id):
    datos = servicio_cuentas.perfil_completo(conn, usuario_id)
    certificadas = datos["certificadas"]
    return {
        "user": serializers.usuario(datos["usuario"]),
        "reputacion": serializers.reputacion(datos["reputacion"]),
        "ofrezco": [
            serializers.habilidad(h, h["id"] in certificadas)
            for h in datos["habilidades"] if h["tipo"] == "ofrezco"
        ],
        "busco": [
            serializers.habilidad(h, h["id"] in certificadas)
            for h in datos["habilidades"] if h["tipo"] == "busco"
        ],
    }


@bp.get("/me")
def perfil():
    with deps.conexion() as conn:
        usuario = deps.usuario_de_sesion(conn)
        return jsonify(_perfil(conn, usuario["id"]))


@bp.patch("/me")
def actualizar_perfil():
    datos = deps.cuerpo_json()
    with deps.conexion() as conn:
        usuario = deps.usuario_de_sesion(conn)
        actualizado = servicio_cuentas.actualizar_perfil(
            conn, usuario["id"], datos.get("nombre")
        )
        return jsonify({
            "message": "Perfil actualizado.",
            "user": serializers.usuario(actualizado),
        })


@bp.get("/me/skills")
def listar_habilidades():
    with deps.conexion() as conn:
        usuario = deps.usuario_de_sesion(conn)
        certificadas = repo_certificaciones.habilidades_certificadas(conn)
        filas = repo_habilidades.listar_por_usuario(conn, usuario["id"])
    return jsonify({
        "skills": [
            serializers.habilidad(h, h["id"] in certificadas) for h in filas
        ],
    })


@bp.post("/me/skills")
def agregar_habilidad():
    datos = deps.cuerpo_json()
    with deps.conexion() as conn:
        usuario = deps.usuario_de_sesion(conn)
        habilidad = servicio_habilidades.agregar(conn, usuario["id"], datos)
        certificadas = repo_certificaciones.habilidades_certificadas(conn)
    return jsonify({
        "message": "Habilidad agregada.",
        "skill": serializers.habilidad(habilidad, habilidad["id"] in certificadas),
    }), 201


@bp.delete("/me/skills/<int:habilidad_id>")
def eliminar_habilidad(habilidad_id):
    with deps.conexion() as conn:
        usuario = deps.usuario_de_sesion(conn)
        servicio_habilidades.eliminar(conn, usuario["id"], habilidad_id)
    return jsonify({"message": "Habilidad eliminada."})
