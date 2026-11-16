# Manual técnico de la API JSON de SkillMatch

La API conserva la lógica de negocio, la base SQLite y la autenticación por
sesión del backend Flask. Está pensada para que el cliente React y cualquier
otro cliente HTTP usen el mismo contrato.

- URL base: `/api/v1`
- Formato: JSON (`Content-Type: application/json`)
- Sesión: cookie firmada de Flask, `HttpOnly` y `SameSite=Lax`
- Protección de escrituras: encabezado `X-CSRF-Token`

## 1. Sesión y CSRF

El cliente debe pedir el estado de sesión al arrancar:

```http
GET /api/v1/session
```

```json
{
  "authenticated": false,
  "user": null,
  "csrfToken": "6f1c...",
  "categories": ["Programación", "Diseño", "Idiomas", "Música",
                 "Marketing", "Matemáticas", "Otro"]
}
```

La respuesta crea o reutiliza la sesión y devuelve el token CSRF. Toda petición
`POST`, `PATCH` o `DELETE` debe enviar ese token en el encabezado:

```http
X-CSRF-Token: 6f1c...
```

Si falta o no coincide, la API responde `400` con código `csrf` y no modifica
datos. El login y el logout generan un token nuevo; el cliente debe guardar el
`csrfToken` que devuelve cada respuesta de autenticación.

Ejemplo con `curl` (Windows, PowerShell):

```powershell
$sesion = Invoke-RestMethod http://127.0.0.1:5000/api/v1/session -SessionVariable cookie
$token = $sesion.csrfToken
$cuerpo = @{ correo = "laura@demo.com"; password = "demo1234" } | ConvertTo-Json
$login = Invoke-RestMethod http://127.0.0.1:5000/api/v1/auth/login `
  -Method Post -WebSession $cookie -ContentType "application/json" `
  -Headers @{ "X-CSRF-Token" = $token } -Body $cuerpo
$login.csrfToken  # token nuevo para las siguientes escrituras
```

## 2. Formato de error

Todos los errores de la API tienen la misma forma:

```json
{
  "error": {
    "code": "validacion",
    "message": "Revisa los datos de la habilidad.",
    "fields": {
      "categoria": "Categoría no válida.",
      "valor": "Debe estar entre 0 y 100000000."
    }
  }
}
```

`fields` solo aparece cuando hay errores por campo. Códigos usados:

| Código | Significado | HTTP típico |
| --- | --- | --- |
| `validacion` | Datos inválidos o incompletos | 400 |
| `csrf` | Falta el token o no es válido | 400 |
| `credenciales` | Correo o contraseña incorrectos | 401 |
| `no_autenticado` | La operación requiere sesión | 401 |
| `sin_permiso` | La cuenta no puede realizar la acción | 403 |
| `no_encontrada` | Recurso o ruta inexistente | 404 |
| `metodo_no_permitido` | Método HTTP no admitido | 405 |
| `conflicto` | Duplicado o estado no elegible | 409 |

Las rutas de API desconocidas responden `404` JSON; nunca redirigen a HTML.

## 3. Recursos

### 3.1 Cuentas y sesión

| Método | Ruta | Sesión | Descripción |
| --- | --- | --- | --- |
| `GET` | `/session` | No | Estado de sesión, token CSRF y categorías |
| `POST` | `/auth/register` | No | Crea una cuenta |
| `POST` | `/auth/login` | No | Inicia sesión y rota el token CSRF |
| `POST` | `/auth/logout` | Sí | Cierra la sesión |
| `GET` | `/categories` | No | Lista de categorías válidas |

`POST /auth/register`

```json
{ "nombre": "Ana", "correo": "ana@ejemplo.com", "password": "123456" }
```

Respuesta `201`:

```json
{
  "message": "Registro exitoso. Ahora inicia sesión.",
  "user": { "id": 1, "nombre": "Ana", "correo": "ana@ejemplo.com", "rol": "usuario" }
}
```

Validaciones: nombre obligatorio de hasta 60 caracteres, correo válido de hasta
120, contraseña de 6 a 128 caracteres y correo único (`409` si ya existe).

`POST /auth/login` recibe `correo` y `password`. Respuesta `200`:

```json
{
  "authenticated": true,
  "user": { "id": 1, "nombre": "Ana", "correo": "ana@ejemplo.com", "rol": "usuario" },
  "csrfToken": "nuevo-token",
  "message": "Sesión iniciada."
}
```

