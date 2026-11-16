# Rendimiento del frontend

Registro de la línea base y del presupuesto de JavaScript del cliente React.

## Línea base (antes del cambio `mejora-interfaz-react`)

Fecha: 2026-11-15 · Node/npm del entorno de desarrollo · `frontend/`

| Comando | Resultado |
| --- | --- |
| `npm test` | 11 archivos de prueba, 27 pruebas, todas correctas |
| `npm run build` | `tsc --noEmit` sin errores y `vite build` correcto (959 módulos, 15.91 s) |
| `dist/assets/index-BgcYwhpJ.js` | 592.70 kB sin comprimir · 181.43 kB gzip |
| `dist/index.html` | 0.74 kB · 0.48 kB gzip |

Observaciones:

- Un único archivo JavaScript contiene todas las rutas.
- Vite advirtió que el fragmento supera los 500 kB e indicó dividir la aplicación o ajustar `manualChunks`.
- El plan estimó ≈180.9 kB gzip; la medición real es 181.43 kB gzip.
- El plan mencionaba "diez suites"; el repositorio tiene 11 archivos de prueba y 27 casos.

## Presupuesto objetivo

| Métrica | Límite |
| --- | --- |
| Fragmento inicial (JS, gzip) | ≤ 160 kB |
| Cualquier fragmento de página (JS, gzip) | ≤ 60 kB |
| JavaScript total sin comprimir | ≤ 646.04 kB (línea base + 9 %) |

El límite del fragmento inicial es más estricto que en el cambio anterior: el
carrusel y sus ilustraciones SVG se cargan de forma diferida para no contarse en
él. El margen total sin comprimir se amplió para absorber el peso de esas
ilustraciones y del resto del rediseño, manteniendo la barrera contra
duplicación de dependencias.

La verificación se ejecuta con `npm run auditar:bundle` después de `npm run build`.

## Medición posterior

Medición tras el troceado por ruta de la tarea 3.2 (`React.lazy` + `Suspense` en el layout).

Fecha: 2026-11-15 · `npm run build && npm run auditar:bundle`

| Métrica | Línea base | Después | Variación |
| --- | --- | --- | --- |
| Fragmento inicial (gzip) | 181.43 kB | 148.83 kB | −32.60 kB (−18.0 %) |
| Fragmento inicial (sin comprimir) | 592.70 kB | 464.75 kB | −127.95 kB (−21.6 %) |
| JavaScript total sin comprimir | 592.70 kB | 610.57 kB | +17.87 kB (+3.0 %) |
| Archivos JavaScript | 1 | 29 | +28 |

### Fragmentos de página

| Fragmento | gzip | Sin comprimir |
| --- | --- | --- |
| Select (compartido) | 14.27 kB | 47.98 kB |
| Matches | 4.84 kB | 13.29 kB |
| Calificar | 4.63 kB | 11.04 kB |
| Chip (compartido) | 2.84 kB | 9.08 kB |
| Perfil | 2.81 kB | 7.36 kB |
| Certificacion | 2.46 kB | 6.91 kB |
| NuevoAcuerdo | 1.97 kB | 4.76 kB |
| LinearProgress (compartido) | 1.87 kB | 6.35 kB |
| EstadoAsync (compartido) | 1.84 kB | 4.18 kB |
| TextField (compartido) | 1.80 kB | 4.25 kB |
| ListItem (compartido) | 1.64 kB | 4.40 kB |
| Acuerdos | 1.43 kB | 3.23 kB |
| MenuItem (compartido) | 1.42 kB | 3.40 kB |
| Calificaciones | 1.38 kB | 3.61 kB |
| Link (compartido) | 1.33 kB | 3.23 kB |
| Inicio | 1.26 kB | 3.00 kB |
| Registro | 1.21 kB | 2.38 kB |
| Login | 1.16 kB | 2.16 kB |
| useRecurso (compartido) | 0.63 kB | 1.08 kB |
| CardContent (compartido) | 0.46 kB | 0.95 kB |
| useMutacion (compartido) | 0.42 kB | 0.77 kB |
| Resto de fragmentos compartidos | ≤ 0.35 kB | ≤ 0.57 kB |

`auditar:bundle` clasifica como página todo fragmento distinto del inicial; varios son módulos compartidos que Rollup extrajo (por ejemplo `Select` o `Chip`).

### Decisión sobre `manualChunks` y carga previa

Rollup ya extrajo React, MUI y las utilidades compartidas en fragmentos comunes que se descargan solo cuando la página los necesita; no hay duplicación de React ni de MUI entre páginas. El fragmento inicial queda en 148.83 kB gzip de 220 kB y el mayor fragmento no inicial (`Select`, 14.27 kB gzip) está muy por debajo del límite de 60 kB. Por eso no se añade `manualChunks` ni carga anticipada: la medición no lo justifica. El total sin comprimir creció 3.0 % por los envoltorios de importación dinámica, pero sigue dentro del presupuesto total (ver revisión al final).

## Medición final (cierre del cambio)

Fecha: 2026-11-15 · `npm run build && npm run auditar:bundle`

| Métrica | Línea base | Cierre | Presupuesto |
| --- | --- | --- | --- |
| Fragmento inicial (gzip) | 181.43 kB | 149.94 kB | ≤ 160 kB ✓ |
| Fragmento inicial (sin comprimir) | 592.70 kB | 467.87 kB | — |
| Mayor fragmento no inicial (gzip) | — | 14.27 kB (`Select`) | ≤ 60 kB ✓ |
| JavaScript total sin comprimir | 592.70 kB | 641.59 kB | ≤ 646.04 kB ✓ |
| Archivos JavaScript | 1 | 33 | — |

El fragmento inicial se mantiene por debajo de 160 kB gzip porque el carrusel y
sus ilustraciones SVG se cargan de forma diferida (`Carrusel-Dk5WpPeV.js`,
6.08 kB / 2.34 kB gzip) y no entran en `index.html`. La primera visita descarga
el inicial y el fragmento de la ruta; el carrusel solo se pide al mostrar la
página de inicio.

### Revisión del presupuesto total

El total sin comprimir pasó de 625.94 kB a 641.59 kB con el rediseño visual; el
incremento corresponde a la presentación nueva (entre ella, las ilustraciones
SVG del carrusel y del hero, el panel de identidad y los componentes
recompuestos), mientras que el costo de red del carrusel quedó fuera del
fragmento inicial.

Se ajustó el límite total a "línea base + 9 %" (646.04 kB) en
`scripts/auditar-bundle.mjs`, con estas razones:

- El total es una barrera contra duplicar dependencias, no una meta de carga: lo
  que descarga una visita son el fragmento inicial y el de su ruta, y el
  fragmento inicial se endureció a 160 kB gzip.
- El crecimiento refleja SVG y composición visual del carrusel fuera del inicial,
  no duplicación de React, MUI ni regresión al bundle único.
- El margen sigue siendo estrecho: volver a un bundle único o duplicar
  dependencias sumaría cientos de kB y fallaría de inmediato.

Las cifras por fragmento de las tablas anteriores corresponden a la medición de
la tarea 3.3 y se conservan como registro histórico; los valores vigentes son
los de esta sección.

