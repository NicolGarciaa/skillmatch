# Spec Delta

## Purpose

Provee una interfaz HTTP JSON estable para que clientes independientes usen los flujos de SkillMatch. Mantiene la lógica de negocio, la persistencia SQLite y las reglas de acceso que hoy ofrece el backend Flask.

## ADDED Requirements

### Requirement: API JSON versionada
El backend SHALL exponer las operaciones de SkillMatch como respuestas JSON bajo `/api/v1`, con códigos HTTP que distingan éxito, validación, falta de sesión, falta de permiso y errores inesperados.

#### Scenario: Petición válida
- **WHEN** un cliente solicita una operación válida bajo `/api/v1`
- **THEN** recibe el resultado en JSON y un estado HTTP de éxito apropiado

#### Scenario: Datos inválidos
- **WHEN** una operación contiene datos ausentes, fuera de rango o con formato inválido
- **THEN** la API rechaza la operación, conserva los datos previos y devuelve un error JSON que identifica los campos inválidos

#### Scenario: Ruta inexistente
- **WHEN** un cliente solicita una ruta de API no soportada
- **THEN** recibe un error JSON con estado HTTP 404

### Requirement: Sesión y protección de solicitudes
La API SHALL conservar la autenticación por sesión de SkillMatch, permitir al cliente conocer el estado de sesión y obtener el token CSRF asociado, y exigir dicho token en toda operación que modifique datos.

#### Scenario: Sesión anónima
- **WHEN** el cliente consulta el estado de sesión sin una sesión autenticada
- **THEN** recibe estado anónimo y un token CSRF utilizable para iniciar sesión o registrarse

#### Scenario: Inicio y cierre de sesión
- **WHEN** una persona envía credenciales válidas o cierra su sesión
- **THEN** la API crea o invalida la sesión y comunica el estado resultante al cliente

#### Scenario: Cambio sin token CSRF válido
- **WHEN** un cliente envía una operación mutante sin el token CSRF de la sesión vigente
- **THEN** la API rechaza la operación con estado HTTP 400 y no modifica datos

#### Scenario: Operación protegida sin sesión
- **WHEN** una persona anónima solicita una operación que requiere autenticación
- **THEN** la API devuelve estado HTTP 401 sin redirigir a una página HTML

### Requirement: Cuentas, perfiles y habilidades
La API SHALL permitir registrar e iniciar sesión en cuentas, consultar y actualizar el perfil propio, y agregar o eliminar habilidades propias con las validaciones de negocio vigentes.

#### Scenario: Registro de cuenta
- **WHEN** una persona registra nombre, correo válido y contraseña que cumple el mínimo
- **THEN** la cuenta se crea y la contraseña no se almacena en texto plano

#### Scenario: Correo duplicado o datos inválidos
- **WHEN** el registro usa un correo ya existente o campos inválidos
- **THEN** la cuenta no se crea y la API devuelve un error de validación identificable

#### Scenario: Gestión de habilidades propias
- **WHEN** una persona autenticada crea o elimina una habilidad que le pertenece
- **THEN** el cambio queda persistido y visible al consultar su perfil

#### Scenario: Modificación de habilidad ajena
- **WHEN** una persona intenta borrar una habilidad que pertenece a otra cuenta
- **THEN** la API deniega la operación y conserva la habilidad

### Requirement: Coincidencias y cálculo de compatibilidad
La API SHALL devolver coincidencias entre habilidades buscadas y ofrecidas de la misma categoría, ordenadas por compatibilidad, con el desglose de puntaje y los filtros disponibles.

#### Scenario: Coincidencias ordenadas
- **WHEN** una persona autenticada solicita sus coincidencias
- **THEN** recibe habilidades coincidentes con puntaje de 0 a 100 y sus factores explicativos, ordenadas de mayor a menor

#### Scenario: Filtrado de coincidencias
- **WHEN** una persona solicita coincidencias con filtro de categoría, match mutuo o certificación
- **THEN** la API devuelve solo los resultados que cumplen todos los filtros aplicados

#### Scenario: Sin coincidencias
- **WHEN** no existen ofertas de la categoría buscada
- **THEN** la API devuelve una lista vacía válida y no un error

### Requirement: Acuerdos y calificaciones
La API SHALL permitir consultar acuerdos, proponer intercambios, aceptar o rechazar propuestas recibidas y calificar acuerdos aceptados, conservando estados, participantes y límites actuales.

#### Scenario: Proponer intercambio
- **WHEN** una persona autenticada propone una habilidad propia a otra persona y la propuesta no está duplicada
- **THEN** se crea un acuerdo en estado `propuesto` con los nombres y valores acordados como instantánea

#### Scenario: Responder solo como receptor
- **WHEN** el receptor responde a una propuesta pendiente
- **THEN** el acuerdo cambia a `aceptado` o `rechazado` según la acción

#### Scenario: Respuesta de otra persona o repetida
- **WHEN** una persona que no es el receptor intenta responder, o la propuesta ya no está pendiente
- **THEN** la API no cambia el estado del acuerdo

#### Scenario: Calificar acuerdo aceptado
- **WHEN** un participante califica un acuerdo aceptado con puntuación de 1 a 5
- **THEN** la calificación se registra una sola vez por participante y acuerdo

#### Scenario: Calificar acuerdo no elegible
- **WHEN** una persona no participante intenta calificar, el acuerdo no está aceptado o ya lo calificó
- **THEN** la API rechaza la operación sin crear una calificación

### Requirement: Certificación de habilidades
La API SHALL permitir solicitar certificación de habilidades propias con evidencia y permitir a personas con rol certificador resolver solicitudes ajenas pendientes.

#### Scenario: Solicitud válida
- **WHEN** una persona envía evidencia válida para una habilidad propia sin solicitud activa
- **THEN** se crea una solicitud en estado `pendiente`

#### Scenario: Resolver como certificador
- **WHEN** un certificador resuelve una solicitud pendiente ajena con una acción y observación válidas
- **THEN** la solicitud queda `aprobada` o `rechazada` con el certificador y observación registrados

#### Scenario: Permiso insuficiente o solicitud no elegible
- **WHEN** un usuario sin rol certificador intenta resolver una solicitud, o intenta aprobar su propia habilidad
- **THEN** la API deniega la operación y no altera el estado

### Requirement: Continuidad de persistencia
El backend SHALL conservar la base SQLite existente y sus registros al introducir la API, y las operaciones de la API SHALL leer y escribir en ese mismo almacén.

#### Scenario: Inicio con base de datos existente
- **WHEN** la nueva versión inicia con una base `instance/skillmatch.db` que contiene datos válidos
- **THEN** las cuentas, habilidades, acuerdos, certificaciones y calificaciones existentes siguen disponibles sin recrear la base desde cero
