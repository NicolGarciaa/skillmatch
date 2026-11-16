# Delta de especificación: espacio de trabajo (ajuste)

## Propósito

Mejorar el espaciado, el orden visual y la disposición responsiva de las vistas autenticadas para que la información sea más clara y consistente, sin alterar la lógica de negocio ni los datos mostrados.

## Requisitos ADICIONADOS

### Requisito: Contenedor y ritmo de espaciado consistentes

Las vistas del espacio de trabajo SHALL respetar un ancho máximo de contenido de 1200 px, un margen superior de 32 px bajo la barra y una separación vertical de 24 px entre tarjetas o bloques principales.

#### Escenario: Ritmo vertical uniforme

- **WHEN** una persona navega por Calificaciones, Mis acuerdos, Coincidencias, Certificación o Mi perfil
- **THEN** el contenido principal se alinea dentro de un contenedor de máximo 1200 px con 32 px de separación bajo la barra y 24 px entre tarjetas o secciones, sin solapamientos

### Requisito: Calificaciones con jerarquía y columnas claras

La vista de Calificaciones SHALL presentar sus secciones con separación clara y disposición adaptable.

#### Escenario: Separación y estructura de calificaciones

- **WHEN** se abre la vista de Calificaciones
- **THEN** el título tiene margen superior visible, las tarjetas no se tocan entre sí y la sección "Intercambios por calificar" no muestra una línea divisoria duplicada

#### Escenario: Columnas de calificaciones recibidas y hechas

- **WHEN** la vista de Calificaciones se muestra con 900 px de ancho o más
- **THEN** "Calificaciones que recibiste" y "Calificaciones que hiciste" se presentan en 2 columnas
- **WHEN** el ancho es menor que 900 px
- **THEN** esas secciones se apilan en 1 columna

### Requisito: Mis acuerdos con cuadrícula, moneda uniforme y estado vacío

La vista Mis acuerdos SHALL ordenar propuestas en cuadrícula adaptable, formatear todos los montos en moneda colombiana y comunicar claramente la ausencia de acuerdos.

#### Escenario: Cuadrícula de propuestas

- **WHEN** hay propuestas o acuerdos para mostrar
- **THEN** se presentan en 2 columnas desde 900 px y en 1 columna en móvil

#### Escenario: Formato de moneda en todos los montos

- **WHEN** se muestran valores monetarios en la vista de acuerdos, incluida la frase de compensación del resultado
- **THEN** todos los montos usan formato `es-CO` mediante `Intl.NumberFormat` (ej. "$ 15.000")

#### Escenario: Estado vacío informativo

- **WHEN** no existen acuerdos para mostrar
- **THEN** se muestra un estado vacío con ícono y texto breve, sin apariencia de error

### Requisito: Coincidencias con filtros, contador y tarjetas alineadas

La vista de Coincidencias SHALL organizar filtros, contador y tarjetas para facilitar el escaneo y mantener alturas uniformes.

#### Escenario: Filtros y contador

- **WHEN** se muestra la vista de Coincidencias
- **THEN** los filtros se disponen en una sola fila (apilados en móvil) con 16 px de margen inferior antes del contador "N coincidencias encontradas"

#### Escenario: Cuadrícula de tarjetas uniforme

- **WHEN** se listan coincidencias
- **THEN** las tarjetas se muestran en cuadrícula 3 → 2 → 1 columnas según el ancho, todas con la misma altura por fila, con contenido en columna flexible, insignias ajustadas al ancho y barra de compatibilidad/desglose alineados

### Requisito: Certificación con introducción única y tarjetas por habilidad

La vista de Certificación SHALL evitar texto duplicado y presentar cada habilidad o solicitud como una tarjeta con estado visible.

#### Escenario: Introducción sin repetición

- **WHEN** se abre la vista de Certificación
- **THEN** se muestra una sola frase de introducción que resume el propósito de la sección

#### Escenario: Tarjeta por habilidad con estado y contador

- **WHEN** se listan habilidades o solicitudes de certificación
- **THEN** cada una se presenta en una tarjeta con insignia de estado visible y, donde se ingresa evidencia, con contador de caracteres visible

### Requisito: Mi perfil con bloques en columnas en escritorio

La vista Mi perfil SHALL conservar su estructura general y aprovechar el ancho en pantallas grandes.

#### Escenario: Reputación y datos en dos columnas

- **WHEN** la vista Mi perfil se muestra con 900 px de ancho o más
- **THEN** los bloques "Reputación" y "Datos de la cuenta" se presentan en 2 columnas
- **WHEN** el ancho es menor que 900 px
- **THEN** esos bloques se apilan en 1 columna
