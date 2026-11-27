# Propuesta

## Why

El menú «Categoría» del alta de habilidades puede abrirse sin opciones: el catálogo vive en `backend/config.py` y llega al cliente por `/api/v1/session`, pero `cerrarSesion` vacía la lista y `iniciarSesion` no la recupera, de modo que un ciclo cerrar/iniciar sesión dentro de la misma carga deja `categorias` en vacío. El cambio visual reciente no tocó ese flujo: se limitó a reubicar tarjetas. Además, el catálogo actual es corto, Coincidencias solo ofrece cuatro controles y las cuatro tarjetas de Calificaciones no dependen de un único contenedor de espaciado.

## What Changes

- Diagnosticar y corregir la causa del menú vacío como primera tarea: repoblar el catálogo de la sesión después de iniciar y cerrar sesión, sin duplicar la lista en el cliente.
- Ampliar el catálogo único de categorías conservando los nombres ya existentes y agregando las categorías solicitadas sin repeticiones ni renombrados.
- Reutilizar ese mismo catálogo en el formulario «Agregar habilidad» y en el filtro «Categoría» de Coincidencias.
- Mantener en Coincidencias los controles actuales y agregar búsqueda por texto, compatibilidad mínima, calificación mínima, rango de valor COP y «Limpiar filtros», todos combinables y apilados en móvil.
- Ampliar «Ordenar por» con «Mayor compatibilidad» y «Mejor reputación», conservando las demás opciones.
- Aplicar los filtros nuevos en el navegador sobre la lista ya cargada, sin tocar el algoritmo ni el puntaje del backend; actualizar el contador y el estado vacío con el texto y la acción pedidos.
- Reunir las cuatro tarjetas de Calificaciones en un único contenedor MUI con 24 px de separación en ambos ejes, dos columnas desde 900 px para «recibiste»/«hiciste» y 16 px entre título y contenido.

## Capabilities

### New Capabilities

- `catalogo-categorias`: catálogo único de categorías, su exposición por sesión y su disponibilidad en el formulario de habilidades y en el filtro de Coincidencias.

### Modified Capabilities

- `espacio-de-trabajo`: controles de filtros en Coincidencias, opciones de orden, contador y estado vacío, y distribución de las tarjetas de Calificaciones.

## Impact

- Backend: solo `backend/config.py` y las pruebas que dependen de la constante de categorías. No se tocan rutas `/api/v1`, autenticación, otras validaciones ni esquema de datos.
- Cliente: `frontend/src/auth/SesionContexto.tsx`, `frontend/src/pages/Perfil.tsx`, `frontend/src/pages/Matches.tsx`, `frontend/src/pages/Calificaciones.tsx`, `frontend/src/hooks/useFiltrosCoincidencias.ts` y sus pruebas, además de las fixtures de `frontend/src/test/datos.ts`.
- Sin librerías nuevas; MUI y los colores del tema siguen siendo la única base visual.
- Línea base de verificación: 138 pruebas de frontend, 90 pruebas de backend y compilación sin errores; el bundle JS crece como máximo 5 kB gzip respecto de 214383 bytes.
