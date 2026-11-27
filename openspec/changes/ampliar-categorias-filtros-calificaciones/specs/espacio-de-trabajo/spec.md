# Delta de especificación: espacio-de-trabajo

## MODIFIED Requirements

### Requirement: Tarjetas en una columna

Las pantallas de perfil, acuerdos y certificación SHALL organizar su contenido en tarjetas apiladas en una sola columna. La pantalla de calificaciones SHALL distribuir sus cuatro tarjetas según el requisito «Distribución de las tarjetas de Calificaciones».

#### Scenario: Apilado en una columna

- **WHEN** se abre perfil, acuerdos o certificación
- **THEN** sus tarjetas se apilan en una columna sin desplazamiento horizontal

#### Scenario: Secciones identificables

- **WHEN** un lector de pantalla recorre la pantalla
- **THEN** cada tarjeta se anuncia con el encabezado que la identifica

## ADDED Requirements

### Requirement: Filtros combinables de coincidencias

La fila de filtros de Coincidencias SHALL conservar Categoría, Solo match mutuo, Solo certificadas y Ordenar por, y SHALL añadir búsqueda de texto, compatibilidad mínima, calificación mínima, rango de valor en COP y un botón «Limpiar filtros». Todos los filtros SHALL poder combinarse y SHALL apilarse en anchos reducidos.

#### Scenario: Controles disponibles

- **WHEN** se abre Coincidencias con al menos una búsqueda propia
- **THEN** la fila muestra los controles existentes y los nuevos en la misma card de filtros

#### Scenario: Combinación simultánea

- **WHEN** se eligen categoría, texto, compatibilidad mínima, calificación mínima y rango de valor
- **THEN** los resultados cumplen todas las condiciones a la vez

#### Scenario: Apilado en móvil

- **WHEN** el ancho disponible es reducido
- **THEN** los controles se apilan sin desplazamiento horizontal de la página

#### Scenario: Limpiar filtros

- **WHEN** se activa «Limpiar filtros»
- **THEN** categoría, mutuo, certificadas, texto, umbrales y rango vuelven a sus valores iniciales y el orden elegido se conserva

### Requirement: Aplicación local de filtros nuevos

Los filtros nuevos SHALL aplicarse en el navegador sobre la lista de coincidencias ya cargada: el texto se compara con el nombre de la persona o de la habilidad sin distinguir mayúsculas ni tildes, la compatibilidad y la calificación son mínimos inclusivos, y el valor COP es un rango inclusivo, sin reconsultar al backend ni alterar los puntajes recibidos.

#### Scenario: Búsqueda por texto

- **WHEN** se escribe un fragmento del nombre de la persona o de la habilidad
- **THEN** solo permanecen las coincidencias cuyo nombre o habilidad contiene ese fragmento

#### Scenario: Umbrales mínimos

- **WHEN** se elige compatibilidad mínima del 50 % o calificación mínima de 4+
- **THEN** solo permanecen las coincidencias con puntaje o promedio igual o superior al umbral, y las personas sin calificaciones quedan fuera de un umbral de calificación

#### Scenario: Rango de valor

- **WHEN** se escriben un mínimo y un máximo en COP
- **THEN** solo permanecen las coincidencias cuyo valor está dentro del rango y los importes se muestran con formato `es-CO`

#### Scenario: Puntaje intacto

- **WHEN** se aplican filtros nuevos
- **THEN** el puntaje y su desglose siguen siendo los devueltos por el backend

### Requirement: Opciones de orden ampliadas

El control «Ordenar por» SHALL ofrecer «Mayor compatibilidad», «Mayor valor», «Nombre» y «Mejor reputación», ordenando respectivamente por puntaje, valor, nombre y promedio de reputación, con las personas sin calificaciones al final cuando se elige «Mejor reputación».

#### Scenario: Opciones visibles

- **WHEN** se abre el selector «Ordenar por»
- **THEN** aparecen las cuatro opciones indicadas sin duplicados funcionales

#### Scenario: Orden por reputación

- **WHEN** se elige «Mejor reputación»
- **THEN** las coincidencias se ordenan por promedio descendente y las que no tienen calificaciones aparecen al final sin valores inventados

#### Scenario: Órdenes previos

- **WHEN** se elige «Mayor valor» o «Nombre»
- **THEN** el orden se mantiene igual que antes de este cambio

### Requirement: Contador y estado vacío filtrado

El contador «N coincidencias encontradas» SHALL reflejar la cantidad resultante después de aplicar todos los filtros. Cuando el resultado sea cero a causa de los filtros, SHALL mostrarse un estado vacío con ícono, el texto exacto «No hay coincidencias con estos filtros» y un botón «Limpiar filtros».

#### Scenario: Contador con filtros

- **WHEN** se aplica cualquier combinación de filtros
- **THEN** el contador indica la cantidad de tarjetas visibles y ninguna otra cifra

#### Scenario: Vacío por filtros

- **WHEN** los filtros dejan cero coincidencias
- **THEN** aparece el ícono, el texto «No hay coincidencias con estos filtros» y el botón «Limpiar filtros»

#### Scenario: Vacío sin filtros

- **WHEN** no hay coincidencias y no hay filtros aplicados
- **THEN** se conserva el mensaje de ausencia de resultados existente

### Requirement: Distribución de las tarjetas de Calificaciones

Las cuatro tarjetas «Tu reputación», «Intercambios por calificar», «Calificaciones que recibiste» y «Calificaciones que hiciste» SHALL compartir una única estructura de distribución con 24 px de separación vertical y horizontal, sin márgenes adicionales que las acerquen. Las dos últimas SHALL usar dos columnas desde 900 px y una columna por debajo, con 16 px entre el título y el contenido en cada tarjeta.

#### Scenario: Separación única

- **WHEN** se abre Calificaciones en cualquier ancho
- **THEN** las cuatro tarjetas pertenecen a un mismo contenedor con 24 px de separación en ambos ejes y ninguna tarjeta toca a otra

#### Scenario: Dos y una columna

- **WHEN** el ancho es de 900 px o más
- **THEN** «Calificaciones que recibiste» y «Calificaciones que hiciste» se muestran en dos columnas
- **WHEN** el ancho es menor
- **THEN** esas dos tarjetas se apilan en una columna

#### Scenario: Título y contenido

- **WHEN** se inspecciona cualquiera de las cuatro tarjetas
- **THEN** hay 16 px entre su título y su contenido y no hay márgenes sueltos que alteren la separación del contenedor
