# Design

## Context

Ver `proposal.md` para la motivación. El cliente actual es una SPA Vite + React 19 + TypeScript + MUI 7 con React Router 7, montada sobre `BrowserRouter` en `frontend/src/App.tsx`. Las pruebas usan Vitest, Testing Library y un `Envoltorio` que provee tema, router de memoria y `ProveedorSesion` (`frontend/src/test/utilidades.tsx`).

Restricciones que condicionan el diseño:

- El backend Flask y su esquema SQLite no se tocan. La API es `/api/v1` con cookie de sesión, token CSRF y errores uniformes; `docs/API.md` es el contrato.
- La identidad visual se conserva. No hay rediseño de marca, tipografía ni estructura de navegación.
- Solo se admiten dependencias de desarrollo mínimas. Nada nuevo en tiempo de ejecución.
- Las diez pruebas de componentes existentes actúan como contrato de regresión; los selectores accesibles que usan deben seguir funcionando.

Hallazgos que el diseño debe resolver (auditoría del código actual, no supuestos):

| Hallazgo | Evidencia |
| --- | --- |
| Bundle único con todas las rutas importadas de forma anticipada (592.7 kB, ≈180.9 kB gzip) | `App.tsx:8-18`, `dist/assets/index-BgcYwhpJ.js` |
| Sin barrera de error ni `errorElement` | búsqueda de `ErrorBoundary`, `componentDidCatch`, `errorElement`: sin resultados |
| Seis páginas reemplazan toda la vista por `Cargando` en cada recarga, descartando formularios y foco | `Perfil.tsx:152`, `Matches.tsx:185`, `Acuerdos.tsx:156`, `Certificacion.tsx:402`, `Calificaciones.tsx:90`, `Calificar.tsx:63` |
| Sincronización de estado con efecto que pisa lo escrito al recargar | `Perfil.tsx:140-144` |
| Filtros y orden de coincidencias solo en estado local; no compartibles por URL | `Matches.tsx:155-158` |
| Peticiones no cancelables: se descarta la respuesta tardía pero no se aborta | `hooks/useRecurso.ts:21-41` |
| Cajón móvil sin botón de cierre ni título asociado; `aria-current` ausente en móvil | `Layout.tsx:166-200` |
| Sin gestión de foco ni título de documento por ruta | búsqueda de `document.title`: sin resultados |
| Envío de propuesta con `onClick` fuera de un `<form>`, Enter no envía | `NuevoAcuerdo.tsx:226-235` |
| Aceptar/rechazar propuesta sin confirmación | `Acuerdos.tsx:98-116` |
| Estrellas con `aria-label` en un `span` sin rol; lectura duplicada junto al número | `Estrellas.tsx:6-14` |
| Sin `prefers-reduced-motion` ni foco reforzado en el tema | `theme.ts` |
| Altura global `height: 100%` en todas las tarjetas | `theme.ts:31-33` |

## Goals / Non-Goals

**Goals:**

- Reducir el trabajo de la primera carga y hacer medible el presupuesto de JavaScript sin degradar la navegación.
- Tener un modelo único y predecible de estado asíncrono (inicial, actualizando, error, vacío) reutilizado por todas las páginas.
- Garantizar que un error de renderizado o de descarga de código no deje la aplicación en blanco.
- Operar toda la interfaz con teclado y lector de pantalla, con foco y títulos correctos.
- Mantener el contrato de la API y el comportamiento de negocio sin réplica en el cliente.

**Non-Goals:**

- Migrar a un framework con renderizado en servidor, a React Server Components o a un data router.
- Introducir una librería de datos en tiempo de ejecución (SWR, TanStack Query) ni virtualización.
- Cambiar la paleta de marca o la estructura de páginas.
- Alterar endpoints, CSRF, sesión, reglas de coincidencia, valores o migraciones.

## Decisions

### 1. Troceado por ruta con `React.lazy`, sin cambiar de router

Mantener `BrowserRouter` y convertir cada página en un módulo diferido dentro de `App.tsx`, con un `Suspense` a nivel de layout para que la cabecera y el pie no desaparezcan al navegar. El fragmento inicial conserva `main`, `Layout`, tema y proveedor de sesión.

