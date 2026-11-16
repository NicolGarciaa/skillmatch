# skillmatch-web-client Specification

## Purpose

Define el comportamiento observable del cliente web React de SkillMatch: carga eficiente por ruta, estados asíncronos claros, operación completa por teclado, adaptabilidad en pantallas pequeñas y compatibilidad estricta con la API existente.

## Requirements

### Requirement: Compatibilidad con el contrato de la API

El cliente SHALL consumir únicamente los endpoints existentes de `/api/v1`, con los mismos parámetros, cuerpos, cookie de sesión y token CSRF definidos por el backend, sin replicar reglas de negocio en el navegador.

#### Scenario: Operación contra la API existente

- **WHEN** una persona completa cualquier flujo disponible en la interfaz
- **THEN** las solicitudes usan los endpoints, parámetros y encabezados ya documentados, y los resultados de negocio (puntajes, valores, estados, permisos) provienen del backend

#### Scenario: Error devuelto por el backend

- **WHEN** el backend responde con un error de validación, autorización o servicio
- **THEN** el cliente muestra el mensaje y los campos informados por el backend y no afirma que la operación se guardó

#### Scenario: Despliegue sin cambios de servidor

- **WHEN** se publica esta mejora del cliente
- **THEN** no se requieren cambios en Flask, en el esquema de SQLite ni migraciones de datos

### Requirement: Carga diferida por ruta

El cliente SHALL cargar el código de cada página solo cuando se visita, manteniendo un fragmento inicial suficiente para renderizar la navegación y la página de inicio, e SHALL informar el progreso y permitir reintentar cuando un fragmento no se pueda descargar.

#### Scenario: Primera apertura de la aplicación

- **WHEN** una persona abre SkillMatch
- **THEN** el navegador descarga el fragmento inicial con el layout y la página de inicio, sin descargar los módulos de las páginas no visitadas

#### Scenario: Navegación a una página no visitada

- **WHEN** una persona navega a una página cuyo código aún no se descargó
- **THEN** se solicita su fragmento y se muestra un estado de progreso accesible mientras llega

#### Scenario: Fallo al descargar un fragmento

- **WHEN** la descarga del código de una página falla
- **THEN** el cliente muestra un error recuperable con una acción de reintento que vuelve a solicitar el fragmento sin recargar toda la aplicación

### Requirement: Recuperación ante fallos de renderizado

El cliente SHALL contener los errores de renderizado en una barrera global y en una barrera por página, mostrando un mensaje comprensible con acciones de reintento y de vuelta al inicio, sin exponer trazas técnicas ni dejar la aplicación en blanco.

#### Scenario: Error dentro de una página

- **WHEN** un componente de una página lanza un error durante el renderizado
- **THEN** se muestra el contenido de recuperación de esa página y la navegación principal sigue disponible

#### Scenario: Error en la estructura global

- **WHEN** falla el layout o el proveedor de sesión
- **THEN** se muestra un contenido de recuperación global con una acción para reintentar

#### Scenario: Reintento tras un error de renderizado

- **WHEN** la persona activa la acción de reintento
- **THEN** el subárbol afectado se vuelve a montar y la aplicación continúa operativa

### Requirement: Conservación del contexto durante recargas

El cliente SHALL conservar el contenido visible y los valores escritos en formularios mientras actualiza datos en segundo plano, mostrando progreso no bloqueante, y SHALL reservar el reemplazo total de la vista para la carga inicial.

#### Scenario: Recarga después de una mutación

- **WHEN** una persona guarda un cambio y el cliente vuelve a consultar el recurso
- **THEN** la cabecera, el formulario y los valores escritos permanecen visibles mientras se confirma la actualización

#### Scenario: Cambio de filtros de coincidencias

- **WHEN** una persona cambia un filtro u orden de coincidencias
- **THEN** los resultados anteriores permanecen visibles y anunciados como ocupados hasta que llegan los nuevos

#### Scenario: Error durante una recarga

- **WHEN** falla la actualización de datos de una vista que ya tenía contenido
- **THEN** el contenido anterior se conserva y aparece un aviso recuperable con acción de reintento

### Requirement: Anuncio accesible de carga y errores

El cliente SHALL anunciar a las tecnologías de asistencia el estado de las operaciones asíncronas mediante regiones de estado y de alerta, distinguiendo carga, recarga, error recuperable y ausencia de resultados, y SHALL evitar mensajes de éxito cuando la operación falló.

#### Scenario: Operación en curso

- **WHEN** el cliente espera una respuesta del backend
- **THEN** una región de estado anuncia qué se está cargando y el contenedor afectado expone que está ocupado

#### Scenario: Error recuperable

- **WHEN** una consulta o mutación falla
- **THEN** una región de alerta anuncia el problema y la acción disponible para reintentar

#### Scenario: Resultado confirmado

- **WHEN** una operación mutante se completa correctamente
- **THEN** se anuncia el éxito una sola vez y no coexiste con un aviso de error de la misma operación

#### Scenario: Ausencia de resultados

- **WHEN** una consulta válida devuelve una lista vacía
- **THEN** se informa la ausencia de resultados como estado distinto de un error

### Requirement: Foco y título en la navegación

El cliente SHALL, al completar cada navegación interna, mover el foco a la región principal o al título de la página, actualizar el título del documento con el nombre de la página y mantener operativo el enlace de salto al contenido.

#### Scenario: Cambio de página

