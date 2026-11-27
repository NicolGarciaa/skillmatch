# Delta de especificación: catalogo-categorias

## Purpose

Define el catálogo único de categorías de habilidades y su disponibilidad constante en el alta de habilidades y en los filtros de coincidencias, incluidos los cambios de sesión dentro de una misma carga de la aplicación.

## ADDED Requirements

### Requirement: Catálogo ampliado sin renombrados

El catálogo de categorías SHALL conservar los nombres existentes y SHALL incorporar las categorías nuevas sin duplicados, de modo que la selección disponible sea: Programación, Diseño, Idiomas, Música, Marketing, Matemáticas, Otro, Diseño gráfico, Educación y tutorías, Fotografía y video, Redacción y traducción, Contabilidad y finanzas, Cocina, Deporte y bienestar, Manualidades y Mantenimiento y reparaciones.

#### Scenario: Nombres conservados

- **WHEN** se abre el selector de categorías en el alta de habilidades o en Coincidencias
- **THEN** aparecen los nombres existentes sin renombrar y las categorías nuevas sin repeticiones

#### Scenario: Habilidades guardadas

- **WHEN** una habilidad guardada usa una categoría ya existente
- **THEN** sigue mostrándose y enviándose con ese mismo nombre sin exigir migración de datos

### Requirement: Fuente única para formulario y filtro

El formulario de habilidades y el filtro de categoría de Coincidencias SHALL tomar las opciones de la misma lista de categorías de la sesión, sin mantener copias divergentes en la interfaz.

#### Scenario: Misma lista en dos pantallas

- **WHEN** se comparan las opciones del formulario de habilidades y del filtro de Coincidencias
- **THEN** ambas muestran exactamente el mismo catálogo y en el mismo orden

#### Scenario: Sin copia local divergente

- **WHEN** cambia el catálogo de la sesión
- **THEN** los dos selectores reflejan el cambio sin editar listas separadas en las pantallas

### Requirement: Catálogo disponible tras cambiar la sesión

La sesión SHALL conservar o repoblar el catálogo de categorías después de cerrar e iniciar sesión dentro de la misma carga de la aplicación, de modo que el selector nunca quede sin opciones por ese motivo.

#### Scenario: Cerrar y volver a iniciar sesión

- **WHEN** una persona cierra sesión y vuelve a entrar sin recargar la página
- **THEN** el formulario de habilidades muestra el catálogo completo al abrir «Categoría»

#### Scenario: Carga inicial

- **WHEN** se abre una pantalla protegida con la sesión ya comprobada
- **THEN** el catálogo está presente antes de que la persona interactúe con el selector
