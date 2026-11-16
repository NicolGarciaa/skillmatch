"""Servicio de coincidencias sobre los datos persistidos."""
from backend.config import CATEGORIAS
from backend.domain.matching import calcular_resultados
from backend.repositories import calificaciones as repo_calificaciones
from backend.repositories import certificaciones as repo_certificaciones
from backend.repositories import habilidades as repo_habilidades


def coincidencias(conn, usuario_id, categoria="", solo_mutuo=False,
                  solo_certificadas=False):
    categoria = categoria if categoria in CATEGORIAS else ""
    solo_mutuo = bool(solo_mutuo)
    solo_certificadas = bool(solo_certificadas)

    mis_busco = repo_habilidades.listar_por_usuario(conn, usuario_id, "busco")
    mis_ofrezco = repo_habilidades.mis_ofertas(conn, usuario_id)
    ofrecen = repo_habilidades.ofertas_de_otros(conn, usuario_id)
    buscan = repo_habilidades.busquedas_de_otros(conn, usuario_id)
    documentos = repo_habilidades.documentos(conn)
    reputaciones = repo_calificaciones.reputaciones(conn)
    certificadas = repo_certificaciones.habilidades_certificadas(conn)

    resultados = calcular_resultados(
        mis_busco, mis_ofrezco, ofrecen, buscan, documentos, reputaciones,
        certificadas, categoria, solo_mutuo, solo_certificadas,
    )
    return {
        "tiene_busco": bool(mis_busco),
        "resultados": resultados,
        "filtros": {
            "categoria": categoria,
            "solo_mutuo": solo_mutuo,
            "solo_certificadas": solo_certificadas,
        },
    }
