# Proposal

## Why

SkillMatch concentra las rutas HTTP, la lógica de negocio, el acceso a SQLite y las páginas Jinja2 en `app.py`, lo que hace difícil evolucionar la interfaz sin mezclar cambios de presentación y servidor. Separar una SPA en React del backend Flask conserva el stack Python existente y habilita una interfaz moderna con Material UI, manteniendo las funciones actuales y los datos locales.

## What Changes

- Convertir Flask en una API JSON versionada para cuentas, sesiones, perfiles, habilidades, coincidencias, acuerdos, certificaciones y calificaciones.
- Crear una aplicación frontend independiente con React, TypeScript, Vite y Material UI que sustituya las páginas Jinja2 y conserve los flujos actuales.
- Mantener SQLite, el esquema de datos y el comportamiento de negocio en el backend; conservar la base local sin exigir una migración de datos.
- Mantener autenticación basada en sesión y protección CSRF. Usar proxy de Vite en desarrollo y una ruta same-origin `/api` en producción como supuesto de integración.
- Añadir pruebas del contrato API, de componentes/flujo frontend y de integración de los flujos principales; actualizar instalación y documentación.

## Capabilities

### New Capabilities
- `skillmatch-api`: API JSON para autenticación y los flujos de negocio existentes, conservando persistencia, validaciones y controles de acceso.
- `skillmatch-web-client`: SPA React con Material UI que permite completar los flujos existentes mediante la API.

### Modified Capabilities
- Ninguna. El proyecto no tiene especificaciones existentes; las nuevas capacidades documentarán el contrato de la arquitectura separada.

## Impact

- Backend: `app.py`, actualmente responsable de rutas, renderizado, lógica y SQLite; `requirements.txt`; pruebas `tests/test_skillmatch.py` y scripts de datos.
- Frontend: nuevo paquete con configuración Vite/TypeScript, pantallas, componentes Material UI, navegación y cliente HTTP.
- Persistencia: `instance/skillmatch.db`; se preservará su esquema y contenido.
- Documentación: `README.md` y `docs/Manual_Tecnico_SkillMatch.docx`.
- Supuestos: la API usa prefijo `/api/v1`; el flujo de sesión/cookie actual se conserva y la integración de producción enruta el frontend y `/api` bajo el mismo origen. No se selecciona un proveedor de hosting ni se introduce otro framework de backend.
