# Delta de especificación: identidad visual

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: Barra de navegación como superficie clara

**Reason**: La identidad de la barra pasó a fondo azul con contenido en blanco y ahora la marca se representa con el logotipo, por lo que el requisito de superficie blanca con el nombre como texto contradice la interfaz vigente.

**Migration**: No requiere acción de la persona usuaria: la barra azul ya está implementada y el logotipo sustituye al texto sin cambiar destinos ni controles.
