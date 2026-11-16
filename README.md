# SkillMatch

**Conectando talentos, impulsando proyectos.**

SkillMatch es una plataforma web de intercambio de habilidades y servicios profesionales. Cada persona publica lo que ofrece y lo que busca, el sistema encuentra coincidencias y calcula una compensación calculada y transparente cuando las habilidades intercambiadas no tienen el mismo valor.

Proyecto Integrador de Área (PIA) — Fundación Universitaria INPAHU (UNINPAHU), Facultad de Ingeniería, sexto semestre. Desarrollado de forma individual dentro del semillero Club de Programación.

## Estado del proyecto

MVP funcional. El cliente web es una aplicación React independiente y el backend Flask expone los mismos flujos como API JSON bajo `/api/v1`. La base SQLite, el esquema y las reglas de negocio se conservan.

### Funcionalidades implementadas

- **Registro e inicio de sesión** de usuarios, con contraseñas almacenadas de forma segura (hash).
- **Perfil con habilidades:** cada usuario registra las habilidades que ofrece y las que busca, con categoría y valor aproximado en pesos.
- **Coincidencias (matching):** muestra quién ofrece algo de la misma categoría que lo que el usuario busca y calcula una **compatibilidad de 0 a 100 %** que suma categoría, similitud de texto (TF-IDF con coseno y términos relacionados), match mutuo, certificación, reputación y cercanía de valor. Se puede filtrar por categoría, match mutuo y habilidades certificadas.
- **Acuerdos económicos:** el usuario elige qué ofrece a cambio, el sistema calcula la diferencia de valor y se envía una propuesta. Quien la recibe puede aceptarla o rechazarla.
- **Calificaciones y comentarios:** tras un acuerdo aceptado, cada persona puede calificar a la otra (1 a 5 estrellas y un comentario, una vez por intercambio). El promedio se muestra en el perfil, en las coincidencias y al proponer un acuerdo.
- **Certificación de habilidades (versión simplificada):** el usuario solicita certificar una habilidad que ofrece, con una evidencia escrita; un usuario con rol *certificador* revisa la evidencia y la aprueba o la rechaza con una observación. Las habilidades aprobadas muestran la etiqueta **Certificada** en el perfil, las coincidencias y los acuerdos.

### Identidad visual y página de inicio

El tema de `frontend/src/theme.ts` es la única fuente de color, radio y sombra de la interfaz: primario `#1F4E79`, primario oscuro `#163A59`, acento `#2E7D32`, fondo `#F4F6FA`, superficie `#FFFFFF`, texto `#111827`, texto secundario `#4B5563` y divisor `#E5E7EB`. Las tarjetas usan un radio de 16 px y los botones y campos, de 12 px; ningún componente declara un color literal.

La página de inicio (`frontend/src/pages/Inicio.tsx`) se compone de cuatro bloques:

1. **Hero en dos columnas**: el texto ocupa el 55 % del ancho y la ilustración el 45 %, y se apilan en una sola columna por debajo de 900 px. El degradado se lee del tema (`theme.paletaMarca.degradado`), no de la página.
2. **Carrusel de cuatro diapositivas**, cargado bajo demanda con `React.lazy` para no entrar en el fragmento inicial: avanza cada 6 s, se pausa al pasar el puntero o al enfocar y se detiene de forma definitiva cuando alguien usa sus flechas o indicadores. Con `prefers-reduced-motion: reduce` no avanza ni anima.
3. **Cómo funciona**: cuatro tarjetas con ícono que pasan de 4 a 2 a 1 columnas (1200 px y 600 px).
4. **Franja de métricas** con las cifras reales del proyecto.

#### Cómo recalcular las cifras de la franja

La franja nunca estima: cada cifra se cuenta y se copia en la constante `METRICAS` de `frontend/src/pages/Inicio.tsx`.

