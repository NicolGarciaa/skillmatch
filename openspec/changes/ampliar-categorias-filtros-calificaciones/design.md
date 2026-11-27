# Diseño

## Context

Ver `proposal.md` para la motivación. Los requisitos de comportamiento están en `specs/catalogo-categorias/spec.md` y `specs/espacio-de-trabajo/spec.md`.

### Diagnóstico del paso 0

- **Origen de los datos:** la única lista de producción es `CATEGORIAS` en `backend/config.py`. `backend/api/auth.py` la expone en `GET /api/v1/categories` y dentro de `GET /api/v1/session`. El cliente la lee con `obtenerSesion` y la guarda en `ProveedorSesion`. `Perfil.tsx` y `Matches.tsx` mapean `useSesion().categorias`; no hay otra lista de producción en el frontend. La lista en `frontend/src/test/datos.ts` solo alimenta pruebas.
- **Causa del menú vacío:** `cerrarSesion` en `SesionContexto.tsx` ejecuta `setCategorias([])`. `iniciarSesion` guarda el usuario devuelto por `/auth/login`, cuyo cuerpo no incluye `categories`, y no vuelve a consultar `/session`. Como `RutaProtegida` ya no espera una recarga de sesión después del inicio de sesión, `Perfil` se monta con `categorias` vacío y el `Select` de «Categoría» no tiene `MenuItem`s.
- **No es un problema del endpoint:** en una carga inicial normal, `/api/v1/session` sí devuelve el catálogo y `RutaProtegida` espera a que llegue antes de mostrar el perfil. No hay evidencia de una ruta `/api/v1` rota ni de un error de validación del backend en este síntoma.
- **Relación con el cambio visual reciente:** el commit de logotipo no tocó `SesionContexto.tsx`, `Perfil.tsx` en su selector de categorías ni `auth.py`; solo cambió marcas y composición visual. El commit «Etapa 2 final» reordenó tarjetas de `Perfil.tsx` pero no modificó el origen del catálogo. La fragilidad se introdujo en la migración a React, así que sí es una regresión de ese flujo y su corrección es la primera tarea, aunque no provenga del cambio visual más reciente.

### Restricciones vigentes

MUI es la única biblioteca de interfaz; los colores salen del tema. No se agregan dependencias. Solo se permite tocar la constante de categorías del backend y las pruebas que dependen de ella; quedan fuera rutas `/api/v1`, autenticación, otras validaciones y esquema de datos. La línea base de verificación es 138 pruebas de frontend, 90 de backend y 214383 bytes gzip de JS.

## Goals / Non-Goals

**Goals:**

- Dejar el catálogo disponible en todo momento en el formulario de habilidades y en el filtro de Coincidencias.
- Ampliar el catálogo sin perder nombres existentes ni habilidades guardadas.
- Ofrecer filtros combinables sobre la lista ya cargada, con contador y estado vacío coherentes.
- Dar a Calificaciones una distribución única, predecible y adaptable.

**Non-Goals:**

- Cambiar el cálculo de compatibilidad, los puntajes ni las solicitudes de filtros existentes al backend.
- Reflejar los filtros nuevos en la URL; se mantienen como estado local de la pantalla.
- Modificar autenticación, rutas de API, base de datos o el sistema de diseño.

## Decisions

### 1. Catálogo único y corrección de la regresión

Mantener `backend/config.py` como fuente de verdad y dejar que `/api/v1/session` siga siendo el transporte. El catálogo final conserva los siete nombres actuales y agrega nueve: Programación, Diseño, Idiomas, Música, Marketing, Matemáticas, Otro, Diseño gráfico, Educación y tutorías, Fotografía y video, Redacción y traducción, Contabilidad y finanzas, Cocina, Deporte y bienestar, Manualidades y Mantenimiento y reparaciones. Los nombres existentes no se renombran; «Diseño» y «Diseño gráfico» conviven como opciones distintas.

En `SesionContexto.tsx`, `iniciarSesion` y `cerrarSesion` deben consultar de nuevo `/session` para repoblar `categorias` junto con el token CSRF. `cerrarSesion` deja de fijar la lista en vacío de forma definitiva. `Perfil` y `Matches` siguen consumiendo la misma lista de la sesión.

**Alternativa descartada:** declarar una constante de respaldo en el frontend. Evita el menú vacío, pero crea una segunda fuente de verdad y puede desincronizarse de la validación del backend.

### 2. Filtros nuevos en el cliente, sin tocar el contrato de la API

`Matches.tsx` mantiene el estado de texto, umbrales y rango en la propia pantalla y construye la lista visible en un `useMemo`: primero aplica los filtros del backend sobre `datos.matches`, después los predicados locales y por último el orden. `useFiltrosCoincidencias` sigue gestionando categoría, mutuo, certificadas y orden en la URL; los filtros nuevos no escriben parámetros. «Limpiar filtros» reinicia todos los filtros y conserva el orden elegido, igual que el botón actual.

