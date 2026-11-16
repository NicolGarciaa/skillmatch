# Acceso Specification

## Purpose

Define la composición de las pantallas de inicio de sesión y registro, con su panel de identidad lateral y su comportamiento de una sola columna, conservando intactos los formularios existentes.

## Requirements

### Requirement: Composición en dos columnas

Las pantallas de inicio de sesión y de registro SHALL presentar dos columnas desde 900 px, con un panel de identidad a la izquierda y la tarjeta del formulario a la derecha.

#### Scenario: Dos columnas en pantallas anchas

- **WHEN** se abre el inicio de sesión o el registro con 900 px de ancho o más
- **THEN** el panel de identidad ocupa la izquierda y la tarjeta del formulario la derecha

#### Scenario: Solo la tarjeta en pantallas angostas

- **WHEN** el ancho disponible es menor que 900 px
- **THEN** se muestra únicamente la tarjeta del formulario, sin el panel de identidad

#### Scenario: Sin desbordamiento horizontal

- **WHEN** se revisa cualquiera de las dos pantallas en cualquier ancho
- **THEN** no hay desplazamiento horizontal de la página

### Requirement: Panel de identidad del acceso

El panel de identidad de las pantallas de acceso SHALL mostrar el degradado, el nombre SkillMatch y tres beneficios cortos, y SHALL ser estático.

#### Scenario: Contenido del panel

- **WHEN** el panel es visible
- **THEN** muestra el degradado de la identidad, el nombre SkillMatch y tres beneficios cortos

#### Scenario: Sin reproducción automática

- **WHEN** el panel está visible y nadie interactúa con él
- **THEN** sus beneficios no rotan, no se reproducen ni cambian solos

#### Scenario: Sin animación con movimiento reducido

- **WHEN** el sistema operativo pide movimiento reducido
- **THEN** el panel no presenta animaciones

### Requirement: Continuidad funcional del acceso

El rediseño de las pantallas de acceso SHALL conservar el comportamiento de los formularios: mismas validaciones, mismos mensajes y mismos destinos tras el envío.

#### Scenario: Mismo resultado al enviar

- **WHEN** una persona inicia sesión o crea una cuenta
- **THEN** las validaciones, los mensajes y el destino posterior son los mismos que antes del rediseño

#### Scenario: Error del backend visible

- **WHEN** el backend rechaza el envío
- **THEN** el mensaje sigue apareciendo junto al formulario y los valores escritos se conservan