| Cifra | Comando con el que se recalcula |
| --- | --- |
| Pruebas del backend | `.venv\Scripts\python.exe -m unittest discover -s tests` (el total aparece en la línea `Ran N tests`) |
| Pruebas del frontend | `cd frontend` y `npm test` (el total aparece en la línea `Tests`) |
| Rutas de `/api/v1` | Contar los decoradores `@bp.get(...)`, `@bp.post(...)`, `@bp.put(...)`, `@bp.patch(...)` y `@bp.delete(...)` de `backend/api/*.py` |

Después de actualizar las cifras hay que volver a ejecutar `npm test` en `frontend/`: la prueba `src/pages/Inicio.test.tsx` contrasta la cifra de rutas con el backend real y falla si dejan de coincidir.

### Fuera del alcance de esta fase

- Pagos con dinero real.
- Validaciones legales o notariales externas.
- Verificación automática de documentos o títulos (la evidencia es texto que revisa un certificador).
- Modelo de Machine Learning entrenado para el matching (el actual usa similitud de texto TF-IDF y reglas ponderadas).

## Tecnologías

- **Backend:** Python 3, Flask 3, SQLite, sesión por cookie y CSRF.
- **Frontend:** React 19, TypeScript, Vite 7, Material UI 7, Emotion y React Router 7.
- **Pruebas:** `unittest` en Python, Vitest y Testing Library en el cliente.
- Git y GitHub.

## Requisitos

- Python 3.11 o superior (probado con 3.13).
- Node.js 20.19 o superior (se recomienda una versión LTS; probado con Node 26) y npm.
- Git o GitHub Desktop.

## Instalación (Windows)

1. Clona el repositorio y entra a la carpeta:

   ```powershell
   git clone https://github.com/NicolGarciaa/skillmatch.git
   cd skillmatch
   ```

2. Crea y activa el entorno virtual de Python:

   ```powershell
   python -m venv .venv
   .venv\Scripts\activate
   ```

3. Instala las dependencias del backend:

   ```powershell
   pip install -r requirements.txt
   ```

4. Instala las dependencias del frontend desde el lockfile:

   ```powershell
   cd frontend
   npm ci
   cd ..
   ```

## Ejecución local (dos terminales)

El desarrollo usa dos servidores y un proxy de Vite para mantener un solo origen
en el navegador.

**Terminal 1 — API Flask:**

```powershell
.venv\Scripts\python.exe app.py
```

Queda escuchando en `http://127.0.0.1:5000`.

**Terminal 2 — cliente React:**

```powershell
cd frontend
npm run dev -- --host 127.0.0.1
```

Abre `http://127.0.0.1:5173`. Vite reenvía `/api` a `http://127.0.0.1:5000`,
así que la cookie de sesión y el token CSRF funcionan sin CORS.

La base de datos (`instance/skillmatch.db`) se crea automáticamente la primera vez que se ejecuta la aplicación.

## Build y ejecución en producción (mismo origen)

1. Compila el cliente:

   ```powershell
   cd frontend
   npm run build
   cd ..
   ```

   El resultado queda en `frontend/dist/`.

2. Configura el entorno de producción. `SKILLMATCH_SECRET` es obligatorio y
   `SKILLMATCH_SECURE_COOKIES=1` solo debe activarse cuando se use HTTPS:

   ```powershell
   $env:SKILLMATCH_ENV = "production"
   $env:SKILLMATCH_SECRET = "una-clave-larga-y-aleatoria"
   $env:SKILLMATCH_SECURE_COOKIES = "1"
   ```

3. Inicia el backend:

   ```powershell
   .venv\Scripts\python.exe app.py
   ```

   Flask sirve el `index.html` de React en las rutas humanas (`/perfil`,
   `/matches`, `/acuerdo/8`, etc.) y conserva `/api/v1` como API JSON. Recargar
   directamente una ruta de la SPA no devuelve 404.

Para un despliegue real se recomienda ejecutar la aplicación con un servidor
WSGI (por ejemplo, `waitress-serve --listen=127.0.0.1:5000 --call backend:create_app`
en Windows) detrás de HTTPS. También es válido servir `frontend/dist/` como
estático en la raíz y redirigir `/api` al backend Flask, siempre bajo el mismo
origen. No uses `python app.py` como servidor público: el servidor integrado de
Flask es solo para desarrollo y verificación local.

