# Spec Delta

## Purpose

Ofrece una interfaz web independiente para que las personas usen SkillMatch en navegador. El cliente conserva los flujos existentes mientras delega autenticación y operaciones de negocio al backend.

## ADDED Requirements

### Requirement: Navegación de la aplicación
El cliente SHALL ofrecer páginas navegables para inicio, registro, inicio de sesión, perfil, coincidencias, acuerdos, certificaciones y calificaciones.

#### Scenario: Abrir una página de la aplicación
- **WHEN** una persona navega a una ruta de SkillMatch en el navegador
- **THEN** se muestra la página de la aplicación correspondiente y la ruta se puede recargar directamente

#### Scenario: Acceso a página protegida sin sesión
- **WHEN** una persona anónima abre una página que requiere sesión
- **THEN** el cliente la guía al inicio de sesión y conserva un retorno apropiado a la página solicitada

### Requirement: Interfaz para los flujos de SkillMatch
El cliente SHALL permitir completar desde el navegador los flujos existentes de cuentas, perfil y habilidades, coincidencias, propuestas y respuestas a acuerdos, certificaciones y calificaciones.

#### Scenario: Administrar perfil
- **WHEN** una persona autenticada consulta su perfil y agrega o elimina una habilidad propia
- **THEN** la interfaz refleja el resultado confirmado por el backend

#### Scenario: Explorar coincidencias
- **WHEN** una persona consulta, ordena o filtra coincidencias
- **THEN** la interfaz muestra los puntajes, su desglose y los filtros aplicados

#### Scenario: Gestionar acuerdos
- **WHEN** una persona propone un intercambio o responde a una propuesta recibida
- **THEN** la interfaz muestra los valores, la diferencia económica y el estado actualizado del acuerdo

#### Scenario: Gestionar certificaciones y calificaciones
- **WHEN** una persona solicita/resuelve una certificación o envía una calificación elegible
- **THEN** la interfaz muestra el estado o resultado actualizado y las restricciones aplicables al rol y al acuerdo

### Requirement: Comunicación segura con la sesión
El cliente SHALL usar la sesión vigente del navegador para las operaciones autenticadas y enviar el token CSRF requerido por las operaciones mutantes.

#### Scenario: Sesión activa
- **WHEN** el backend confirma una sesión autenticada al cargar o actualizar la aplicación
- **THEN** el cliente muestra las opciones correspondientes al usuario y su rol

#### Scenario: Sesión expirada
- **WHEN** una operación devuelve que la sesión ya no es válida
- **THEN** el cliente informa que la sesión terminó y permite iniciar sesión de nuevo sin mostrar datos como guardados

### Requirement: Estados de interacción y validación
El cliente SHALL comunicar carga, éxito, validación, ausencia de resultados y errores recuperables, preservando los datos ingresados cuando una operación falla por validación.

#### Scenario: Operación en curso
- **WHEN** el cliente espera una respuesta del backend
- **THEN** indica que la operación está en curso y evita envíos duplicados de la misma acción

#### Scenario: Error de validación
- **WHEN** el backend rechaza un formulario por datos inválidos
- **THEN** el cliente muestra el error junto al formulario correspondiente y conserva los valores que la persona puede corregir

#### Scenario: Error de servicio
- **WHEN** el backend no está disponible o devuelve un error inesperado
- **THEN** el cliente presenta un mensaje comprensible y permite reintentar sin afirmar que el cambio fue guardado

### Requirement: Presentación adaptable y accesible
El cliente SHALL mantener los formularios y la información de SkillMatch utilizables en pantallas móviles y de escritorio, con etiquetas comprensibles, controles navegables por teclado y estados que no dependan solo del color.

#### Scenario: Pantalla pequeña
- **WHEN** una persona usa SkillMatch desde un viewport móvil
- **THEN** puede navegar, completar formularios y leer resultados sin desplazamiento horizontal de la página

#### Scenario: Navegación por teclado
- **WHEN** una persona recorre la interfaz mediante teclado
- **THEN** los controles interactivos tienen orden de foco visible y nombres accesibles