- **WHEN** una persona navega a otra página de la aplicación
- **THEN** el foco se traslada al título o a la región principal y la nueva página se anuncia como contexto actual

#### Scenario: Título del documento

- **WHEN** una persona abre la página de perfil
- **THEN** el título del documento identifica la página y la aplicación

#### Scenario: Salto al contenido

- **WHEN** una persona pulsa Tab como primera acción en la página
- **THEN** aparece el enlace "Saltar al contenido" y, al activarlo, el foco se mueve al contenido principal

### Requirement: Navegación por teclado en menús y controles

El cliente SHALL permitir operar la navegación principal, el menú móvil y los controles interactivos con teclado, con foco visible, orden lógico, cierre explícito del menú móvil y sin que la barra fija oculte el elemento enfocado.

#### Scenario: Menú móvil

- **WHEN** una persona abre el menú de navegación en una pantalla pequeña
- **THEN** el foco entra en el menú, existe una acción de cierre con nombre accesible y al cerrar con ella o con Escape el foco vuelve al control que lo abrió

#### Scenario: Página activa

- **WHEN** una persona está en una página de la aplicación
- **THEN** el enlace correspondiente expone que es la página actual tanto en la navegación de escritorio como en la móvil

#### Scenario: Recorrido con teclado

- **WHEN** una persona recorre la interfaz con Tab y Shift+Tab
- **THEN** cada control enfocado muestra un indicador visible y la barra superior fija no lo cubre

### Requirement: Formularios y acciones operables con teclado

El cliente SHALL permitir completar y enviar cada formulario solo con teclado, asociar etiquetas y mensajes de error a sus campos, enfocar el primer campo inválido tras un envío fallido y pedir confirmación antes de una acción destructiva.

#### Scenario: Envío con Enter

- **WHEN** una persona completa un formulario válido y pulsa Enter
- **THEN** la operación se envía sin requerir el ratón

#### Scenario: Error de validación

- **WHEN** un formulario se rechaza por datos inválidos
- **THEN** cada error aparece junto a su campo, asociado al control, y el foco se mueve al primer campo inválido

#### Scenario: Acción destructiva

- **WHEN** una persona intenta rechazar una propuesta o eliminar una habilidad
- **THEN** se solicita confirmación y cancelar deja el estado sin cambios

#### Scenario: Datos conservados tras un error

- **WHEN** una operación falla por validación o por el servicio
- **THEN** los valores que la persona escribió permanecen disponibles para corregirlos

### Requirement: Estado de filtros compartible en la URL

El cliente SHALL reflejar la categoría, la coincidencia mutua, la certificación y el orden de las coincidencias en parámetros de consulta, de modo que la vista se pueda compartir, recargar y restaurar con atrás/adelante, ignorando valores inválidos sin fallar.

#### Scenario: Compartir una vista filtrada

- **WHEN** una persona aplica filtros u orden en coincidencias
- **THEN** la URL contiene esos parámetros y al abrirla de nuevo se muestra la misma selección y los mismos resultados

#### Scenario: Navegación con atrás y adelante

- **WHEN** una persona usa los controles de historial del navegador
- **THEN** los filtros, el orden y los resultados se restauran al estado correspondiente

#### Scenario: Parámetros inválidos

- **WHEN** la URL contiene una categoría desconocida o un orden no admitido
- **THEN** el cliente normaliza esos valores y muestra la vista sin error

### Requirement: Presentación adaptable sin desbordamiento

El cliente SHALL presentar cada pantalla sin desplazamiento horizontal de página entre 320 px y escritorio, envolver o truncar contenido largo y mantener los controles alcanzables y utilizables en pantallas táctiles.

#### Scenario: Pantalla pequeña

- **WHEN** una persona usa SkillMatch en un viewport de 320 a 480 px
- **THEN** puede navegar, leer y completar formularios sin desplazamiento horizontal de la página

#### Scenario: Contenido largo

- **WHEN** un nombre, una evidencia o un comentario excede el ancho disponible
- **THEN** el texto se envuelve o se trunca sin tapar acciones ni desbordar su tarjeta

#### Scenario: Interacción táctil

- **WHEN** una persona usa una pantalla táctil
- **THEN** las acciones principales alcanzan un objetivo táctil suficiente y no comparten zonas muertas con otro control

#### Scenario: Pantalla de escritorio

- **WHEN** una persona usa un viewport de 1280 px o más
- **THEN** las rejillas aprovechan el ancho disponible sin estirar ni recortar tarjetas de forma incorrecta

### Requirement: Contraste, foco visible y movimiento reducido

El cliente SHALL cumplir el contraste mínimo AA para texto y elementos no textuales, mostrar los estados sin depender solo del color y respetar la preferencia de movimiento reducido del sistema.

#### Scenario: Contraste de estados y controles

- **WHEN** se revisan chips, estrellas, avisos y textos secundarios
- **THEN** el texto alcanza una relación de contraste de al menos 4.5:1 y los elementos gráficos esenciales al menos 3:1

#### Scenario: Estado sin depender del color

- **WHEN** se muestra un acuerdo o una certificación en cualquier estado
- **THEN** además del color, una etiqueta textual identifica el estado

#### Scenario: Preferencia de movimiento reducido

- **WHEN** el sistema operativo solicita movimiento reducido
- **THEN** las transiciones y animaciones no esenciales se desactivan o se acortan sin ocultar información