### 3.2 Perfil y habilidades

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/me` | Perfil propio, reputación y habilidades separadas |
| `PATCH` | `/me` | Actualiza el nombre propio |
| `GET` | `/me/skills` | Lista las habilidades propias |
| `POST` | `/me/skills` | Agrega una habilidad propia |
| `DELETE` | `/me/skills/{id}` | Elimina una habilidad propia |

`POST /me/skills`:

```json
{ "tipo": "ofrezco", "categoria": "Programación", "nombre": "Clases de Python", "valor": 50000 }
```

- `tipo`: `ofrezco` o `busco`.
- `categoria`: una de las devueltas por `/categories`.
- `nombre`: obligatorio, máximo 80 caracteres.
- `valor`: entero entre 0 y 100000000.

`GET /me` devuelve:

```json
{
  "user": { "id": 1, "nombre": "Ana", "correo": "ana@ejemplo.com", "rol": "usuario" },
  "reputacion": { "promedio": 4.5, "cantidad": 2 },
  "ofrezco": [
    { "id": 1, "tipo": "ofrezco", "categoria": "Programación",
      "nombre": "Clases de Python", "valor": 50000, "certificada": true }
  ],
  "busco": []
}
```

`reputacion` es `null` si la persona aún no tiene calificaciones. Eliminar una
habilidad propia también elimina su solicitud de certificación pendiente. Solo
el dueño puede eliminarla (`403` en caso contrario).

### 3.3 Coincidencias

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/matches` | Coincidencias ordenadas por compatibilidad |

Parámetros opcionales:

- `categoria`: filtra por categoría exacta; un valor desconocido se ignora.
- `solo_mutuo=1`: solo coincidencias donde ambas personas se buscan.
- `solo_certificadas=1`: solo habilidades con certificación aprobada.

```json
{
  "tieneBusco": true,
  "filtros": { "categoria": "", "soloMutuo": false, "soloCertificadas": false },
  "matches": [
    {
      "otroNombre": "Mateo Ruiz",
      "habilidad": { "id": 4, "tipo": "ofrezco", "categoria": "Diseño",
                     "nombre": "Logo y branding", "valor": 40000,
                     "certificada": false },
      "miBusco": { "id": 2, "tipo": "busco", "categoria": "Diseño",
                   "nombre": "Diseño de logo", "valor": 30000,
                   "certificada": false },
      "score": 78,
      "detalle": [
        { "factor": "Misma categoría", "puntos": 30 },
        { "factor": "Similitud de texto", "puntos": 18 },
        { "factor": "Match mutuo", "puntos": 20 },
        { "factor": "Valor cercano", "puntos": 5 }
      ],
      "palabrasComunes": ["diseno", "logo"],
      "mutuo": true,
      "mutuoInfo": ["Aprender Python"],
      "reputacion": null
    }
  ]
}
```

Sin habilidades de búsqueda, `tieneBusco` es `false` y `matches` es vacío. Si no
hay ofertas compatibles, también se devuelve una lista vacía con estado `200`.

### 3.4 Acuerdos

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/agreements` | Acuerdos donde participa la sesión |
| `GET` | `/agreements/new` | Vista previa y cálculo de diferencia |
| `POST` | `/agreements` | Propone un intercambio |
| `POST` | `/agreements/{id}/respond` | Acepta o rechaza una propuesta recibida |

`GET /agreements/new?habilidad_id=4&mi_habilidad_id=1`:

```json
{
  "oferta": { "id": 4, "nombre": "Logo y branding", "valor": 40000,
              "categoria": "Diseño", "tipo": "ofrezco", "usuarioNombre": "Mateo Ruiz" },
  "misHabilidades": [ { "id": 1, "nombre": "Clases de Python", "valor": 50000 } ],
  "seleccion": {
    "miHabilidad": { "id": 1, "nombre": "Clases de Python", "valor": 50000 },
    "diferencia": 10000,
    "resultado": "Lo que ofreces vale $10000 más. La otra persona te compensa con $10000."
  },
  "reputacion": null
}
```

`POST /agreements` recibe `habilidadId` y `miHabilidadId`; responde `201` con
`message` y `agreement`. Una propuesta duplicada pendiente responde `409`. La
propuesta guarda una instantánea de nombres y valores.

`POST /agreements/{id}/respond` recibe `accion` (`aceptado` o `rechazado`).
Solo la persona receptora puede responder (`403` en otro caso) y solo mientras
el estado sea `propuesto` (`409` después).

`GET /agreements` devuelve la lista desde la perspectiva de la sesión:

```json
{
  "agreements": [
    {
      "id": 1,
      "estado": "propuesto",
      "soyProponente": true,
      "otroNombre": "Mateo Ruiz",
      "doyNombre": "Clases de Python",
      "doyValor": 50000,
      "reciboNombre": "Logo y branding",
      "reciboValor": 40000,
      "resultado": "Lo que ofreces vale $10000 más. La otra persona te compensa con $10000.",
      "yaCalifique": false
    }
  ]
}
```

### 3.5 Calificaciones

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/ratings` | Pendientes, recibidas, realizadas y reputación |
| `GET` | `/agreements/{id}/rating` | Datos para calificar un acuerdo |
| `POST` | `/agreements/{id}/rating` | Registra una calificación |

