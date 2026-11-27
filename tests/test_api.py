"""Pruebas de contrato de la API JSON de SkillMatch.

Ejecutar desde la carpeta del proyecto, con el entorno virtual activado:
    python -m unittest tests.test_api -v

Cada prueba usa una base de datos temporal, así que no toca los datos reales.
Formato del docstring: "ID | Descripción | Resultado esperado".
"""
import os
import sqlite3
import tempfile
import unittest

import app as skillmatch
import asignar_certificador
import datos_demo
from backend import create_app
from backend.db import init_db


CATEGORIAS_ESPERADAS = [
    "Programación",
    "Diseño",
    "Idiomas",
    "Música",
    "Marketing",
    "Matemáticas",
    "Otro",
    "Diseño gráfico",
    "Educación y tutorías",
    "Fotografía y video",
    "Redacción y traducción",
    "Contabilidad y finanzas",
    "Cocina",
    "Deporte y bienestar",
    "Manualidades",
    "Mantenimiento y reparaciones",
]


class ApiBase(unittest.TestCase):
    CSRF = False

    def setUp(self):
        fd, self.ruta = tempfile.mkstemp(suffix=".db")
        os.close(fd)
        skillmatch.app.config["DB"] = self.ruta
        skillmatch.app.config["CSRF"] = self.CSRF
        skillmatch.app.config["TESTING"] = True
        self.app = create_app({"DB": self.ruta, "CSRF": self.CSRF, "TESTING": True})
        with self.app.app_context():
            init_db()

    def tearDown(self):
        skillmatch.app.config["CSRF"] = True
        os.remove(self.ruta)

    # ---- ayudas HTTP ----
    def cliente(self):
        return self.app.test_client()

    def token(self, cliente):
        return cliente.get("/api/v1/session").get_json()["csrfToken"]

    def get(self, c, ruta, **kwargs):
        return c.get(ruta, **kwargs)

    def post(self, c, ruta, datos=None):
        return c.post(
            ruta,
            json=datos,
            headers={"X-CSRF-Token": self.token(c)},
        )

    def patch(self, c, ruta, datos=None):
        return c.patch(
            ruta,
            json=datos,
            headers={"X-CSRF-Token": self.token(c)},
        )

    def delete(self, c, ruta):
        return c.delete(ruta, headers={"X-CSRF-Token": self.token(c)})

    def registrar(self, c, nombre, correo, password="123456"):
        return self.post(
            c,
            "/api/v1/auth/register",
            {"nombre": nombre, "correo": correo, "password": password},
        )

    def entrar(self, c, correo, password="123456"):
        return self.post(
            c, "/api/v1/auth/login", {"correo": correo, "password": password}
        )

    def usuario(self, nombre, correo):
        c = self.cliente()
        self.assertEqual(self.registrar(c, nombre, correo).status_code, 201)
        self.assertEqual(self.entrar(c, correo).status_code, 200)
        return c

    def agregar(self, c, tipo, categoria, nombre, valor=0):
        return self.post(
            c,
            "/api/v1/me/skills",
            {"tipo": tipo, "categoria": categoria, "nombre": nombre, "valor": valor},
        )

    def certificador(self, nombre="Cert", correo="cert@a.com"):
        c = self.usuario(nombre, correo)
        self.assertTrue(asignar_certificador.asignar(correo))
        self.assertEqual(self.entrar(c, correo).status_code, 200)
        return c

    def consulta(self, sql, params=()):
        conn = sqlite3.connect(self.ruta)
        conn.row_factory = sqlite3.Row
        try:
            return conn.execute(sql, params).fetchall()
        finally:
            conn.close()

    def id_habilidad(self, nombre):
        return self.consulta("SELECT id FROM habilidades WHERE nombre = ?", (nombre,))[0]["id"]

    def json(self, respuesta):
        return respuesta.get_json()


class PruebasCuentasApi(ApiBase):
    def test_registro_exitoso(self):
        """API-01 | Registrar un usuario con datos válidos | 201, usuario creado y sin contraseña en claro"""
        r = self.registrar(self.cliente(), "Ana", "ana@a.com")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(self.json(r)["user"]["correo"], "ana@a.com")
        guardada = self.consulta("SELECT password FROM usuarios")[0]["password"]
        self.assertNotEqual(guardada, "123456")
        self.assertNotIn("123456", guardada)

    def test_correo_duplicado(self):
        """API-02 | Registrar dos veces el mismo correo | 409 y un solo usuario"""
        c = self.cliente()
        self.registrar(c, "Ana", "ana@a.com")
        r = self.registrar(c, "Otra", "ANA@a.com")
        self.assertEqual(r.status_code, 409)
        self.assertIn("correo", self.json(r)["error"]["fields"])
        self.assertEqual(len(self.consulta("SELECT * FROM usuarios")), 1)

    def test_password_corta(self):
        """API-03 | Registrar con contraseña de menos de 6 caracteres | 400 y sin usuario"""
        r = self.registrar(self.cliente(), "Ana", "ana@a.com", "123")
        self.assertEqual(r.status_code, 400)
        self.assertIn("password", self.json(r)["error"]["fields"])
        self.assertEqual(len(self.consulta("SELECT * FROM usuarios")), 0)

    def test_correo_invalido(self):
        """API-04 | Registrar con un correo sin formato válido | 400 y sin usuario"""
        r = self.registrar(self.cliente(), "Ana", "ana-sin-arroba")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(len(self.consulta("SELECT * FROM usuarios")), 0)

    def test_login_correcto(self):
        """API-05 | Iniciar sesión con credenciales correctas | 200 con usuario y token CSRF nuevo"""
        c = self.cliente()
        self.registrar(c, "Ana", "ana@a.com")
        antes = self.token(c)
        r = self.entrar(c, "ana@a.com")
        self.assertEqual(r.status_code, 200)
        self.assertTrue(self.json(r)["authenticated"])
        self.assertNotEqual(self.json(r)["csrfToken"], antes)

    def test_password_incorrecta(self):
        """API-06 | Iniciar sesión con contraseña incorrecta | 401 JSON"""
        c = self.cliente()
        self.registrar(c, "Ana", "ana@a.com")
        r = self.entrar(c, "ana@a.com", "equivocada")
        self.assertEqual(r.status_code, 401)
        self.assertIn("incorrectos", self.json(r)["error"]["message"])

    def test_correo_inexistente(self):
        """API-07 | Iniciar sesión con un correo que no existe | 401 JSON"""
        r = self.entrar(self.cliente(), "nadie@a.com")
        self.assertEqual(r.status_code, 401)

    def test_sesion_anonima(self):
        """API-08 | Consultar el estado de sesión sin autenticarse | Estado anónimo y token CSRF utilizable"""
        r = self.get(self.cliente(), "/api/v1/session")
        self.assertEqual(r.status_code, 200)
        datos = self.json(r)
        self.assertFalse(datos["authenticated"])
        self.assertIsNone(datos["user"])
        self.assertTrue(datos["csrfToken"])
        self.assertEqual(datos["categories"], CATEGORIAS_ESPERADAS)

    def test_catalogo_categorias_expuesto(self):
        """API-08b | Consultar el catálogo | /session y /categories devuelven el orden acordado"""
        c = self.cliente()
        self.assertEqual(
            self.json(self.get(c, "/api/v1/categories"))["categories"],
            CATEGORIAS_ESPERADAS,
        )
        self.assertEqual(
            self.json(self.get(c, "/api/v1/session"))["categories"],
            CATEGORIAS_ESPERADAS,
        )

    def test_sesion_autenticada(self):
        """API-09 | Consultar la sesión después de entrar | Devuelve el usuario y su rol"""
        c = self.usuario("Ana", "ana@a.com")
        datos = self.json(self.get(c, "/api/v1/session"))
        self.assertTrue(datos["authenticated"])
        self.assertEqual(datos["user"]["nombre"], "Ana")
        self.assertEqual(datos["user"]["rol"], "usuario")

    def test_logout(self):
        """API-10 | Cerrar sesión y volver a consultar el estado | La sesión queda anónima"""
        c = self.usuario("Ana", "ana@a.com")
        r = self.post(c, "/api/v1/auth/logout", {})
        self.assertEqual(r.status_code, 200)
        self.assertFalse(self.json(r)["authenticated"])
        self.assertFalse(self.json(self.get(c, "/api/v1/session"))["authenticated"])


