"""Serialización JSON estable de las entidades de SkillMatch."""


def usuario(fila):
    if fila is None:
        return None
    return {
        "id": fila["id"],
        "nombre": fila["nombre"],
        "correo": fila["correo"],
        "rol": fila["rol"],
    }


def reputacion(valor):
    if not valor:
        return None
    return {"promedio": valor[0], "cantidad": valor[1]}


def habilidad(fila, certificada=False):
    if fila is None:
        return None
    datos = {
        "id": fila["id"],
        "tipo": fila["tipo"],
        "categoria": fila["categoria"],
        "nombre": fila["nombre"],
        "valor": fila["valor"],
        "certificada": certificada,
    }
    if "usuario_nombre" in fila.keys():
        datos["usuarioNombre"] = fila["usuario_nombre"]
    if "usuario_id" in fila.keys():
        datos["usuarioId"] = fila["usuario_id"]
    return datos


def coincidencia(m):
    return {
        "otroNombre": m["otro_nombre"],
        "habilidad": habilidad(m["su_hab"], m["certificada"]),
        "miBusco": habilidad(m["mi_busco"]),
        "score": m["score"],
        "detalle": [{"factor": nombre, "puntos": puntos} for nombre, puntos in m["detalle"]],
        "palabrasComunes": m["kw"],
        "mutuo": m["mutuo"],
        "mutuoInfo": m["mutuo_info"],
        "reputacion": reputacion(m["rep"]),
    }


def acuerdo_resumen(a):
    return {
        "id": a["id"],
        "estado": a["estado"],
        "soyProponente": a["soy_proponente"],
        "otroNombre": a["otro_nombre"],
        "doyNombre": a["doy_nombre"],
        "doyValor": a["doy_valor"],
        "reciboNombre": a["recibo_nombre"],
        "reciboValor": a["recibo_valor"],
        "resultado": a["resultado"],
        "yaCalifique": a["ya_califique"],
    }


def acuerdo(fila):
    if fila is None:
        return None
    return {
        "id": fila["id"],
        "estado": fila["estado"],
        "proponenteId": fila["proponente_id"],
        "receptorId": fila["receptor_id"],
        "nombreProp": fila["nombre_prop"],
        "valorProp": fila["valor_prop"],
        "nombreRec": fila["nombre_rec"],
        "valorRec": fila["valor_rec"],
        "nombreProponente": fila["nombre_proponente"] if "nombre_proponente" in fila.keys() else None,
        "nombreReceptor": fila["nombre_receptor"] if "nombre_receptor" in fila.keys() else None,
    }


def calificacion(fila):
    datos = {
        "id": fila["id"],
        "acuerdoId": fila["acuerdo_id"],
        "calificadorId": fila["calificador_id"],
        "calificadoId": fila["calificado_id"],
        "puntuacion": fila["puntuacion"],
        "comentario": fila["comentario"],
    }
    if "de_nombre" in fila.keys():
        datos["deNombre"] = fila["de_nombre"]
    if "para_nombre" in fila.keys():
        datos["paraNombre"] = fila["para_nombre"]
    return datos


def certificacion(fila):
    if fila is None:
        return None
    datos = {
        "id": fila["id"],
        "habilidadId": fila["habilidad_id"],
        "solicitanteId": fila["solicitante_id"],
        "certificadorId": fila["certificador_id"],
        "nombreHabilidad": fila["nombre_habilidad"],
        "categoria": fila["categoria"],
        "evidencia": fila["evidencia"],
        "estado": fila["estado"],
        "observacion": fila["observacion"],
    }
    if "solicitante_nombre" in fila.keys():
        datos["solicitanteNombre"] = fila["solicitante_nombre"]
    if "certificador_nombre" in fila.keys():
        datos["certificadorNombre"] = fila["certificador_nombre"]
    return datos


def item_certificacion(item):
    certificada = bool(
        item["cert"] and item["cert"]["estado"] == "aprobada"
    )
    return {
        "habilidad": habilidad(item["hab"], certificada),
        "certificacion": certificacion(item["cert"]),
    }