La búsqueda compara sin distinguir mayúsculas ni tildes contra `otroNombre` y `habilidad.nombre`. La compatibilidad mínima compara `score`; la calificación mínima compara `reputacion.promedio` y excluye a quien no tiene calificaciones cuando el umbral es 3+ o 4+. El rango compara `habilidad.valor`. Los importes se muestran y se ayudan con `Intl.NumberFormat("es-CO")` a través de `formatearValor`; las entradas usan `inputMode="numeric"` y `autoComplete="off"` y se normalizan a enteros antes de comparar.

**Alternativa descartada:** enviar los filtros nuevos como parámetros al backend. Obligaría a cambiar rutas y resultados del servidor, fuera del límite permitido, y no es necesario porque los datos ya están cargados.

### 3. Orden y estado vacío

`ORDENES` incorpora `reputacion`. La opción actual «Mejor compatibilidad» pasa a llamarse «Mayor compatibilidad» para no ofrecer dos opciones equivalentes; se conservan «Mayor valor» y «Nombre» y se agrega «Mejor reputación». El orden por reputación usa el promedio descendente, coloca las ausencias de calificación al final y desempata por puntaje, sin inventar valores. La prueba de `Matches.test.tsx` que espera «Mejor compatibilidad» se actualiza al nuevo texto, y se avisa en el informe.

El contador se calcula sobre la lista final ya filtrada y ordenada. Si queda vacía por filtros, se muestra un ícono MUI con `aria-hidden`, el encabezado exacto «No hay coincidencias con estos filtros» y un botón «Limpiar filtros». Sin filtros se conserva el mensaje previo. La prueba que espera «Sin resultados con estos filtros» y «Quitar filtros» se actualiza a los textos nuevos y también se informa.

### 4. Distribución de Calificaciones

Sustituir el fragmento y la rejilla anidada por un único contenedor MUI con `display: grid`, `gap: 3` (24 px con el espaciado del tema), `gridTemplateColumns` de una columna en móvil y dos desde `md` (900 px), y `gridColumn: "1 / -1"` en las dos primeras tarjetas. Cada tarjeta usa un `Stack` interno con `spacing={2}` (16 px) entre el título y su contenido. Se retiran `gutterBottom` y el `sx={{ mt: 2 }}` del pie de «Intercambios por calificar» para eliminar márgenes sueltos. Se conservan los `aria-labelledby` y los encabezados que ya verifican las pruebas.

**Alternativa descartada:** mantener dos niveles de contenedores con márgenes. Puede producir separaciones desiguales y hace que ninguna tarjeta pueda comprobarse contra una sola regla de gap.

### 5. Accesibilidad y rendimiento

Todos los controles nuevos llevan etiqueta asociada, `name` y `autoComplete="off"`; el botón de limpieza es un `Button` con texto explícito; el ícono del estado vacío es decorativo. Las entradas de COP usan texto con formato `es-CO`, no bloquean pegar y no hacen lecturas de diseño durante el renderizado. Los predicados y el orden se calculan con `useMemo` para no repetir trabajo en cada pulsación, y no se introducen bibliotecas nuevas. Se respeta el foco visible del tema y se evitan colores literales.

## Risks / Trade-offs

- **Ampliar la constante cambia la validación de altas** → conservar los siete nombres anteriores y actualizar las pruebas backend que consultan el catálogo.
- **Una petición adicional de sesión al entrar o salir** → se acepta porque reutiliza un endpoint existente y mantiene sincronizados el catálogo y el token CSRF; no implica cambios de autenticación.
- **Los filtros nuevos no se pueden compartir por URL** → se documenta como decisión de alcance; los parámetros existentes siguen intactos y «Limpiar filtros» no los altera.
- **Orden por reputación con calificaciones ausentes** → regla explícita de colocarlas al final y no mostrar promedio inventado.
- **Crecimiento del bundle** → medir el total gzip de `frontend/dist/assets/*.js` tras la compilación y compararlo con 214383 bytes; el límite es 5 kB.

## Migration Plan

1. Desplegar junto la constante del backend ampliada y el cliente con la corrección de sesión; no hay migración de base de datos ni cambios de esquema.
2. Las habilidades guardadas conservan su categoría porque los nombres existentes no se renombran.
3. Para revertir, restaurar la constante anterior y el cliente previo; no hay datos que reconvertir.
4. Verificación al aplicar: `npm test`, las 90 pruebas del backend y `npm run build`, con informe de totales exactos y del tamaño gzip final.