class PruebasCsrfApi(ApiBase):
    CSRF = True

    def test_post_sin_token(self):
        """API-11 | Enviar un POST sin token CSRF | 400 y sin mutar datos"""
        r = self.cliente().post(
            "/api/v1/auth/register",
            json={"nombre": "Ana", "correo": "ana@a.com", "password": "123456"},
        )
        self.assertEqual(r.status_code, 400)
        self.assertEqual(self.json(r)["error"]["code"], "csrf")
        self.assertEqual(len(self.consulta("SELECT * FROM usuarios")), 0)

    def test_post_con_token(self):
        """API-12 | Enviar un POST con el token de la sesión | Se acepta y crea la cuenta"""
        c = self.cliente()
        r = self.post(
            c,
            "/api/v1/auth/register",
            {"nombre": "Ana", "correo": "ana@a.com", "password": "123456"},
        )
        self.assertEqual(r.status_code, 201)
        self.assertEqual(len(self.consulta("SELECT * FROM usuarios")), 1)

    def test_token_invalido(self):
        """API-13 | Enviar un token CSRF inventado | 400 y sin mutar datos"""
        c = self.cliente()
        self.token(c)  # crea la sesión
        r = c.post(
            "/api/v1/auth/register",
            json={"nombre": "Ana", "correo": "ana@a.com", "password": "123456"},
            headers={"X-CSRF-Token": "0" * 32},
        )
        self.assertEqual(r.status_code, 400)
        self.assertEqual(len(self.consulta("SELECT * FROM usuarios")), 0)

    def test_login_con_token(self):
        """API-14 | Iniciar sesión con token CSRF | 200 y token rotado utilizable"""
        c = self.cliente()
        self.post(c, "/api/v1/auth/register",
                  {"nombre": "Ana", "correo": "ana@a.com", "password": "123456"})
        r = self.entrar(c, "ana@a.com")
        self.assertEqual(r.status_code, 200)
        token = self.json(r)["csrfToken"]
        r = c.post(
            "/api/v1/me/skills",
            json={"tipo": "ofrezco", "categoria": "Diseño", "nombre": "Logo", "valor": 1},
            headers={"X-CSRF-Token": token},
        )
        self.assertEqual(r.status_code, 201)


