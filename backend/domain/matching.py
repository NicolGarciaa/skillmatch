"""Cálculo de compatibilidad entre habilidades (sin acceso a datos)."""
import math
import re
import unicodedata
from collections import Counter

from backend.config import GRUPOS, PALABRAS_VACIAS


def palabras_clave(texto):
    """Palabras relevantes de un texto: sin tildes, minúsculas, 3+ letras."""
    t = unicodedata.normalize("NFD", texto.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return {p for p in re.findall(r"[a-z0-9]+", t)
            if len(p) >= 3 and p not in PALABRAS_VACIAS}


def tokens(texto):
    """Palabras del texto más una etiqueta por cada grupo de términos relacionados."""
    t = unicodedata.normalize("NFD", texto.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    palabras = [p for p in re.findall(r"[a-z0-9]+", t)
                if len(p) >= 3 and p not in PALABRAS_VACIAS]
    etiquetas = [f"@{g}" for g, miembros in GRUPOS.items() if miembros & set(palabras)]
    return palabras + etiquetas


def similitud_texto(a, b, documentos):
    """Similitud coseno TF-IDF (0 a 1) entre dos textos.

    TF-IDF da más peso a las palabras poco frecuentes en el sistema; el coseno
    mide qué tan parecidos son los dos vectores de palabras. ``documentos`` es
    la lista de todos los textos de habilidades, usada para calcular la rareza
    (IDF) de cada palabra.
    """
    df = Counter()
    for doc in documentos:
        df.update(set(tokens(doc)))
    n = len(documentos)

    def vector(texto):
        return {t: c * (math.log((1 + n) / (1 + df[t])) + 1)
                for t, c in Counter(tokens(texto)).items()}

    va, vb = vector(a), vector(b)
    norma = math.sqrt(sum(v * v for v in va.values())) * math.sqrt(sum(v * v for v in vb.values()))
    if norma == 0:
        return 0.0
    return sum(v * vb.get(t, 0.0) for t, v in va.items()) / norma


def puntuar(similitud, mutuo, certificada, reputacion, cercania):
    """Compatibilidad de 0 a 100 y el detalle de cómo se calculó.

    Categoría 30 + texto 30 + match mutuo 20 + certificada 10 + reputación 5 +
    valor cercano 5.
    """
    detalle = [
        ("Misma categoría", 30),
        ("Similitud de texto", round(30 * similitud)),
        ("Match mutuo", 20 if mutuo else 0),
        ("Habilidad certificada", 10 if certificada else 0),
        ("Reputación", round(5 * (reputacion or 0) / 5)),
        ("Valor cercano", round(5 * cercania)),
    ]
    return sum(p for _, p in detalle), [(n, p) for n, p in detalle if p]


def cercania_valor(valor, mis_valores):
    """1.0 si algún valor mío es igual al suyo; baja hacia 0 cuando se alejan."""
    if not mis_valores:
        return 0.0
    return max(1 - min(1, abs(valor - m) / max(valor, m, 1)) for m in mis_valores)


def calcular_resultados(mis_busco, mis_ofrezco, ofrecen, buscan, documentos,
                        reputaciones, certificadas, categoria="",
                        solo_mutuo=False, solo_certificadas=False):
    """Construye la lista de coincidencias ordenada por compatibilidad."""
    mis_categorias = {h["categoria"] for h in mis_ofrezco}
    mis_valores = [h["valor"] for h in mis_ofrezco]
    resultados = []
    for b in mis_busco:
        kw_b = palabras_clave(b["nombre"])
        for o in ofrecen:
            if o["categoria"] != b["categoria"]:
                continue
            comunes = sorted(kw_b & palabras_clave(o["nombre"]))
            mutuo_info = [x["nombre"] for x in buscan
                          if x["usuario_id"] == o["usuario_id"]
                          and x["categoria"] in mis_categorias]
            rep = reputaciones.get(o["usuario_id"])
            puntaje, detalle = puntuar(
                similitud_texto(b["nombre"], o["nombre"], documentos),
                bool(mutuo_info), o["id"] in certificadas,
                rep[0] if rep else 0, cercania_valor(o["valor"], mis_valores),
            )
            resultados.append({
                "otro_nombre": o["usuario_nombre"],
                "su_hab": o,
                "mi_busco": b,
                "score": puntaje,
                "detalle": detalle,
                "kw": comunes,
                "mutuo": bool(mutuo_info),
                "mutuo_info": mutuo_info,
                "rep": rep,
                "certificada": o["id"] in certificadas,
            })

    if categoria:
        resultados = [m for m in resultados if m["su_hab"]["categoria"] == categoria]
    if solo_mutuo:
        resultados = [m for m in resultados if m["mutuo"]]
    if solo_certificadas:
        resultados = [m for m in resultados if m["certificada"]]
    resultados.sort(key=lambda m: (m["score"], m["mutuo"], m["certificada"]), reverse=True)
    return resultados