`POST /agreements/{id}/rating`:

```json
{ "puntuacion": 5, "comentario": "Muy puntual" }
```

- `puntuacion`: entero de 1 a 5.
- `comentario`: opcional, máximo 300 caracteres.
- El acuerdo debe existir, estar `aceptado` y la sesión debe ser participante.
- Cada participante califica una sola vez; repetir responde `409`.

`GET /ratings`:

```json
{
  "reputacion": { "promedio": 4.5, "cantidad": 2 },
  "pendientes": [ { "acuerdoId": 3, "otroNombre": "Mateo Ruiz",
                    "reciboNombre": "Logo y branding" } ],
  "recibidas": [ { "id": 1, "acuerdoId": 1, "calificadorId": 2,
                   "calificadoId": 1, "puntuacion": 5,
                   "comentario": "Muy puntual", "deNombre": "Mateo Ruiz" } ],
  "hechas": []
}
```

### 3.6 Certificaciones

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/certifications` | Vista según el rol de la sesión |
| `POST` | `/certifications` | Solicita certificar una habilidad propia |
| `POST` | `/certifications/{id}/resolve` | Aprueba o rechaza como certificador |

Solicitud:

```json
{ "habilidadId": 1, "evidencia": "Portafolio con 15 marcas y 4 años de experiencia." }
```

La evidencia debe tener entre 10 y 500 caracteres. Solo se puede solicitar para
una habilidad propia de tipo `ofrezco`; no debe existir otra solicitud
`pendiente` o `aprobada` para esa habilidad (`409`).

Respuesta de un usuario normal:

```json
{
  "role": "usuario",
  "items": [
    {
      "habilidad": { "id": 1, "nombre": "Clases de Python", "certificada": false },
      "certificacion": { "id": 1, "estado": "pendiente",
                         "evidencia": "Portafolio con 15 marcas...",
                         "observacion": "", "certificadorId": null }
    }
  ]
}
```

Respuesta de un certificador:

```json
{
  "role": "certificador",
  "pending": [
    { "id": 1, "solicitanteNombre": "Ana", "nombreHabilidad": "Clases de Python",
      "categoria": "Programación", "evidencia": "Portafolio...", "estado": "pendiente" }
  ],
  "resolved": []
}
```

`POST /certifications/{id}/resolve` recibe `accion` (`aprobada` o `rechazada`) y
`observacion` (máximo 300 caracteres; mínimo 5 si se rechaza). Un usuario sin
rol certificador recibe `403`; una persona no puede resolver su propia solicitud
(`403`) ni una solicitud que ya no está pendiente (`409`).

## 4. Códigos de éxito

| Método | Respuesta |
| --- | --- |
| `GET` | `200` |
| `POST` de creación | `201` |
| `PATCH` | `200` |
| `DELETE` | `200` con mensaje |

## 5. Integración con el cliente

En desarrollo, Vite sirve la SPA y hace proxy de `/api` al backend Flask, de
modo que navegador, cookie de sesión y token CSRF comparten un solo origen. En
producción se sirve el contenido de `frontend/dist` y se enruta `/api` al
backend bajo el mismo origen público. No se habilitan cookies entre orígenes ni
CORS con credenciales.

El cliente React guarda el token CSRF en memoria (no en `localStorage`) y lo
envía en cada operación mutante. Si una respuesta es `401`, descarta la sesión
local, muestra que la sesión terminó y permite iniciar sesión de nuevo.
