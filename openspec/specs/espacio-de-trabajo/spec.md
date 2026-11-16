# Espacio de trabajo Specification

## Purpose

Define la composición de las pantallas de trabajo del cliente: sus tarjetas, el alta de habilidades, la cuadrícula de coincidencias con puntaje, certificación y reputación, y los estados de carga y de lista vacía.

## Requirements

### Requirement: Tarjetas en una columna

Las pantallas de perfil, acuerdos, certificación y calificaciones SHALL organizar su contenido en tarjetas apiladas en una sola columna.

#### Scenario: Apilado en una columna

- **WHEN** se abre cualquiera de esas pantallas
- **THEN** sus tarjetas se apilan en una columna sin desplazamiento horizontal

#### Scenario: Secciones identificables

- **WHEN** un lector de pantalla recorre la pantalla
- **THEN** cada tarjeta se anuncia con el encabezado que la identifica

### Requirement: Alta de habilidad en dos columnas

El formulario para agregar una habilidad SHALL mostrar los campos Tipo y Categoría en dos columnas y SHALL apilarlos en una columna cuando el ancho es reducido.

#### Scenario: Tipo y Categoría lado a lado

- **WHEN** se abre el alta de habilidad con ancho suficiente
- **THEN** los campos Tipo y Categoría se muestran en dos columnas

#### Scenario: Apilados en pantallas angostas

- **WHEN** el ancho disponible es reducido
- **THEN** Tipo y Categoría se apilan sin desplazamiento horizontal

#### Scenario: Resto del formulario intacto

- **WHEN** una persona completa y envía el alta
- **THEN** el resto de los campos, los mensajes y el envío funcionan igual que antes del rediseño

### Requirement: Cuadrícula de coincidencias

La pantalla de coincidencias SHALL presentar sus resultados en una cuadrícula que pasa de 3 a 2 a 1 columnas según el ancho disponible.

#### Scenario: Tres columnas en escritorio

- **WHEN** se abre coincidencias con ancho de escritorio
- **THEN** los resultados se muestran en tres columnas

#### Scenario: Reflujo a dos y a una columna

- **WHEN** el ancho disponible se reduce
- **THEN** la cuadrícula pasa a dos columnas y luego a una sin desplazamiento horizontal

#### Scenario: Tarjetas sin recortes

- **WHEN** las tarjetas comparten fila
- **THEN** mantienen la misma altura y ninguna queda recortada ni estirada de forma incorrecta

### Requirement: Puntaje como barra de progreso

Cada coincidencia SHALL mostrar su puntaje de 0 a 100 como una barra de progreso acompañada de su valor numérico.

#### Scenario: Barra con su valor

- **WHEN** se muestra una coincidencia
- **THEN** el puntaje aparece como barra de progreso y su valor numérico es visible

#### Scenario: Valor accesible

- **WHEN** un lector de pantalla recorre la tarjeta
- **THEN** la barra expone el puntaje y la escala en la que se mide

#### Scenario: Extremos del rango

- **WHEN** el puntaje es 0 o 100
- **THEN** la barra lo representa sin salirse de su rango

### Requirement: Certificación y reputación en la tarjeta

Cada coincidencia SHALL indicar con texto si la habilidad está certificada y SHALL mostrar la reputación de la persona con estrellas y su valor cuando existe.

#### Scenario: Insignia de certificación

- **WHEN** una habilidad está certificada
- **THEN** la tarjeta muestra la insignia "Certificada" con texto, no solo con color

#### Scenario: Reputación visible

- **WHEN** la persona tiene calificaciones
- **THEN** la tarjeta muestra las estrellas, el promedio y la cantidad de calificaciones

#### Scenario: Sin reputación

- **WHEN** la persona no tiene calificaciones
- **THEN** la tarjeta no muestra estrellas vacías ni valores inventados

### Requirement: Estados de carga y vacío

Las pantallas de trabajo SHALL mostrar un estado de carga con la forma del contenido esperado y un estado vacío con explicación y acción siguiente.

#### Scenario: Carga con la forma del contenido

- **WHEN** los datos todavía no llegaron
- **THEN** se muestra un marcador con la forma del contenido esperado y la pantalla no queda en blanco

#### Scenario: Vacío con acción siguiente

- **WHEN** la consulta es válida y no devuelve resultados
- **THEN** se explica la ausencia de resultados y se ofrece la acción siguiente

#### Scenario: El vacío no se presenta como error

- **WHEN** se muestra un estado vacío
- **THEN** su tono y su mensaje lo distinguen de un error