class PruebasPerfilApi(ApiBase):
    def test_perfil_sin_sesion(self):
        """API-15 | Pedir el perfil sin sesión | 401 JSON sin redirección HTML"""
        r = self.get(self.cliente(), "/api/v1/me")
        self.assertEqual(r.status_code, 401)
        self.assertEqual(r.content_type, "application/json")

    def test_perfil_inicial(self):
        """API-16 | Consultar el perfil recién creado | Listas vacías y reputación nula"""
        c = self.usuario("Ana", "ana@a.com")
        datos = self.json(self.get(c, "/api/v1/me"))
        self.assertEqual(datos["user"]["nombre"], "Ana")
        self.assertEqual(datos["ofrezco"], [])
        self.assertEqual(datos["busco"], [])
        self.assertIsNone(datos["reputacion"])

    def test_agregar_habilidad(self):
        """API-17 | Agregar una habilidad válida | 201 y aparece en el perfil"""
        c = self.usuario("Ana", "ana@a.com")
        r = self.agregar(c, "ofrezco", "Programación", "Clases de Python", 50000)
        self.assertEqual(r.status_code, 201)
        self.assertTrue(self.json(r)["skill"]["id"])
        datos = self.json(self.get(c, "/api/v1/me"))
        self.assertEqual(datos["ofrezco"][0]["nombre"], "Clases de Python")

    def test_nombre_vacio(self):
        """API-18 | Agregar una habilidad sin nombre | 400 con campo inválido"""
        c = self.usuario("Ana", "ana@a.com")
        r = self.agregar(c, "ofrezco", "Programación", "   ", 10)
        self.assertEqual(r.status_code, 400)
        self.assertIn("nombre", self.json(r)["error"]["fields"])

    def test_valor_invalido(self):
        """API-19 | Agregar una habilidad con valor negativo o texto | 400 y sin registros"""
        c = self.usuario("Ana", "ana@a.com")
        self.assertEqual(self.agregar(c, "ofrezco", "Diseño", "Logo", -5).status_code, 400)
        self.assertEqual(self.agregar(c, "ofrezco", "Diseño", "Logo", "abc").status_code, 400)
        self.assertEqual(len(self.consulta("SELECT * FROM habilidades")), 0)

    def test_categoria_y_tipo_invalidos(self):
        """API-20 | Enviar categoría o tipo inexistente | 400 con los campos señalados"""
        c = self.usuario("Ana", "ana@a.com")
        r = self.agregar(c, "ofrezco", "Inventada", "Algo", 1)
        self.assertEqual(r.status_code, 400)
        self.assertIn("categoria", self.json(r)["error"]["fields"])
        r = self.agregar(c, "presto", "Diseño", "Algo", 1)
        self.assertEqual(r.status_code, 400)
        self.assertIn("tipo", self.json(r)["error"]["fields"])

    def test_eliminar_propia(self):
        """API-21 | Eliminar una habilidad propia | 200 y desaparece del perfil"""
        c = self.usuario("Ana", "ana@a.com")
        self.agregar(c, "ofrezco", "Diseño", "Logo", 10)
        hid = self.id_habilidad("Logo")
        self.assertEqual(self.delete(c, f"/api/v1/me/skills/{hid}").status_code, 200)
        self.assertEqual(len(self.consulta("SELECT * FROM habilidades")), 0)

    def test_eliminar_ajena(self):
        """API-22 | Intentar eliminar la habilidad de otra cuenta | 403 y se conserva"""
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        self.agregar(ana, "ofrezco", "Diseño", "Logo", 10)
        hid = self.id_habilidad("Logo")
        self.assertEqual(self.delete(beto, f"/api/v1/me/skills/{hid}").status_code, 403)
        self.assertEqual(len(self.consulta("SELECT * FROM habilidades")), 1)

    def test_actualizar_perfil(self):
        """API-23 | Actualizar el nombre propio | 200 y el nuevo nombre se refleja en la sesión"""
        c = self.usuario("Ana", "ana@a.com")
        r = self.patch(c, "/api/v1/me", {"nombre": "Ana María"})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(self.json(r)["user"]["nombre"], "Ana María")
        self.assertEqual(
            self.json(self.get(c, "/api/v1/session"))["user"]["nombre"], "Ana María"
        )

    def test_actualizar_perfil_invalido(self):
        """API-24 | Actualizar el nombre a vacío | 400 y conserva el anterior"""
        c = self.usuario("Ana", "ana@a.com")
        self.assertEqual(self.patch(c, "/api/v1/me", {"nombre": "  "}).status_code, 400)
        self.assertEqual(self.consulta("SELECT nombre FROM usuarios")[0]["nombre"], "Ana")


class PruebasMatchingApi(ApiBase):
    def test_palabras_clave(self):
        """API-25 | Extraer palabras clave con tildes y palabras vacías | Ignora tildes y 'clases'"""
        self.assertEqual(
            skillmatch.palabras_clave("Clases de Programación Avanzada"),
            {"programacion", "avanzada"},
        )

    def test_coincidencia_por_categoria(self):
        """API-26 | Un usuario busca una categoría que otro ofrece | Aparece en coincidencias"""
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        self.agregar(ana, "busco", "Diseño", "Logo")
        self.agregar(beto, "ofrezco", "Diseño", "Afiches", 20000)
        datos = self.json(self.get(ana, "/api/v1/matches"))
        self.assertEqual(datos["matches"][0]["otroNombre"], "Beto")

    def test_match_mutuo(self):
        """API-27 | Ambos ofrecen lo que el otro busca | Se marca mutuo"""
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        self.agregar(ana, "ofrezco", "Programación", "Python", 50000)
        self.agregar(ana, "busco", "Diseño", "Logo")
        self.agregar(beto, "ofrezco", "Diseño", "Logo y branding", 40000)
        self.agregar(beto, "busco", "Programación", "Aprender Python")
        match = self.json(self.get(ana, "/api/v1/matches"))["matches"][0]
        self.assertTrue(match["mutuo"])
        self.assertIn("Aprender Python", match["mutuoInfo"])

    def test_sin_coincidencias(self):
        """API-28 | No hay ofertas de la categoría buscada | Lista vacía válida"""
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        self.agregar(ana, "busco", "Música", "Guitarra")
        self.agregar(beto, "ofrezco", "Diseño", "Afiches", 20000)
        datos = self.json(self.get(ana, "/api/v1/matches"))
        self.assertEqual(datos["matches"], [])
        self.assertTrue(datos["tieneBusco"])

    def test_sin_habilidades_de_busqueda(self):
        """API-29 | Consultar coincidencias sin haber agregado búsquedas | tieneBusco falso"""
        ana = self.usuario("Ana", "ana@a.com")
        self.assertFalse(self.json(self.get(ana, "/api/v1/matches"))["tieneBusco"])

    def test_no_se_empareja_consigo_mismo(self):
        """API-30 | Ofrecer y buscar la misma categoría | No aparece consigo mismo"""
        ana = self.usuario("Ana", "ana@a.com")
        self.agregar(ana, "ofrezco", "Diseño", "Afiches", 20000)
        self.agregar(ana, "busco", "Diseño", "Logo")
        self.assertEqual(self.json(self.get(ana, "/api/v1/matches"))["matches"], [])

    def test_puntaje_y_detalle(self):
        """API-31 | Revisar una coincidencia | Puntaje de 0 a 100 y factores explicativos"""
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        self.agregar(ana, "busco", "Diseño", "Logo")
        self.agregar(beto, "ofrezco", "Diseño", "Logo y branding", 40000)
        match = self.json(self.get(ana, "/api/v1/matches"))["matches"][0]
        self.assertGreaterEqual(match["score"], 30)
        self.assertLessEqual(match["score"], 100)
        factores = {d["factor"] for d in match["detalle"]}
        self.assertIn("Misma categoría", factores)

    def test_filtros(self):
        """API-32 | Filtrar por categoría, mutuo y certificadas | Solo devuelve lo que cumple"""
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        caro = self.usuario("Caro", "caro@a.com")
        self.agregar(ana, "ofrezco", "Música", "Guitarra", 10000)
        self.agregar(ana, "busco", "Diseño", "Logo")
        self.agregar(ana, "busco", "Marketing", "Publicidad")
        self.agregar(beto, "ofrezco", "Diseño", "Afiches", 20000)
        self.agregar(beto, "busco", "Música", "Clases de guitarra")
        self.agregar(caro, "ofrezco", "Marketing", "Publicidad en redes", 20000)

        todo = self.json(self.get(ana, "/api/v1/matches"))["matches"]
        self.assertEqual({m["otroNombre"] for m in todo}, {"Beto", "Caro"})
        marketing = self.json(self.get(ana, "/api/v1/matches?categoria=Marketing"))
        self.assertEqual([m["otroNombre"] for m in marketing["matches"]], ["Caro"])
        mutuos = self.json(self.get(ana, "/api/v1/matches?solo_mutuo=1"))
        self.assertEqual([m["otroNombre"] for m in mutuos["matches"]], ["Beto"])
        certificadas = self.json(self.get(ana, "/api/v1/matches?solo_certificadas=1"))
        self.assertEqual(certificadas["matches"], [])
        invalida = self.json(self.get(ana, "/api/v1/matches?categoria=NoExiste"))
        self.assertEqual(len(invalida["matches"]), 2)

    def test_certificada_sube_en_la_lista(self):
        """API-33 | Dos ofertas iguales y solo una certificada | La certificada aparece primero"""
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        caro = self.usuario("Caro", "caro@a.com")
        self.agregar(ana, "busco", "Programación", "Clases de Python")
        self.agregar(beto, "ofrezco", "Programación", "Clases de Python", 30000)
        self.agregar(caro, "ofrezco", "Programación", "Clases de Python", 30000)
        hid_caro = self.consulta(
            "SELECT h.id FROM habilidades h JOIN usuarios u ON u.id = h.usuario_id "
            "WHERE u.nombre = 'Caro' AND h.nombre = 'Clases de Python'"
        )[0]["id"]
        conn = sqlite3.connect(self.ruta)
        with conn:
            conn.execute(
                "INSERT INTO certificaciones (habilidad_id, solicitante_id, nombre_habilidad, "
                "categoria, evidencia, estado) VALUES (?, 3, 'Clases de Python', "
                "'Programación', 'evidencia larga', 'aprobada')",
                (hid_caro,),
            )
        conn.close()
        matches = self.json(self.get(ana, "/api/v1/matches"))["matches"]
        self.assertEqual(matches[0]["otroNombre"], "Caro")
        self.assertTrue(matches[0]["habilidad"]["certificada"])

    def test_similitud_texto(self):
        """API-34 | Calcular similitud TF-IDF | 1 iguales, entre 0 y 1 relacionados, 0 sin relación"""
        docs = ["Clases de Python", "Aprender Java", "Afiches", "Guitarra"]
        self.assertAlmostEqual(
            skillmatch.similitud_texto("Clases de Python", "Clases de Python", docs), 1.0
        )
        relacionado = skillmatch.similitud_texto("Aprender Java", "Clases de Python", docs)
        self.assertTrue(0 < relacionado < 1)
        self.assertEqual(skillmatch.similitud_texto("Guitarra", "Afiches", docs), 0.0)

    def test_puntaje_y_valor_cercano(self):
        """API-35 | Probar el cálculo de puntaje y cercanía | Máximo 100, mínimo 30"""
        total, detalle = skillmatch.puntuar(1.0, True, True, 5, 1.0)
        self.assertEqual(total, 100)
        self.assertEqual(sum(p for _, p in detalle), 100)
        self.assertEqual(skillmatch.puntuar(0.0, False, False, 0, 0.0)[0], 30)
        self.assertEqual(skillmatch.cercania_valor(40000, [40000]), 1.0)
        self.assertEqual(skillmatch.cercania_valor(40000, []), 0.0)


