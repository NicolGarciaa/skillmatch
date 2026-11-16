# Inicio público Specification

## Purpose

Define la composición de la página pública de inicio: el hero con ilustración, el bloque que explica cómo funciona el intercambio y la franja que resume el proyecto con cifras reales.

## Requirements

### Requirement: Hero de dos columnas

La página de inicio SHALL presentar un hero con el texto a la izquierda ocupando alrededor del 55 % del ancho y una ilustración SVG a la derecha con el 45 %, y SHALL apilarlos en una sola columna por debajo de 900 px.

#### Scenario: Dos columnas en pantallas anchas

- **WHEN** se abre la página de inicio con 900 px de ancho o más
- **THEN** el texto ocupa la columna izquierda y la ilustración la derecha, en una sola fila

#### Scenario: Una columna en pantallas angostas

- **WHEN** el ancho disponible es menor que 900 px
- **THEN** el texto y la ilustración se apilan en una sola columna sin desplazamiento horizontal

#### Scenario: Ilustración decorativa

- **WHEN** un lector de pantalla recorre el hero
- **THEN** la ilustración se ignora y el título y el texto siguen siendo el contenido principal

### Requirement: Bloque "Cómo funciona"

La página de inicio SHALL mostrar cuatro tarjetas, cada una con un ícono, un título y una descripción, en una cuadrícula que pasa de 4 a 2 a 1 columnas según el ancho disponible.

#### Scenario: Cuatro tarjetas con ícono

- **WHEN** se abre la página de inicio
- **THEN** se ven cuatro tarjetas, cada una con un ícono, un título y una descripción

#### Scenario: Reflujo de la cuadrícula

- **WHEN** el ancho disponible se reduce
- **THEN** la cuadrícula pasa de cuatro a dos columnas y de dos a una sin desplazamiento horizontal

#### Scenario: Íconos decorativos

- **WHEN** un lector de pantalla recorre las tarjetas
- **THEN** los íconos no aportan ruido y el título de cada tarjeta es su encabezado

### Requirement: Franja de métricas con cifras reales

La página de inicio SHALL mostrar una franja de métricas con la cantidad de pruebas del backend, la cantidad de pruebas del frontend y la cantidad de rutas de la API, tomadas de valores reales y verificables y nunca inventadas.

#### Scenario: Coincidencia con el proyecto

- **WHEN** se cuentan las pruebas del backend, las pruebas del frontend y las rutas de `/api/v1`
- **THEN** las cifras de la franja coinciden con esos totales

#### Scenario: Cifras etiquetadas

- **WHEN** una persona lee la franja
- **THEN** cada cifra tiene una etiqueta que dice qué mide