Alternativas descartadas: migrar a `createBrowserRouter` con `lazy` por ruta (cambio mayor y sin beneficio funcional aquí) y un único bundle con `manualChunks` de MUI (reduce caché compartida, pero no evita descargar páginas no visitadas).

Se añadirá un `manualChunks` solo si la medición muestra que React/MUI se duplican entre fragmentos; por defecto Rollup ya extrae los módulos compartidos. La carga previa al pasar el puntero o al quedar inactivo se evaluará después de la primera medición y solo para destinos probables de la navegación autenticada.

### 2. `useRecurso` con cancelación y datos previos, más un envoltorio visual

Evolucionar `useRecurso` para: crear un `AbortController` por ejecución, abortar al desmontar o cambiar dependencias, distinguir `cargandoInicial` de `actualizando`, conservar `datos` durante la recarga y exponer `recargar` idempotente. `api/client.ts` aceptará una señal de cancelación opcional; al abortar no se emite error visible. Las mutaciones usarán un `useMutacion` pequeño que estandariza `enviando`, errores por campo, error general, reintento y conservación de valores.

La representación se unifica en `EstadoAsync`, que recibe el resultado del hook y decide entre esqueleto inicial, contenido con `aria-busy`, aviso de error recuperable o estado vacío. Esto elimina el patrón repetido `if (cargando) return <Cargando/>` y evita desmontar formularios.

Alternativa descartada: adoptar TanStack Query. Resolvería caché y deduplicación, pero añade dependencia de ejecución, una capa nueva que aprender y un cambio de modelo en todas las pruebas; el alcance actual no la necesita.

### 3. Barreras de error de clase, con reintento y reinicio por navegación

Un `ErrorBoundary` de clase (React no ofrece equivalente funcional) envuelve la aplicación y el `Outlet` del layout. El de página muestra un `ErrorRecuperable` con "Reintentar" y "Volver al inicio"; el global añade una recarga completa como último recurso. Ambos se reinician cuando cambia `location.pathname` para que navegar a otra página recupere la interfaz.

Los errores asíncronos no pasan por la barrera: siguen el modelo del punto 2. Los fallos al descargar un fragmento se tratan con un reintento que vuelve a ejecutar la importación dinámica y, si persiste, muestra el fallback de página.

No se usa `errorElement` porque requiere un data router; migrar el router no aporta valor a este cambio.

### 4. Foco, título y anuncio de ruta en un solo punto

`Layout` ejecuta dos hooks al cambiar `pathname`: uno actualiza `document.title` con el título de la ruta y "SkillMatch", y otro mueve el foco al `main` (`tabIndex={-1}`) y anuncia el nombre de la página en una región `aria-live="polite"` visualmente oculta. El foco no se mueve en el primer montaje para no interrumpir la lectura inicial, y el enlace "Saltar al contenido" se conserva.

Los títulos se declaran junto a la definición de rutas (una tabla `ruta → título`) para que no dependan de que la página se haya cargado. `scroll-padding-top` en el elemento raíz y `scroll-margin-top` en encabezados evitan que la barra fija tape el destino del foco.

### 5. Filtros de coincidencias derivados de la URL

`useSearchParams` pasa a ser la fuente de verdad de `categoria`, `solo_mutuo`, `solo_certificadas` y `orden`. Un hook `useFiltrosCoincidencias` lee, valida y escribe los parámetros; los valores por defecto se omiten para no ensuciar la URL. Cada cambio de filtro empuja una entrada de historial (atrás/adelante restauran la vista); el orden también se refleja en la URL porque cambia lo que se ve.

La categoría se valida contra `categorias` de la sesión solo cuando esa lista ya está disponible, para no borrar un valor válido durante el arranque. Un valor desconocido o un orden no admitido se descarta en silencio y la vista carga con el valor por defecto. Los nombres de parámetro del navegador se mantienen alineados con los de la API (`categoria`, `solo_mutuo`, `solo_certificadas`) para evitar traducciones ambiguas; `orden` es solo del cliente y nunca se envía al backend.

### 6. Refactor incremental por página, sin mover archivos existentes

