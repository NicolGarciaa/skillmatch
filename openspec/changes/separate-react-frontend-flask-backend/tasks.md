# Tasks

## 1. Modularizar Flask sin alterar el comportamiento

- [x] 1.1 Introducir la fábrica de aplicación y un paquete backend por responsabilidades, conservando `app.py` como fachada de compatibilidad; verificar que las pruebas actuales y los scripts de demostración/administración puedan importar y arrancar la app.
- [x] 1.2 Separar adaptadores HTTP, servicios de dominio y acceso SQLite manteniendo reglas, consultas parametrizadas y transacciones; verificar con las pruebas existentes de usuarios, matching, acuerdos, certificaciones y calificaciones.
- [x] 1.3 Fijar la ruta SQLite en el `instance/skillmatch.db` del repositorio y conservar el esquema actual; verificar que la app abre una base preexistente y que una prueba de persistencia lee registros existentes sin crear una segunda base.

## 2. Crear la API JSON

- [x] 2.1 Añadir el Blueprint `/api/v1`, serialización de errores, bootstrap de sesión y manejo de CSRF por encabezado; verificar con pruebas API que sesión anónima, 401, errores JSON y POST sin token producen el estado esperado sin mutar datos.
- [x] 2.2 Exponer cuentas, perfiles, habilidades, coincidencias, acuerdos, certificaciones y calificaciones sobre los servicios del backend; verificar con pruebas de integración las validaciones, permisos, filtros, puntajes, estados y duplicados definidos en `specs/skillmatch-api/spec.md`.
- [x] 2.3 Documentar recursos, formatos de solicitud/respuesta, errores, sesión y CSRF en README/manual técnico; verificar los ejemplos contra el contrato implementado y mantener Flask/SQLite como las dependencias backend.

## 3. Construir la aplicación React

- [x] 3.1 Crear `frontend/` con Vite, React, TypeScript y Material UI, tema común, rutas SPA y cliente HTTP con sesión/CSRF; verificar instalación reproducible desde lockfile, compilación de producción y recarga directa de rutas.
- [x] 3.2 Migrar registro, login, sesión, perfil y gestión de habilidades; verificar pruebas de interfaz para validación, errores de API, expiración de sesión y actualización visible de datos.
- [x] 3.3 Migrar coincidencias, filtros, desglose de puntaje, propuesta/respuesta de acuerdos y calificaciones; verificar pruebas de flujo con datos de ejemplo y preservar los resultados calculados por el backend.
- [x] 3.4 Migrar solicitud/revisión de certificaciones y vistas por rol; verificar que un certificador pueda resolver solicitudes ajenas y que un usuario normal no vea ni ejecute acciones de certificador.
- [x] 3.5 Aplicar layout responsivo, accesibilidad de teclado, estados de carga/error/vacío y componentes Material UI coherentes; verificar navegación móvil y por teclado en las páginas de la SPA.

## 4. Integrar, hacer el corte y documentar

- [x] 4.1 Configurar proxy de Vite para `/api` y fallback SPA para rutas humanas, manteniendo la API bajo `/api/v1`; verificar cookie de sesión, CSRF y recarga directa en rutas como `/perfil` y `/matches` sin colisión con endpoints.
- [x] 4.2 Cambiar el arranque normal al cliente React, retirar vistas Jinja y código exclusivamente de presentación una vez migradas todas las pantallas; verificar que no queden rutas HTML duplicadas ni se altere el contrato API.
- [x] 4.3 Actualizar README y manual técnico con instalaciones separadas Python/Node, comandos Windows, ejecución local, configuración de producción same-origin y estrategia de rollback; verificar los pasos documentados en una instalación limpia.
- [x] 4.4 Ejecutar verificación integral de registro a calificación y certificación con SQLite existente, incluyendo pruebas backend, build frontend y flujo de navegador; verificar que los datos anteriores permanecen disponibles y que los flujos funcionales coinciden con las especificaciones.
