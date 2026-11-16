# Delta de especificación: carrusel de inicio (ajuste)

## Propósito

Actualizar el carrusel "Novedades" de la página de inicio para mostrar fotografías locales representativas de cada beneficio, con presentación estable y carga eficiente, preservando el comportamiento y la accesibilidad existentes.

## Requisitos ADICIONADOS

### Requisito: Diapositivas con imágenes locales y contenido definido

El carrusel SHALL mostrar cuatro diapositivas con la imagen, el texto alternativo y el mensaje asignados a cada beneficio, usando recursos servidos desde `public`.

#### Escenario: Contenido de cada diapositiva

- **WHEN** una persona recorre las diapositivas del carrusel "Novedades"
- **THEN** se presentan exactamente estas asociaciones: slide 1 (`/img/carrusel/slide-1.webp`) "Intercambia lo que sabes" con alt "Persona trabajando en su computador portátil"; slide 2 (`/img/carrusel/slide-2.webp`) "Encuentra coincidencias" con alt "Dos personas conversando en una mesa"; slide 3 (`/img/carrusel/slide-3.webp`) "Compensación calculada y transparente" con alt "Calculadora y cuaderno sobre un escritorio"; slide 4 (`/img/carrusel/slide-4.webp`) "Construye confianza" con alt "Apretón de manos con entrega de un certificado"

#### Escenario: Sin palabras prohibidas

- **WHEN** se revisa el texto visible del carrusel
- **THEN** no aparecen las palabras "justo" ni "justos"

### Requisito: Presentación estable y responsiva de la imagen

La imagen de cada diapositiva SHALL mostrarse con proporción y dimensiones fijas para evitar saltos de diseño en distintos anchos y entre imágenes de distinto tamaño original.

#### Escenario: Disposición en escritorio y móvil

- **WHEN** el carrusel se visualiza en escritorio
- **THEN** la imagen se ubica a la derecha ocupando el 45 % con bordes redondeados de 16 px
- **WHEN** el carrusel se visualiza en móvil
- **THEN** la imagen se muestra encima del texto manteniendo la misma proporción visual

#### Escenario: Proporción y ajuste uniforme

- **WHEN** se renderiza cualquier diapositiva
- **THEN** el contenedor de la imagen tiene proporción fija 3:2, la imagen usa `object-fit: cover` y `object-position: center`, y declara atributos `width` y `height` fijos (600 y 400) para evitar cambios de disposición

### Requisito: Carga progresiva y respaldo ante fallos

Las imágenes del carrusel SHALL cargarse de forma que prioricen la primera diapositiva y ofrezcan un respaldo visual si un recurso no está disponible.

#### Escenario: Priorización de carga

- **WHEN** se carga la página de inicio
- **THEN** la imagen de la primera diapositiva se carga de inmediato y las imágenes de las demás diapositivas usan `loading="lazy"`

#### Escenario: Respaldo SVG si falla la imagen

- **WHEN** una imagen del carrusel falta o falla al cargar (`onError`)
- **THEN** se muestra la ilustración SVG decorativa correspondiente como respaldo sin romper la disposición ni la accesibilidad de la diapositiva

### Requisito: Comportamiento y accesibilidad preservados

El carrusel SHALL conservar sus controles y comportamientos accesibles existentes.

#### Escenario: Controles y preferencias de movimiento

- **WHEN** una persona interactúa con el carrusel
- **THEN** siguen disponibles flechas, indicadores y navegación por teclado; el avance se pausa al pasar el cursor o al recibir foco; y se respeta `prefers-reduced-motion` según el comportamiento vigente