Cada página conserva su archivo y su export actual (`pages/Matches.tsx`, etc.) como contenedor; los bloques grandes se extraen a carpetas hermanas (`pages/matches/TarjetaCoincidencia.tsx`, `pages/perfil/ListaHabilidades.tsx`, …). Así las importaciones de pruebas y `App.tsx` no cambian y el diff se revisa por funcionalidad.

Componentes compartidos nuevos: `EstadoAsync`, `EsqueletoLista`, `DialogoConfirmacion`, `RegionAnuncio`, `ResumenReputacion`. Hooks nuevos: `useMutacion`, `useTituloPagina`, `useFocoRuta`, `useFiltrosCoincidencias`. Los componentes de feedback existentes se mantienen y ganan semántica ARIA donde falte.

### 7. Accesibilidad concreta sobre MUI

- **Cajón móvil**: añadir `IconButton` de cierre con `aria-label="Cerrar menú"`, `aria-labelledby` al título "Menú", `aria-current` en el elemento activo y devolución de foco al botón que abrió. MUI ya atrapa el foco y cierra con Escape; se cubre con pruebas.
- **Iconos**: `aria-hidden="true"` en iconos decorativos (papelera, menú, estrellas) y nombre accesible en el control que los contiene.
- **Estrellas**: contenedor con `role="img"` y `aria-label`; cuando el número de reputación ya se muestra al lado, las estrellas se marcan decorativas para no duplicar la lectura.
- **Formularios**: `type`, `inputMode`, `autoComplete`, `spellCheck={false}` en correo, `aria-describedby` para ayudas y errores, foco en el primer campo inválido al enviar, y envío real con `<form>` en `NuevoAcuerdo`.
- **Confirmación**: `DialogoConfirmacion` reutilizable para rechazar propuesta y eliminar habilidad; botón de confirmación con verbo explícito y foco inicial en "Cancelar".
- **Tema**: foco visible reforzado en `MuiButtonBase`/enlaces, `scroll-padding-top` para la barra fija y bloque `@media (prefers-reduced-motion: reduce)` que reduce transiciones de MUI sin ocultar contenido.
- **Contraste**: mantener azul y verde de marca; oscurecer el tono de advertencia usado como texto/icono y verificar tokens con un cálculo de contraste documentado. `EstadoChip` ya incluye etiqueta textual, así que el estado no depende del color.
- **Contenido largo**: `overflowWrap: "anywhere"` en evidencias, comentarios y nombres; acciones de lista pasan a una fila propia en `xs` en lugar de `secondaryAction` superpuesto.

### 8. Presupuesto y verificación de rendimiento

Línea base registrada: 592.7 kB sin comprimir, 180.9 kB gzip, un solo archivo. Objetivo tras el cambio: fragmento inicial ≤ 220 kB gzip, ningún fragmento de página > 60 kB gzip y total sin comprimir sin crecer más de 5 % respecto de la línea base. Se mide con el `dist/assets` generado y un script de resumen en `frontend/scripts/` (o un comando npm) que falle si se excede el presupuesto.

No se usan `content-visibility` ni virtualización: las listas actuales son pequeñas y el coste de complejidad supera el beneficio. Se reevaluará si una lista supera 50 elementos de forma sostenida.

### 9. Pruebas y dependencias de desarrollo

Se mantiene Vitest + Testing Library. Se añade una única dependencia de desarrollo de aserción de accesibilidad (por ejemplo `vitest-axe`/`axe-core`) para pruebas de humo en páginas clave y en el cajón móvil. Axe en jsdom no evalúa contraste real ni layout, así que el contraste y el desbordamiento se verifican además con revisión manual y el cálculo de tokens.

Pruebas nuevas por área: fragmentos diferidos, barrera de error con reintento, foco y título al navegar, cajón (abrir, cerrar, Escape, foco devuelto), envío con Enter, foco en primer error, confirmación de rechazo, URL de filtros (compartir, atrás/adelante, valores inválidos), estados `aria-busy`/`aria-live`, y conservación de datos durante recarga.

## Risks / Trade-offs

