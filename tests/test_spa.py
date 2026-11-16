"""Pruebas de entrega de la SPA y convivencia con la API.

Ejecutar desde la carpeta del proyecto, con el entorno virtual activado:
    python -m unittest tests.test_spa -v
"""
import os
import tempfile
import unittest
from pathlib import Path

from backend import create_app
from backend.db import init_db


class SpaBase(unittest.TestCase):
    def setUp(self):
        self.dir_temporal = tempfile.TemporaryDirectory()
        self.dist = Path(self.dir_temporal.name)
        (self.dist / "assets").mkdir()
        (self.dist / "index.html").write_text(
            '<!doctype html><html lang="es"><body><div id="root"></div></body></html>',
            encoding="utf-8",
        )
        (self.dist / "assets" / "app.js").write_text("console.log('ok');", encoding="utf-8")

        descriptor, self.ruta_db = tempfile.mkstemp(suffix=".db")
        os.close(descriptor)
        self.app = create_app(
            {
                "DB": self.ruta_db,
                "SPA_DIST": str(self.dist),
                "CSRF": False,
                "TESTING": True,
            }
        )
        with self.app.app_context():
            init_db()
        self.cliente = self.app.test_client()

    def tearDown(self):
        self.dir_temporal.cleanup()
        os.remove(self.ruta_db)


class PruebasSpa(SpaBase):
    def test_raiz_entrega_el_indice(self):
        """SPA-01 | Abrir la raíz | Devuelve el index del cliente React"""
        respuesta = self.cliente.get("/")
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.content_type, "text/html; charset=utf-8")
        self.assertIn(b'id="root"', respuesta.data)
        self.assertIn("no-cache", respuesta.headers["Cache-Control"])

    def test_rutas_humanas_recargan_directamente(self):
        """SPA-02 | Recargar rutas humanas | Todas devuelven el índice, no 404"""
        for ruta in ("/perfil", "/matches", "/acuerdo/8", "/calificaciones"):
            with self.subTest(ruta=ruta):
                respuesta = self.cliente.get(ruta)
                self.assertEqual(respuesta.status_code, 200)
                self.assertIn(b'id="root"', respuesta.data)

    def test_assets_reales_se_entregan_con_cache(self):
        """SPA-03 | Pedir un asset compilado | Devuelve el archivo con cache inmutable"""
        respuesta = self.cliente.get("/assets/app.js")
        try:
            self.assertEqual(respuesta.status_code, 200)
            self.assertEqual(respuesta.data, b"console.log('ok');")
            self.assertIn("immutable", respuesta.headers["Cache-Control"])
        finally:
            respuesta.close()

    def test_asset_inexistente_no_devuelve_indice(self):
        """SPA-04 | Pedir un asset con hash antiguo | 404 en lugar del índice"""
        respuesta = self.cliente.get("/assets/viejo-123.js")
        self.assertEqual(respuesta.status_code, 404)
        self.assertNotIn(b'id="root"', respuesta.data)

    def test_api_inexistente_sigue_siendo_json(self):
        """SPA-05 | Pedir una ruta API inexistente con SPA activa | 404 JSON"""
        respuesta = self.cliente.get("/api/v1/ruta-que-no-existe")
        self.assertEqual(respuesta.status_code, 404)
        self.assertEqual(respuesta.content_type, "application/json")
        self.assertIn("error", respuesta.get_json())

    def test_api_sin_version_no_se_confunde_con_spa(self):
        """SPA-06 | Pedir /api | 404 JSON, nunca index.html"""
        respuesta = self.cliente.get("/api")
        self.assertEqual(respuesta.status_code, 404)
        self.assertEqual(respuesta.content_type, "application/json")

    def test_sesion_y_csrf_conviven_con_el_fallback(self):
        """SPA-07 | Iniciar sesión y recargar /perfil | Cookie, CSRF y SPA conviven"""
        self.app.config["CSRF"] = True
        token = self.cliente.get("/api/v1/session").get_json()["csrfToken"]
        registro = self.cliente.post(
            "/api/v1/auth/register",
            json={"nombre": "Ana", "correo": "ana@a.com", "password": "123456"},
            headers={"X-CSRF-Token": token},
        )
        self.assertEqual(registro.status_code, 201)
        token = self.cliente.get("/api/v1/session").get_json()["csrfToken"]
        acceso = self.cliente.post(
            "/api/v1/auth/login",
            json={"correo": "ana@a.com", "password": "123456"},
            headers={"X-CSRF-Token": token},
        )
        self.assertEqual(acceso.status_code, 200)
        self.assertIn("HttpOnly", acceso.headers.get("Set-Cookie", ""))

        recarga = self.cliente.get("/perfil")
        self.assertEqual(recarga.status_code, 200)
        self.assertIn(b'id="root"', recarga.data)
        self.assertTrue(
            self.cliente.get("/api/v1/session").get_json()["authenticated"]
        )


class PruebasSpaSinBuild(unittest.TestCase):
    def test_avisa_cuando_falta_el_build(self):
        """SPA-08 | Abrir la raíz sin frontend/dist | 503 con instrucción de compilación"""
        descriptor, ruta_db = tempfile.mkstemp(suffix=".db")
        os.close(descriptor)
        try:
            with tempfile.TemporaryDirectory() as vacio:
                app = create_app(
                    {
                        "DB": ruta_db,
                        "SPA_DIST": vacio,
                        "CSRF": False,
                        "TESTING": True,
                    }
                )
                with app.app_context():
                    init_db()
                respuesta = app.test_client().get("/")
                self.assertEqual(respuesta.status_code, 503)
                self.assertIn(b"npm run build", respuesta.data)
        finally:
            os.remove(ruta_db)
