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

### Requirement: Degradado de la identidad

El cliente SHALL usar un degradado del color primario al acento cuyo extremo más claro no sea más claro que el acento, expuesto como un valor reutilizable del tema.

#### Scenario: Extremo más claro acotado

- **WHEN** se revisa el degradado
- **THEN** su extremo más claro no es más claro que el color de acento

#### Scenario: Reutilización del degradado

- **WHEN** el hero de la página de inicio y el panel de acceso muestran el degradado
- **THEN** usan el mismo valor del tema

### Requirement: Logotipo en la barra de navegación

La barra de navegación SHALL representar la marca con `logo-horizontal-blanco.png` a 40 px de alto y ancho automático, y SHALL usar `logo-icono-blanco.png` a 36 px de alto en viewports menores a 600 px. Todo el logotipo SHALL ser un enlace a Inicio con nombre accesible «SkillMatch», foco visible y texto alternativo «SkillMatch».

#### Scenario: Barra en pantalla amplia

- **WHEN** se abre cualquier pantalla con un ancho de 600 px o más
- **THEN** la barra muestra el fondo primario del tema y `logo-horizontal-blanco.png` a 40 px de alto, sin el nombre de la marca como texto

#### Scenario: Barra en pantalla pequeña

- **WHEN** el ancho disponible es menor que 600 px
- **THEN** la barra muestra `logo-icono-blanco.png` a 36 px de alto en lugar de la versión horizontal

#### Scenario: Enlace y foco del logotipo

- **WHEN** se activa el logotipo de la barra
- **THEN** la aplicación navega a Inicio
- **WHEN** el enlace recibe el foco con el teclado
- **THEN** el indicador de foco permanece visible sobre el fondo primario del tema

#### Scenario: Carga inmediata

- **WHEN** se carga una pantalla
- **THEN** la imagen del logotipo de la barra se solicita de inmediato, sin esperar a que el usuario desplace la página

### Requirement: Logotipo en el pie de página

El pie de página SHALL mostrar `logo-horizontal-blanco.png` a 32 px de alto sobre el fondo primario del tema, con texto alternativo vacío por ser decorativo, y SHALL omitir el nombre de la marca en su texto.

#### Scenario: Presentación del pie

- **WHEN** una persona llega al pie de página en cualquier vista
- **THEN** el pie muestra el logotipo horizontal blanco a 32 px de alto y el texto del pie no contiene «SkillMatch»

#### Scenario: Lectura por tecnología de asistencia

- **WHEN** una tecnología de asistencia recorre el pie
- **THEN** el logotipo decorativo no anuncia el nombre de la marca y el texto restante describe el proyecto

#### Scenario: Carga diferida del pie

- **WHEN** se carga una pantalla
- **THEN** la imagen del pie se difiere hasta que sea necesaria

### Requirement: Identificación de la pestaña del navegador

La aplicación SHALL identificar la pestaña y el icono de la aplicación instalada con los archivos de marca existentes, y SHALL declarar el azul del tema como color del navegador.

#### Scenario: Iconos de la pestaña

- **WHEN** se abre la aplicación en un navegador
- **THEN** la pestaña usa `favicon.ico` con `sizes="any"` y declara `favicon-512.png` como icono táctil de la aplicación

#### Scenario: Color del navegador

- **WHEN** el navegador o el sistema muestra los colores de la aplicación
- **THEN** usa el azul primario definido en el tema

### Requirement: Imágenes de marca accesibles y resistentes a fallos

Cada imagen de marca SHALL declarar ancho y alto fijos para reservar su espacio, SHALL cargarse de inmediato solo en la barra y de forma diferida en el pie y en el acceso, y SHALL mostrar el texto «SkillMatch» con el estilo vigente del tema cuando el recurso no se pueda cargar.

#### Scenario: Dimensiones reservadas

- **WHEN** se inspecciona cualquiera de las imágenes de marca
- **THEN** declara atributos de ancho y alto fijos y su carga no provoca un salto de diseño

#### Scenario: Política de carga

- **WHEN** se comparan las imágenes de barra, pie y acceso
- **THEN** solo la imagen de la barra se carga de inmediato y las demás se cargan de forma diferida

#### Scenario: Fallo de una imagen

- **WHEN** un archivo de imagen de marca no se puede cargar
- **THEN** aparece el texto «SkillMatch» con los estilos del tema en el lugar de la imagen y, si estaba dentro del enlace de Inicio, el enlace sigue siendo operativo