## Datos de demostración

Para cargar usuarios, habilidades e intercambios con calificaciones de ejemplo (contraseña de todos: `demo1234`):

```powershell
.venv\Scripts\python.exe datos_demo.py
```

## Certificadores

Los usuarios nuevos se registran con el rol normal. Para convertir a un usuario ya registrado en certificador (acción administrativa, desde la consola):

```powershell
.venv\Scripts\python.exe asignar_certificador.py correo@ejemplo.com
```

La persona debe cerrar sesión y volver a entrar. Los datos de demostración incluyen la cuenta `certificador@demo.com` (contraseña `demo1234`).

## API JSON

El backend expone los flujos de SkillMatch bajo `/api/v1` con respuestas JSON,
sesión por cookie y token CSRF en el encabezado `X-CSRF-Token`. El contrato
completo (recursos, ejemplos, errores y flujo de sesión) está en
[`docs/API.md`](docs/API.md).

```powershell
# Estado de sesión y token CSRF
Invoke-RestMethod http://127.0.0.1:5000/api/v1/session
```

La base SQLite (`instance/skillmatch.db`), el esquema y las reglas de negocio se
conservan; la API es un adaptador sobre los mismos servicios y datos.

### Compatibilidad del cliente React

El cliente de `frontend/` consume solo los endpoints existentes, con los mismos
parámetros y cuerpos que ya documenta [`docs/API.md`](docs/API.md):

| Recurso | Peticiones del cliente |
| --- | --- |
| Sesión | `GET /session`, `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` |
| Perfil | `GET /me`, `PATCH /me`, `POST /me/skills`, `DELETE /me/skills/<id>` |
| Coincidencias | `GET /matches?categoria&solo_mutuo&solo_certificadas` |
| Acuerdos | `GET /agreements`, `GET /agreements/new?habilidad_id&mi_habilidad_id`, `POST /agreements`, `POST /agreements/<id>/respond` |
| Calificaciones | `GET /ratings`, `GET /agreements/<id>/rating`, `POST /agreements/<id>/rating` |
| Certificaciones | `GET /certifications`, `POST /certifications`, `POST /certifications/<id>/resolve` |

Los filtros de la URL de coincidencias se traducen a los mismos parámetros de
consulta que el backend ya interpretaba (`solo_mutuo=1`, `solo_certificadas=1`).
El cliente no usa `GET /categories` ni `GET /me/skills`: las categorías llegan en
`GET /session` y las habilidades del perfil en `GET /me`. No se agregó ningún
endpoint, parámetro ni cuerpo.

## Pruebas

**Backend** (90 pruebas, base de datos temporal por prueba):

```powershell
.venv\Scripts\python.exe -m unittest discover -s tests -v
```

**Frontend** (83 pruebas de interfaz, hooks, accesibilidad y cliente HTTP):

```powershell
cd frontend
npm test
npm run build
npm run auditar:bundle
```

`npm test` ejecuta `vitest run` una vez (usa `npm run test:watch` para el modo
interactivo). `npm run build` comprueba tipos con `tsc --noEmit` y compila a
`dist/`. `npm run auditar:bundle` mide el build y falla si se sale del
presupuesto; requiere haber compilado antes.

### Presupuesto de JavaScript

| Métrica | Límite |
| --- | --- |
| Fragmento inicial (JS, gzip) | ≤ 160 kB |
| Cualquier fragmento de página (JS, gzip) | ≤ 60 kB |
| JavaScript total sin comprimir | ≤ 646.04 kB (línea base + 9 %) |

Medición de cierre: 149.94 kB gzip en el fragmento inicial (carrusel diferido
fuera de ese fragmento), 14.27 kB gzip en el mayor fragmento de página y
641.59 kB en total sin comprimir. Las cifras, la línea base y la justificación
del margen total (ajustado por las ilustraciones SVG del carrusel) están en
[`frontend/docs/rendimiento.md`](frontend/docs/rendimiento.md).