- [Riesgo] El troceado añade viajes de red y puede provocar un parpadeo de `Cargando` en redes lentas. → Mantener el `Suspense` en el layout, conservar cabecera y pie, y evaluar carga previa solo con medición; no dividir módulos pequeños.
- [Riesgo] Una barrera de error mal ubicada reinicia demasiado contexto o deja de capturar fallos del layout. → Dos niveles explícitos (global y `Outlet`) con reinicio por `pathname` y pruebas que provocan errores en cada nivel.
- [Riesgo] Mover el foco en cada navegación puede interrumpir a lectores de pantalla o robar foco en el primer render. → Un solo hook, solo en cambios de `pathname`, sin actuar en el montaje inicial, y anuncio único en región viva.
- [Riesgo] La URL puede quedar con una categoría válida pero aún no cargada y perderse al normalizar. → Validar contra las categorías solo cuando estén disponibles y probar el arranque en frío con parámetros.
- [Riesgo] Cambiar `useRecurso` puede alterar el orden de estados que las pruebas actuales esperan (`"Buscando coincidencias…"`, `"No se pudo completar la operación"`). → Conservar esos textos y ejecutar la suite en cada paso; el estado inicial sigue mostrando el mensaje de carga.
- [Riesgo] Quitar `height: 100%` global de `MuiCard` puede desplazar visualmente algunas páginas. → Sustituirlo por estilos locales donde la rejilla lo requiere y revisar las cinco pantallas afectadas.
- [Riesgo] La confirmación en acciones destructivas cambia el flujo observable. → Es un cambio deseado por la especificación; las pruebas se actualizan para aceptar el diálogo y verificar que cancelar no muta datos.
- [Riesgo] Axe en jsdom da falsos positivos/negativos. → Usarlo como humo, no como certificación; complementar con teclado manual y contraste calculado.
- [Trade-off] Sin librería de datos se escribe más código propio (cancelación, reintento, estados). → Se acota a un hook y se cubre con pruebas; se evita deuda de dependencia y se mantiene el bundle.
- [Trade-off] Mantener `BrowserRouter` impide usar `errorElement` y `lazy` de ruta del router. → Las barreras de clase y `React.lazy` cubren los mismos escenarios sin migración.

## Migration Plan

1. **Línea base**: ejecutar `npm test` y `npm run build` en `frontend/`, registrar tamaños de `dist/assets` y confirmar que las diez pruebas pasan.
2. **Primitivas seguras**: mejorar `useRecurso` (abortar, conservar datos, estados), añadir `useMutacion`, `EstadoAsync`, barreras de error, hooks de título/foco y sus pruebas. Sin cambios visuales aún.
3. **Carga diferida**: convertir rutas a `React.lazy`, añadir `Suspense` en layout y reintento de fragmentos; medir y ajustar `manualChunks` o carga previa solo si hace falta.
4. **Refactor por funcionalidad**: perfil, coincidencias, acuerdos, certificación y calificaciones; extraer componentes y hooks preservando textos y roles usados por las pruebas.
5. **Accesibilidad y responsividad**: cajón móvil, iconos, estrellas, formularios, confirmaciones, foco visible, contraste, movimiento reducido, contenido largo y rejillas; revisar a 320, 480, 768, 1024 y 1440 px.
6. **Filtros en URL**: introducir `useFiltrosCoincidencias`, alinear con `obtenerCoincidencias` y probar compartir, recargar y atrás/adelante.
7. **Verificación**: añadir pruebas de humo de accesibilidad, comprobar presupuesto de bundle, recorrer los flujos completos con teclado y un lector de pantalla de escritorio, y actualizar la guía de ejecución del frontend.
8. **Despliegue y reversa**: publicar el nuevo `dist` estático. La reversa es volver a publicar el build anterior: no hay migraciones, ni cambios de API, ni datos que restaurar. Los parámetros de URL nuevos son aditivos y no afectan a versiones anteriores.

## Open Questions

- El servidor estático o proxy de producción y sus cabeceras de caché para los fragmentos no están definidos; se decide al desplegar y no altera el diseño ni las tareas.
- La conveniencia de precargar rutas probables se decidirá con la primera medición de fragmentos; no cambia los requisitos.
- El navegador mínimo soportado (para `scroll-padding`, `overflow-wrap` y `prefers-reduced-motion`) se confirmará con el responsable del proyecto; todas las soluciones elegidas tienen degradación aceptable.
