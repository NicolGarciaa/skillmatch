# Identidad visual Specification

## Purpose

Define la identidad visual del cliente: la paleta, los radios, las sombras y el contraste se resuelven desde el tema y se aplican de forma coherente a la barra de navegación, las tarjetas, los formularios y los estados.

## Requirements

### Requirement: Paleta única en el tema

El cliente SHALL resolver todos los colores de su interfaz desde una única fuente de tema, de modo que ningún componente, página o componente visual declare un valor de color literal.

#### Scenario: Componentes sin colores literales

- **WHEN** se revisan los archivos de presentación del cliente
- **THEN** no contienen valores de color literales (hexadecimal, rgb, rgba o hsl) y todos los colores se resuelven desde el tema

#### Scenario: Cambio de color en un solo lugar

- **WHEN** se modifica un color del tema
- **THEN** todas las pantallas reflejan el cambio sin editar ningún componente

### Requirement: Tokens de la identidad visual

El cliente SHALL declarar en el tema el primario #1F4E79, el primario oscuro #163A59, el acento #2E7D32, el fondo #F4F6FA, la superficie #FFFFFF, el texto #111827, el texto secundario #4B5563 y el divisor #E5E7EB.

#### Scenario: Colores disponibles en el tema

- **WHEN** una pantalla necesita el color primario, el fondo, la superficie o el texto secundario
- **THEN** lo obtiene de una ranura del tema y no de un valor escrito en el componente

#### Scenario: Radios de la identidad

- **WHEN** se revisan las tarjetas, los botones y los campos
- **THEN** las tarjetas usan un radio de 16 px y los botones y los campos un radio de 12 px

#### Scenario: Sombras suaves

- **WHEN** se revisan las tarjetas y los elementos elevados
- **THEN** usan sombras suaves del tema, sin bordes duros ni sombras marcadas

### Requirement: Contraste AA de la paleta

El cliente SHALL mantener una relación de contraste de al menos 4.5:1 en el texto y de al menos 3:1 en los elementos gráficos esenciales para todos los pares de color que introduce la identidad.

#### Scenario: Texto sobre el fondo y la superficie

- **WHEN** se mide el texto principal y el texto secundario sobre el fondo y sobre la superficie
- **THEN** ambos alcanzan al menos 4.5:1

#### Scenario: Texto blanco sobre el degradado

- **WHEN** se mide el texto blanco del hero y del panel de acceso sobre el extremo más claro del degradado
- **THEN** alcanza al menos 4.5:1

#### Scenario: Botones sobre fondos claros

- **WHEN** un botón se muestra sobre la superficie o el fondo claros
- **THEN** el texto del botón alcanza al menos 4.5:1

#### Scenario: Elementos gráficos esenciales

- **WHEN** se miden la barra de puntaje, las estrellas y los bordes que comunican información
- **THEN** alcanzan al menos 3:1 contra el color que tienen detrás

### Requirement: Barra de navegación como superficie clara

El cliente SHALL presentar la barra de navegación sobre superficie blanca con un borde inferior del color divisor y el nombre SkillMatch en el color primario.

#### Scenario: Aspecto de la barra

- **WHEN** se abre cualquier pantalla
- **THEN** la barra muestra fondo blanco, borde inferior del color divisor y el nombre SkillMatch en el color primario

#### Scenario: Enlaces y botones legibles

- **WHEN** se revisan los enlaces y los botones de la barra
- **THEN** su texto alcanza al menos 4.5:1 sobre la superficie blanca

#### Scenario: Foco visible sobre la superficie clara

- **WHEN** un control de la barra recibe el foco con el teclado
- **THEN** el indicador de foco sigue siendo visible sobre la superficie clara

### Requirement: Degradado de la identidad

El cliente SHALL usar un degradado del color primario al acento cuyo extremo más claro no sea más claro que el acento, expuesto como un valor reutilizable del tema.

#### Scenario: Extremo más claro acotado

- **WHEN** se revisa el degradado
- **THEN** su extremo más claro no es más claro que el color de acento

#### Scenario: Reutilización del degradado

- **WHEN** el hero de la página de inicio y el panel de acceso muestran el degradado
- **THEN** usan el mismo valor del tema