### Accesibilidad

- Foco visible global (`*:focus-visible`, contorno azul de 3 px) y doble anillo
  en los botones que van sobre fondo azul; desplazamiento bajo la barra fija.
- Cada ruta anuncia su título en una región viva, actualiza el título del
  documento y mueve el foco al contenido solo al cambiar de ruta.
- Formularios con `aria-describedby`, foco en el primer campo inválido y
  atributos `autoComplete`, `inputMode` y `spellCheck`; los diálogos
  destructivos piden confirmación.
- Contraste AA en los tonos de texto y advertencia, respeto de
  `prefers-reduced-motion` y objetivos táctiles de 44 px en pantallas táctiles.
- Filtros de coincidencias compartibles por URL; las decisiones y las pruebas
  están en [`frontend/docs/accesibilidad.md`](frontend/docs/accesibilidad.md) y
  [`frontend/docs/filtros-url.md`](frontend/docs/filtros-url.md).

### Navegadores soportados

Chrome y Edge 105 o superior, Firefox 120 o superior y Safari 15.4 o superior,
en escritorio y móvil. Son las versiones que entienden `:focus-visible`,
`prefers-reduced-motion` y `@media (pointer: coarse)`; en versiones anteriores
la aplicación funciona pero sin el anillo de foco ni el ajuste de movimiento.

La verificación manual del flujo completo se hace en el navegador: registro,
inicio de sesión, perfil, coincidencias, propuesta y respuesta de acuerdo,
calificación y solicitud/revisión de certificación.

## Estructura del proyecto

```text
skillmatch/
├── app.py                    # Fachada de arranque compatible
├── backend/                  # Aplicación Flask modular
│   ├── api/                  # Blueprint JSON /api/v1
│   ├── domain/               # Reglas de matching y acuerdos
│   ├── repositories/         # Acceso SQLite parametrizado
│   ├── services/             # Casos de uso
│   ├── config.py             # Configuración y ruta de SQLite
│   ├── db.py                 # Esquema y conexión
│   ├── errors.py             # Errores JSON
│   ├── security.py           # Sesión y CSRF
│   └── spa.py                # Entrega de frontend/dist y fallback
├── frontend/                 # Cliente React + Vite + TypeScript
│   ├── src/
│   ├── docs/                 # Rendimiento, accesibilidad y filtros en URL
│   ├── scripts/              # Auditoría del presupuesto de bundle
│   ├── package.json
│   └── vite.config.ts        # Proxy /api en desarrollo
├── instance/skillmatch.db    # Base local (no se sube)
├── tests/                    # Pruebas backend (test_api, test_spa)
├── docs/                     # Manuales, API e informe de pruebas
├── datos_demo.py             # Datos de ejemplo
└── asignar_certificador.py   # Otorga el rol certificador por consola
```

## Rollback

La migración no cambia el esquema ni copia datos. Antes de publicar, guarda una
copia de `instance/skillmatch.db`. Para volver a la versión anterior:

1. Detén la aplicación.
2. Restaura el código anterior (por ejemplo, `git checkout <commit-o-etiqueta>`).
3. Reinstala las dependencias de Python con `pip install -r requirements.txt`.
4. Conserva el mismo `instance/skillmatch.db` y vuelve a iniciar la aplicación.

La versión Flask con plantillas Jinja puede abrir la misma base porque las tablas
y columnas no cambiaron. No hay migraciones pendientes que revertir.

## Documentación

En la carpeta `docs/` están el **manual técnico** (arquitectura, modelo de datos, rutas, algoritmo de compatibilidad, seguridad e instalación), el **manual de usuario** (guía paso a paso con capturas), el **informe de pruebas** y el contrato de la **API JSON** en [`docs/API.md`](docs/API.md).

## Autora

Nicol — [@NicolGarciaa](https://github.com/NicolGarciaa)
