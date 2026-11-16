# Carrusel de inicio Specification

## Purpose

Define el comportamiento del carrusel de la página de inicio: sus diapositivas, el avance automático con pausa, la operación accesible con teclado y su carga diferida sin afectar al resto de la aplicación.

## Requirements

### Requirement: Diapositivas del carrusel

El carrusel de la página de inicio SHALL ofrecer cuatro diapositivas, cada una con título, texto corto, botón e ilustración SVG propia.

#### Scenario: Contenido de las diapositivas

- **WHEN** una persona recorre el carrusel
- **THEN** encuentra cuatro diapositivas, cada una con título, texto corto, botón e ilustración

#### Scenario: Una diapositiva visible a la vez

- **WHEN** el carrusel se muestra
- **THEN** solo una diapositiva es visible y las demás no compiten por la atención ni por el foco

#### Scenario: Ilustraciones propias y decorativas

- **WHEN** se revisa la ilustración de cada diapositiva
- **THEN** es un SVG propio del proyecto y se ignora en las tecnologías de asistencia

### Requirement: Avance automático con pausa

El carrusel SHALL avanzar solo cada 6 segundos y SHALL detener el avance mientras el puntero está sobre él o mientras el foco permanece dentro.

#### Scenario: Avance automático

- **WHEN** el carrusel está visible y nadie interactúa con él
- **THEN** cambia de diapositiva cada 6 segundos

#### Scenario: Pausa con el puntero

- **WHEN** el puntero entra en el carrusel
- **THEN** el avance automático se detiene y se reanuda cuando el puntero sale

#### Scenario: Pausa con el foco

- **WHEN** el foco entra en el carrusel con el teclado
- **THEN** el avance automático se detiene y no se reanuda mientras el foco siga dentro

#### Scenario: La interacción manual detiene el avance

- **WHEN** una persona usa una flecha o un indicador
- **THEN** el carrusel deja de avanzar solo y no vuelve a hacerlo sin una acción explícita

### Requirement: Semántica de región del carrusel

El carrusel SHALL declararse como región con la descripción de rol "carrusel" y SHALL tener un nombre accesible que identifique su contenido.

#### Scenario: Rol y descripción de rol

- **WHEN** se inspecciona el carrusel con una tecnología de asistencia
- **THEN** expone el rol de región y la descripción de rol "carrusel"

#### Scenario: Nombre de la región

- **WHEN** se inspecciona el carrusel
- **THEN** tiene un nombre accesible que describe su contenido

### Requirement: Controles e indicadores con nombre accesible

Las flechas y los indicadores del carrusel SHALL tener un nombre accesible que describa su acción y SHALL exponer cuál es la diapositiva activa.

#### Scenario: Flechas con nombre

- **WHEN** un lector de pantalla recorre las flechas del carrusel
- **THEN** cada una tiene un nombre accesible que indica hacia dónde mueve el carrusel

#### Scenario: Indicadores con nombre

- **WHEN** un lector de pantalla recorre los indicadores
- **THEN** cada uno tiene un nombre accesible que identifica la diapositiva que abre

#### Scenario: Diapositiva activa marcada

- **WHEN** una diapositiva está activa
- **THEN** su indicador expone que es el actual

### Requirement: Navegación por teclado del carrusel

El carrusel SHALL poder recorrerse y cambiar de diapositiva solo con el teclado.

#### Scenario: Cambio de diapositiva con teclado

- **WHEN** una persona enfoca una flecha o un indicador y pulsa Enter o Espacio
- **THEN** el carrusel cambia a la diapositiva correspondiente sin usar el ratón

#### Scenario: Orden de tabulación

- **WHEN** una persona recorre el carrusel con Tab y Shift+Tab
- **THEN** alcanza todas sus flechas e indicadores en un orden lógico y ve el foco en cada parada

#### Scenario: Posición anunciada

- **WHEN** la diapositiva cambia
- **THEN** se anuncia cuál está activa y cuántas hay en total

### Requirement: Sin movimiento cuando se pide movimiento reducido

Cuando el sistema operativo pide movimiento reducido, el carrusel SHALL no avanzar solo y SHALL cambiar de diapositiva sin transición.

#### Scenario: Sin avance automático

- **WHEN** el sistema operativo pide movimiento reducido
- **THEN** el carrusel no cambia de diapositiva por sí solo

#### Scenario: Cambio sin transición

- **WHEN** una persona cambia de diapositiva con movimiento reducido
- **THEN** el cambio es inmediato y no hay animación

#### Scenario: Contenido siempre alcanzable

- **WHEN** el movimiento está reducido
- **THEN** las cuatro diapositivas siguen siendo alcanzables con las flechas y los indicadores

### Requirement: Carga diferida del carrusel

El carrusel SHALL cargarse de forma diferida, de modo que su código y sus ilustraciones no formen parte del fragmento inicial de la aplicación.

#### Scenario: Código fuera del fragmento inicial

- **WHEN** se compila la aplicación
- **THEN** el código del carrusel queda en un fragmento separado del inicial

#### Scenario: Espera con progreso

- **WHEN** la página de inicio se abre y el carrusel todavía no llegó
- **THEN** se muestra un estado de progreso y el resto de la página sigue siendo usable

#### Scenario: Fallo de carga recuperable

- **WHEN** la descarga del carrusel falla
- **THEN** se ofrece un reintento que vuelve a solicitarla sin recargar la aplicación

### Requirement: Alcance del carrusel

El carrusel SHALL mostrarse únicamente en la página de inicio.

#### Scenario: Sin carrusel en otras páginas

- **WHEN** una persona navega a cualquier otra página del cliente
- **THEN** no se muestra el carrusel ni se solicita su código