class PruebasAcuerdosApi(ApiBase):
    def preparar(self):
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        self.agregar(ana, "ofrezco", "Programación", "Clases de Python", 50000)
        self.agregar(beto, "ofrezco", "Diseño", "Logo y branding", 40000)
        return ana, beto, self.id_habilidad("Clases de Python"), self.id_habilidad("Logo y branding")

    def test_calculo_diferencia(self):
        """API-36 | Calcular la diferencia de valor | Positiva, negativa o cero"""
        self.assertEqual(skillmatch.calcular_diferencia(50000, 40000)[0], 10000)
        self.assertEqual(skillmatch.calcular_diferencia(30000, 45000)[0], -15000)
        self.assertEqual(skillmatch.calcular_diferencia(20000, 20000)[0], 0)
        self.assertIn("equilibrado", skillmatch.calcular_diferencia(20000, 20000)[1])

    def test_vista_previa(self):
        """API-37 | Calcular un acuerdo antes de enviarlo | Muestra a quién compensa y con cuánto"""
        ana, beto, py, logo = self.preparar()
        datos = self.json(
            self.get(ana, f"/api/v1/agreements/new?habilidad_id={logo}&mi_habilidad_id={py}")
        )
        self.assertEqual(datos["oferta"]["nombre"], "Logo y branding")
        self.assertEqual(datos["seleccion"]["diferencia"], 10000)
        self.assertIn("te compensa con $10000", datos["seleccion"]["resultado"])
        self.assertEqual(len(datos["misHabilidades"]), 1)
        self.assertIsNone(datos["reputacion"])

    def test_vista_previa_sin_seleccion(self):
        """API-38 | Abrir la vista previa sin elegir habilidad propia | Selección nula"""
        ana, beto, py, logo = self.preparar()
        datos = self.json(self.get(ana, f"/api/v1/agreements/new?habilidad_id={logo}"))
        self.assertIsNone(datos["seleccion"])
        self.assertEqual(len(datos["misHabilidades"]), 1)

    def test_proponer_acuerdo(self):
        """API-39 | Enviar una propuesta | 201 con estado propuesto y nombres instantánea"""
        ana, beto, py, logo = self.preparar()
        r = self.post(
            ana, "/api/v1/agreements",
            {"habilidadId": logo, "miHabilidadId": py},
        )
        self.assertEqual(r.status_code, 201)
        acuerdo = self.json(r)["agreement"]
        self.assertEqual(acuerdo["estado"], "propuesto")
        self.assertEqual(self.consulta("SELECT estado FROM acuerdos")[0]["estado"], "propuesto")

    def test_sin_habilidad_propia(self):
        """API-40 | Proponer sin elegir habilidad propia | 400 y sin acuerdo"""
        ana, beto, py, logo = self.preparar()
        r = self.post(ana, "/api/v1/agreements", {"habilidadId": logo})
        self.assertEqual(r.status_code, 400)
        self.assertEqual(len(self.consulta("SELECT * FROM acuerdos")), 0)

    def test_habilidad_propia_no_disponible(self):
        """API-41 | Proponer sobre una habilidad propia | 404 y sin acuerdo"""
        ana, beto, py, logo = self.preparar()
        r = self.get(ana, f"/api/v1/agreements/new?habilidad_id={py}")
        self.assertEqual(r.status_code, 404)
        self.assertIn("no está disponible", self.json(r)["error"]["message"])

    def test_propuesta_duplicada(self):
        """API-42 | Enviar dos veces la misma propuesta pendiente | 409 y un solo acuerdo"""
        ana, beto, py, logo = self.preparar()
        self.post(ana, "/api/v1/agreements", {"habilidadId": logo, "miHabilidadId": py})
        r = self.post(ana, "/api/v1/agreements", {"habilidadId": logo, "miHabilidadId": py})
        self.assertEqual(r.status_code, 409)
        self.assertEqual(len(self.consulta("SELECT * FROM acuerdos")), 1)

    def test_receptor_acepta(self):
        """API-43 | El receptor acepta la propuesta | Estado aceptado"""
        ana, beto, py, logo = self.preparar()
        self.post(ana, "/api/v1/agreements", {"habilidadId": logo, "miHabilidadId": py})
        r = self.post(beto, "/api/v1/agreements/1/respond", {"accion": "aceptado"})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(self.consulta("SELECT estado FROM acuerdos")[0]["estado"], "aceptado")

    def test_proponente_no_responde(self):
        """API-44 | Quien envió la propuesta intenta aceptarla | 403 y sigue propuesto"""
        ana, beto, py, logo = self.preparar()
        self.post(ana, "/api/v1/agreements", {"habilidadId": logo, "miHabilidadId": py})
        r = self.post(ana, "/api/v1/agreements/1/respond", {"accion": "aceptado"})
        self.assertEqual(r.status_code, 403)
        self.assertEqual(self.consulta("SELECT estado FROM acuerdos")[0]["estado"], "propuesto")

    def test_no_responder_dos_veces(self):
        """API-45 | Responder una propuesta ya aceptada | 409 y conserva la decisión"""
        ana, beto, py, logo = self.preparar()
        self.post(ana, "/api/v1/agreements", {"habilidadId": logo, "miHabilidadId": py})
        self.post(beto, "/api/v1/agreements/1/respond", {"accion": "aceptado"})
        r = self.post(beto, "/api/v1/agreements/1/respond", {"accion": "rechazado"})
        self.assertEqual(r.status_code, 409)
        self.assertEqual(self.consulta("SELECT estado FROM acuerdos")[0]["estado"], "aceptado")

    def test_accion_invalida(self):
        """API-46 | Responder con una acción desconocida | 400 y sin cambios"""
        ana, beto, py, logo = self.preparar()
        self.post(ana, "/api/v1/agreements", {"habilidadId": logo, "miHabilidadId": py})
        r = self.post(beto, "/api/v1/agreements/1/respond", {"accion": "quizas"})
        self.assertEqual(r.status_code, 400)
        self.assertEqual(self.consulta("SELECT estado FROM acuerdos")[0]["estado"], "propuesto")

    def test_acuerdos_privados(self):
        """API-47 | Un tercero intenta ver o responder un acuerdo | No lo ve y recibe 403"""
        ana, beto, py, logo = self.preparar()
        self.post(ana, "/api/v1/agreements", {"habilidadId": logo, "miHabilidadId": py})
        caro = self.usuario("Caro", "caro@a.com")
        self.assertEqual(self.json(self.get(caro, "/api/v1/agreements"))["agreements"], [])
        r = self.post(caro, "/api/v1/agreements/1/respond", {"accion": "aceptado"})
        self.assertEqual(r.status_code, 403)
        self.assertEqual(self.consulta("SELECT estado FROM acuerdos")[0]["estado"], "propuesto")

    def test_listado_por_perspectiva(self):
        """API-48 | Revisar el mismo acuerdo desde cada participante | Nombres y diferencia desde su punto de vista"""
        ana, beto, py, logo = self.preparar()
        self.post(ana, "/api/v1/agreements", {"habilidadId": logo, "miHabilidadId": py})
        de_ana = self.json(self.get(ana, "/api/v1/agreements"))["agreements"][0]
        de_beto = self.json(self.get(beto, "/api/v1/agreements"))["agreements"][0]
        self.assertTrue(de_ana["soyProponente"])
        self.assertFalse(de_beto["soyProponente"])
        self.assertEqual(de_ana["otroNombre"], "Beto")
        self.assertEqual(de_beto["otroNombre"], "Ana")
        self.assertIn("te compensa con $10000", de_ana["resultado"])
        self.assertIn("Tú compensas con $10000", de_beto["resultado"])


