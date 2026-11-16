"""Reglas económicas de los acuerdos de intercambio."""


def calcular_diferencia(valor_doy, valor_recibo):
    """Devuelve (diferencia, texto) desde el punto de vista de quien da ``valor_doy``."""
    dif = valor_doy - valor_recibo
    if dif == 0:
        return 0, "Intercambio equilibrado: ambas habilidades tienen el mismo valor."
    if dif > 0:
        return dif, f"Lo que ofreces vale ${dif} más. La otra persona te compensa con ${dif}."
    return dif, f"Lo que recibes vale ${-dif} más. Tú compensas con ${-dif}."