class PruebasCalificacionesApi(ApiBase):
    def aceptado(self, a, b, hab_a, val_a, hab_b, val_b, cat_a="Programación", cat_b="Diseño"):
        self.agregar(a, "ofrezco", cat_a, hab_a, val_a)
        self.agregar(b, "ofrezco", cat_b, hab_b, val_b)
        self.post(a, "/api/v1/agreements", {
            "habilidadId": self.id_habilidad(hab_b),
            "miHabilidadId": self.id_habilidad(hab_a),
        })
        acuerdo_id = self.consulta("SELECT MAX(id) AS m FROM acuerdos")[0]["m"]
        self.post(b, f"/api/v1/agreements/{acuerdo_id}/respond", {"accion": "aceptado"})
        return acuerdo_id

    def calificar(self, c, acuerdo_id, puntuacion, comentario=""):
        return self.post(
            c, f"/api/v1/agreements/{acuerdo_id}/rating",
            {"puntuacion": puntuacion, "comentario": comentario},
        )

    def test_calificar_acuerdo_aceptado(self):
        """API-49 | Calificar tras un acuerdo aceptado | 201 y calificación guardada"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        ac = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        r = self.calificar(ana, ac, 5, "Excelente trabajo")
        self.assertEqual(r.status_code, 201)
        fila = self.consulta("SELECT * FROM calificaciones")[0]
        self.assertEqual((fila["puntuacion"], fila["comentario"]), (5, "Excelente trabajo"))

    def test_no_calificar_propuesta_pendiente(self):
        """API-50 | Calificar un acuerdo no aceptado | 404 y sin calificación"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        self.agregar(ana, "ofrezco", "Programación", "Clases de Python", 50000)
        self.agregar(beto, "ofrezco", "Diseño", "Logo y branding", 40000)
        self.post(ana, "/api/v1/agreements", {
            "habilidadId": self.id_habilidad("Logo y branding"),
            "miHabilidadId": self.id_habilidad("Clases de Python"),
        })
        self.assertEqual(self.calificar(ana, 1, 5).status_code, 404)
        self.assertEqual(len(self.consulta("SELECT * FROM calificaciones")), 0)

    def test_no_calificar_dos_veces(self):
        """API-51 | Calificar dos veces el mismo intercambio | 409 y una sola fila"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        ac = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        self.calificar(ana, ac, 5)
        self.assertEqual(self.calificar(ana, ac, 1).status_code, 409)
        self.assertEqual(len(self.consulta("SELECT * FROM calificaciones")), 1)

    def test_ambos_pueden_calificarse(self):
        """API-52 | Cada participante califica al otro | Dos calificaciones"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        ac = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        self.assertEqual(self.calificar(ana, ac, 5).status_code, 201)
        self.assertEqual(self.calificar(beto, ac, 4).status_code, 201)
        self.assertEqual(len(self.consulta("SELECT * FROM calificaciones")), 2)

    def test_tercero_no_califica(self):
        """API-53 | Un ajeno intenta calificar | 404 y sin calificación"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        ac = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        caro = self.usuario("Caro", "caro@a.com")
        self.assertEqual(self.calificar(caro, ac, 5).status_code, 404)
        self.assertEqual(len(self.consulta("SELECT * FROM calificaciones")), 0)

    def test_puntuacion_invalida(self):
        """API-54 | Enviar puntuación fuera de rango o texto | 400 y sin calificación"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        ac = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        for mala in ("0", "6", "-1", "abc", ""):
            self.assertEqual(self.calificar(ana, ac, mala).status_code, 400, mala)
        self.assertEqual(len(self.consulta("SELECT * FROM calificaciones")), 0)

    def test_comentario_largo(self):
        """API-55 | Enviar un comentario de más de 300 caracteres | 400 y sin calificación"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        ac = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        r = self.calificar(ana, ac, 5, "x" * 301)
        self.assertEqual(r.status_code, 400)
        self.assertIn("comentario", self.json(r)["error"]["fields"])
        self.assertEqual(len(self.consulta("SELECT * FROM calificaciones")), 0)

    def test_promedio_de_reputacion(self):
        """API-56 | Recibir dos calificaciones (5 y 4) | Promedio 4.5 visible en perfil y coincidencias"""
        ana, beto, caro = (
            self.usuario("Ana", "ana@a.com"),
            self.usuario("Beto", "beto@a.com"),
            self.usuario("Caro", "caro@a.com"),
        )
        ac1 = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        ac2 = self.aceptado(caro, beto, "Clases de Java", 30000, "Afiches", 20000)
        self.calificar(ana, ac1, 5)
        self.calificar(caro, ac2, 4)
        perfil = self.json(self.get(beto, "/api/v1/me"))
        self.assertEqual(perfil["reputacion"], {"promedio": 4.5, "cantidad": 2})
        dani = self.usuario("Dani", "dani@a.com")
        self.agregar(dani, "busco", "Diseño", "Logo")
        match = self.json(self.get(dani, "/api/v1/matches"))["matches"][0]
        self.assertEqual(match["reputacion"], {"promedio": 4.5, "cantidad": 2})

    def test_calificacion_recibida_visible(self):
        """API-57 | El calificado revisa sus calificaciones | Ve puntuación y comentario"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        ac = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        self.calificar(ana, ac, 5, "Muy puntual")
        datos = self.json(self.get(beto, "/api/v1/ratings"))
        self.assertEqual(datos["recibidas"][0]["comentario"], "Muy puntual")
        self.assertEqual(datos["recibidas"][0]["deNombre"], "Ana")

    def test_pendientes_por_calificar(self):
        """API-58 | Un acuerdo aceptado sin calificar | Aparece como pendiente hasta calificarlo"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        ac = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        pendientes = self.json(self.get(ana, "/api/v1/ratings"))["pendientes"]
        self.assertEqual(pendientes[0]["acuerdoId"], ac)
        self.calificar(ana, ac, 5)
        self.assertEqual(self.json(self.get(ana, "/api/v1/ratings"))["pendientes"], [])

    def test_detalle_de_calificacion(self):
        """API-59 | Consultar la pantalla de calificación | Devuelve la otra persona y lo recibido"""
        ana, beto = self.usuario("Ana", "ana@a.com"), self.usuario("Beto", "beto@a.com")
        ac = self.aceptado(ana, beto, "Clases de Python", 50000, "Logo y branding", 40000)
        datos = self.json(self.get(ana, f"/api/v1/agreements/{ac}/rating"))
        self.assertEqual(datos["otroNombre"], "Beto")
        self.assertEqual(datos["recibo"], "Logo y branding")
        self.calificar(ana, ac, 5)
        self.assertEqual(self.get(ana, f"/api/v1/agreements/{ac}/rating").status_code, 409)


class PruebasCertificacionesApi(ApiBase):
    EVIDENCIA = "Curso universitario y tres proyectos publicados"

    def preparar(self):
        ana = self.usuario("Ana", "ana@a.com")
        self.agregar(ana, "ofrezco", "Programación", "Clases de Python", 50000)
        return ana, self.id_habilidad("Clases de Python")

    def solicitar(self, c, hab_id, evidencia=None):
        return self.post(
            c, "/api/v1/certifications",
            {"habilidadId": hab_id,
             "evidencia": self.EVIDENCIA if evidencia is None else evidencia},
        )

    def resolver(self, c, cert_id, accion, observacion=""):
        return self.post(
            c, f"/api/v1/certifications/{cert_id}/resolve",
            {"accion": accion, "observacion": observacion},
        )

    def estado(self, cert_id=1):
        return self.consulta("SELECT estado FROM certificaciones WHERE id = ?", (cert_id,))[0]["estado"]

    def test_solicitar_certificacion(self):
        """API-60 | Solicitar certificación con evidencia válida | 201 y estado pendiente"""
        ana, hid = self.preparar()
        r = self.solicitar(ana, hid)
        self.assertEqual(r.status_code, 201)
        self.assertEqual(self.estado(), "pendiente")
        panel = self.json(self.get(ana, "/api/v1/certifications"))
        self.assertEqual(panel["items"][0]["certificacion"]["estado"], "pendiente")

    def test_evidencia_corta_o_larga(self):
        """API-61 | Enviar evidencia fuera de 10 a 500 caracteres | 400 y sin solicitud"""
        ana, hid = self.preparar()
        self.assertEqual(self.solicitar(ana, hid, "corta").status_code, 400)
        self.assertEqual(self.solicitar(ana, hid, "x" * 501).status_code, 400)
        self.assertEqual(len(self.consulta("SELECT * FROM certificaciones")), 0)

    def test_solo_habilidades_propias_que_ofrece(self):
        """API-62 | Certificar una habilidad ajena o una que solo se busca | 404"""
        ana, hid = self.preparar()
        beto = self.usuario("Beto", "beto@a.com")
        self.agregar(beto, "busco", "Diseño", "Logo")
        self.assertEqual(self.solicitar(beto, hid).status_code, 404)
        self.assertEqual(self.solicitar(beto, self.id_habilidad("Logo")).status_code, 404)
        self.assertEqual(len(self.consulta("SELECT * FROM certificaciones")), 0)

    def test_no_duplicar_solicitud(self):
        """API-63 | Solicitar dos veces una habilidad en revisión | 409 y una sola solicitud"""
        ana, hid = self.preparar()
        self.solicitar(ana, hid)
        self.assertEqual(self.solicitar(ana, hid).status_code, 409)
        self.assertEqual(len(self.consulta("SELECT * FROM certificaciones")), 1)

    def test_usuario_normal_no_resuelve(self):
        """API-64 | Un usuario normal intenta resolver | 403 y sigue pendiente"""
        ana, hid = self.preparar()
        self.solicitar(ana, hid)
        beto = self.usuario("Beto", "beto@a.com")
        self.assertEqual(self.resolver(beto, 1, "aprobada").status_code, 403)
        self.assertEqual(self.estado(), "pendiente")

    def test_aprobar_certificacion(self):
        """API-65 | El certificador aprueba | La habilidad queda certificada en perfil y coincidencias"""
        ana, hid = self.preparar()
        self.solicitar(ana, hid)
        cert = self.certificador()
        r = self.resolver(cert, 1, "aprobada", "Portafolio verificado")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(self.estado(), "aprobada")
        perfil = self.json(self.get(ana, "/api/v1/me"))
        self.assertTrue(perfil["ofrezco"][0]["certificada"])
        dani = self.usuario("Dani", "dani@a.com")
        self.agregar(dani, "busco", "Programación", "Aprender Python")
        match = self.json(self.get(dani, "/api/v1/matches"))["matches"][0]
        self.assertTrue(match["habilidad"]["certificada"])

    def test_rechazar_y_volver_a_solicitar(self):
        """API-66 | Rechazar con observación y volver a solicitar | El solicitante ve la observación y puede reintentar"""
        ana, hid = self.preparar()
        self.solicitar(ana, hid)
        cert = self.certificador()
        self.resolver(cert, 1, "rechazada", "Falta evidencia de proyectos")
        panel = self.json(self.get(ana, "/api/v1/certifications"))
        self.assertEqual(panel["items"][0]["certificacion"]["observacion"],
                         "Falta evidencia de proyectos")
        self.assertEqual(self.solicitar(ana, hid).status_code, 201)
        self.assertEqual(len(self.consulta("SELECT * FROM certificaciones")), 2)

    def test_rechazo_sin_observacion(self):
        """API-67 | Rechazar sin observación | 400 y sigue pendiente"""
        ana, hid = self.preparar()
        self.solicitar(ana, hid)
        cert = self.certificador()
        self.assertEqual(self.resolver(cert, 1, "rechazada", "").status_code, 400)
        self.assertEqual(self.estado(), "pendiente")

    def test_certificador_no_se_certifica_a_si_mismo(self):
        """API-68 | Un certificador intenta aprobar su propia solicitud | 403 y sigue pendiente"""
        cert = self.certificador()
        self.agregar(cert, "ofrezco", "Diseño", "Logo", 10)
        self.solicitar(cert, self.id_habilidad("Logo"))
        cola = self.json(self.get(cert, "/api/v1/certifications"))
        self.assertEqual(cola["pending"], [])
        self.assertEqual(self.resolver(cert, 1, "aprobada").status_code, 403)
        self.assertEqual(self.estado(), "pendiente")

    def test_no_resolver_dos_veces(self):
        """API-69 | Resolver una solicitud ya aprobada | 409 y conserva la decisión"""
        ana, hid = self.preparar()
        self.solicitar(ana, hid)
        cert = self.certificador()
        self.resolver(cert, 1, "aprobada")
        self.assertEqual(self.resolver(cert, 1, "rechazada", "Cambio").status_code, 409)
        self.assertEqual(self.estado(), "aprobada")

    def test_cola_del_certificador(self):
        """API-70 | Revisar la cola del certificador | Pendientes con evidencia y luego historial"""
        ana, hid = self.preparar()
        self.solicitar(ana, hid)
        cert = self.certificador()
        cola = self.json(self.get(cert, "/api/v1/certifications"))
        self.assertEqual(cola["role"], "certificador")
        self.assertEqual(cola["pending"][0]["evidencia"], self.EVIDENCIA)
        self.resolver(cert, 1, "aprobada")
        cola = self.json(self.get(cert, "/api/v1/certifications"))
        self.assertEqual(cola["pending"], [])
        self.assertEqual(cola["resolved"][0]["estado"], "aprobada")

    def test_eliminar_habilidad_quita_solicitud_pendiente(self):
        """API-71 | Eliminar una habilidad con solicitud pendiente | También se elimina la solicitud"""
        ana, hid = self.preparar()
        self.solicitar(ana, hid)
        self.delete(ana, f"/api/v1/me/skills/{hid}")
        self.assertEqual(len(self.consulta("SELECT * FROM certificaciones")), 0)

    def test_asignar_certificador(self):
        """API-72 | Asignar certificador a un correo registrado o inexistente | Funciona solo con el registrado"""
        self.registrar(self.cliente(), "Ana", "ana@a.com")
        self.assertTrue(asignar_certificador.asignar("ANA@a.com"))
        self.assertEqual(self.consulta("SELECT rol FROM usuarios")[0]["rol"], "certificador")
        self.assertFalse(asignar_certificador.asignar("nadie@a.com"))


class PruebasSeguridadApi(ApiBase):
    def test_cabeceras_de_seguridad(self):
        """API-73 | Revisar cabeceras HTTP | Incluyen anti-clickjacking, sniffing y CSP"""
        r = self.get(self.cliente(), "/api/v1/session")
        self.assertEqual(r.headers["X-Frame-Options"], "DENY")
        self.assertEqual(r.headers["X-Content-Type-Options"], "nosniff")
        self.assertIn("default-src 'self'", r.headers["Content-Security-Policy"])

    def test_cookie_de_sesion_segura(self):
        """API-74 | Revisar la cookie al iniciar sesión | HttpOnly y SameSite=Lax"""
        c = self.cliente()
        self.registrar(c, "Ana", "ana@a.com")
        r = self.entrar(c, "ana@a.com")
        cookie = r.headers.get("Set-Cookie", "")
        self.assertIn("HttpOnly", cookie)
        self.assertIn("SameSite=Lax", cookie)

    def test_ruta_api_inexistente(self):
        """API-75 | Pedir una ruta de API no soportada | 404 JSON"""
        r = self.get(self.cliente(), "/api/v1/ruta-que-no-existe")
        self.assertEqual(r.status_code, 404)
        self.assertEqual(r.content_type, "application/json")
        self.assertIn("error", self.json(r))

    def test_metodo_no_permitido(self):
        """API-76 | Usar un método no permitido | 405 JSON"""
        c = self.usuario("Ana", "ana@a.com")
        r = self.get(c, "/api/v1/auth/login")
        self.assertEqual(r.status_code, 405)
        self.assertEqual(r.content_type, "application/json")

    def test_no_redirige_a_html(self):
        """API-77 | Pedir una operación protegida sin sesión | 401 JSON, sin redirección"""
        r = self.get(self.cliente(), "/api/v1/acuerdos")
        self.assertEqual(r.status_code, 404)  # ruta inexistente, no HTML
        r = self.get(self.cliente(), "/api/v1/me")
        self.assertEqual(r.status_code, 401)
        self.assertFalse(r.headers.get("Location"))


class PruebasPersistenciaApi(ApiBase):
    def test_ruta_sqlite_del_repositorio(self):
        """API-78 | Revisar la ruta SQLite configurada | instance/skillmatch.db del repositorio"""
        from pathlib import Path

        import backend
        from backend.config import DEFAULT_DB_PATH, REPO_ROOT

        self.assertEqual(Path(DEFAULT_DB_PATH), REPO_ROOT / "instance" / "skillmatch.db")
        self.assertFalse((Path(backend.__file__).resolve().parent / "instance").exists())

    def test_datos_demo_idempotente(self):
        """API-79 | Cargar datos demo dos veces | No duplica usuarios, acuerdos ni certificaciones"""
        import contextlib
        import io

        with contextlib.redirect_stdout(io.StringIO()):
            datos_demo.main()
            primero = [len(self.consulta(f"SELECT * FROM {t}")) for t in
                       ("usuarios", "habilidades", "acuerdos", "calificaciones", "certificaciones")]
            datos_demo.main()
        segundo = [len(self.consulta(f"SELECT * FROM {t}")) for t in
                   ("usuarios", "habilidades", "acuerdos", "calificaciones", "certificaciones")]
        self.assertEqual(primero, segundo)
        self.assertEqual(primero[0], 5)

    def test_base_preexistente_sin_segunda_base(self):
        """API-80 | Abrir la app sobre una base con datos | Lee los registros sin recrear la base"""
        conn = sqlite3.connect(self.ruta)
        with conn:
            conn.execute(
                "INSERT INTO usuarios (nombre, correo, password) VALUES (?, ?, ?)",
                ("Ana", "ana@a.com", "hash"),
            )
        conn.close()
        otra = create_app({"DB": self.ruta, "CSRF": False, "TESTING": True})
        with otra.app_context():
            init_db()
            conn_lectura = sqlite3.connect(self.ruta)
            try:
                filas = conn_lectura.execute("SELECT correo FROM usuarios").fetchall()
            finally:
                conn_lectura.close()
        self.assertEqual(filas, [("ana@a.com",)])
        self.assertTrue(os.path.exists(self.ruta))


class PruebasFlujoApi(ApiBase):
    def test_flujo_completo(self):
        """API-81 | Recorrer registro, match, acuerdo, calificación y certificación | Cada paso persiste"""
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        self.agregar(ana, "ofrezco", "Programación", "Clases de Python", 50000)
        self.agregar(ana, "busco", "Diseño", "Logo")
        self.agregar(beto, "ofrezco", "Diseño", "Logo y branding", 40000)
        self.agregar(beto, "busco", "Programación", "Aprender Python")

        match = self.json(self.get(ana, "/api/v1/matches"))["matches"][0]
        self.assertTrue(match["mutuo"])

        py, logo = self.id_habilidad("Clases de Python"), self.id_habilidad("Logo y branding")
        self.post(ana, "/api/v1/agreements", {"habilidadId": logo, "miHabilidadId": py})
        self.post(beto, "/api/v1/agreements/1/respond", {"accion": "aceptado"})
        self.post(ana, "/api/v1/agreements/1/rating", {"puntuacion": 5, "comentario": "Excelente"})
        self.post(beto, "/api/v1/agreements/1/rating", {"puntuacion": 4, "comentario": "Muy bien"})
        self.post(ana, "/api/v1/certifications", {
            "habilidadId": py, "evidencia": "Cinco años enseñando Python",
        })
        cert = self.certificador()
        self.post(cert, "/api/v1/certifications/1/resolve",
                  {"accion": "aprobada", "observacion": "Verificado"})

        self.assertEqual(self.consulta("SELECT estado FROM acuerdos")[0]["estado"], "aceptado")
        self.assertEqual(len(self.consulta("SELECT * FROM calificaciones")), 2)
        self.assertEqual(self.consulta("SELECT estado FROM certificaciones")[0]["estado"], "aprobada")
        perfil = self.json(self.get(ana, "/api/v1/me"))
        self.assertTrue(perfil["ofrezco"][0]["certificada"])
        self.assertEqual(perfil["reputacion"], {"promedio": 4.0, "cantidad": 1})

    def test_privacidad_del_perfil(self):
        """API-82 | Revisar el perfil de otra persona | Solo muestra datos propios"""
        ana = self.usuario("Ana", "ana@a.com")
        beto = self.usuario("Beto", "beto@a.com")
        self.agregar(ana, "ofrezco", "Diseño", "Habilidad secreta de Ana", 10)
        perfil = self.json(self.get(beto, "/api/v1/me"))
        self.assertEqual(perfil["ofrezco"], [])


if __name__ == "__main__":
    unittest.main()
