# Tasks

## 1. Línea base y medición

- [x] 1.1 Ejecutar `npm test` y `npm run build` en `frontend/` y registrar el resultado de las diez suites y los tamaños actuales de `dist/assets` (592.7 kB sin comprimir, ≈180.9 kB gzip) en las notas del cambio.
- [x] 1.2 Crear `frontend/scripts/auditar-bundle.mjs` y el script npm `auditar:bundle` que enumere los archivos de `dist/assets`, calcule gzip y falle si el fragmento inicial supera 220 kB gzip o una página supera 60 kB gzip; verificar que el script ejecuta sobre el build actual e informa la línea base.

## 2. Estado asíncrono y mutaciones

- [x] 2.1 Extender `useRecurso` con `AbortController`, cancelación al desmontar o cambiar dependencias, conservación de `datos` durante la recarga y distinción entre carga inicial y actualización; verificar con nuevas pruebas de aborto y respuesta tardía en `hooks/useRecurso.test.tsx`.
- [x] 2.2 Añadir señal de cancelación opcional a `api/client.ts` y a las funciones de consulta de `api/skillmatch.ts` sin cambiar rutas, parámetros ni cuerpos; verificar que una petición abortada no produce mensaje de error visible en `api/client.test.ts`.
- [x] 2.3 Crear `useMutacion`, `EstadoAsync` y `EsqueletoLista` con estados inicial, actualizando, error, vacío y progreso anunciado; verificar con pruebas de renderizado que los datos previos siguen visibles durante la actualización.
- [x] 2.4 Migrar `Perfil`, `Matches`, `Acuerdos`, `Certificacion`, `Calificaciones` y `Calificar` al patrón `EstadoAsync`/`useMutacion`, conservando los textos y roles que usan las pruebas actuales; verificar que la suite existente pasa y que una recarga tras guardar no desmonta el formulario ni borra los valores escritos.

## 3. Errores de renderizado y carga diferida

- [x] 3.1 Implementar `ErrorBoundary` global y por página con contenido de recuperación, reintento, vuelta al inicio y reinicio al cambiar de ruta, sin exponer trazas; verificar con pruebas que provocan errores en una página y en el layout y comprueban la recuperación tras reintentar.
- [x] 3.2 Convertir las páginas en módulos diferidos con `React.lazy` y un `Suspense` a nivel de layout que conserve cabecera y pie, con reintento de la importación si el fragmento falla; verificar con pruebas de render diferido y de fallo con reintento exitoso.
- [x] 3.3 Medir el build tras el troceado, ajustar `manualChunks` o carga previa solo si la medición lo justifica y registrar los tamaños por fragmento en `frontend/docs/rendimiento.md`; verificar que `npm run auditar:bundle` cumple el presupuesto y que la documentación refleja las cifras reales.

## 4. Navegación, foco y semántica

- [x] 4.1 Añadir la tabla de títulos por ruta, `useTituloPagina`, `useFocoRuta` y una región de anuncio de ruta; verificar con pruebas que el título del documento cambia, que el foco pasa al contenido principal al navegar, que no se mueve en el montaje inicial y que "Saltar al contenido" sigue funcionando en `Layout.test.tsx`.
- [x] 4.2 Reforzar el foco visible en el tema, añadir `scroll-padding-top` para la barra fija y comprobar que la cabecera no cubre el foco; verificar con la prueba de recorrido por teclado y una revisión visual documentada en `frontend/docs/accesibilidad.md`.
- [x] 4.3 Completar el cajón móvil con botón de cierre accesible, título asociado y `aria-current` en el enlace activo; verificar con pruebas de apertura, cierre con botón, cierre con Escape y devolución del foco al control que abrió el menú.
- [x] 4.4 Marcar iconos decorativos como ocultos para tecnologías de asistencia, dar rol de imagen a las estrellas y evitar la lectura duplicada del resumen de reputación; verificar con consultas por rol y nombre accesible en las pruebas de `Layout`, `Perfil`, `Matches` y `Calificaciones`.

## 5. Formularios y acciones

- [x] 5.1 Convertir el envío de propuesta en `NuevoAcuerdo` a un `<form>` real con botón de envío, manteniendo el cálculo y el estado actual; verificar con una prueba que completa la selección y envía con Enter mediante `userEvent.keyboard`.
- [x] 5.2 Asociar ayudas y errores a cada campo con `aria-describedby`, mover el foco al primer campo inválido tras un envío fallido y conservar los valores; verificar con pruebas de `Login`, `Registro`, `Perfil`, `Calificar` y `Certificacion` que comprueban foco, asociación y persistencia del valor.
- [x] 5.3 Crear `DialogoConfirmacion` y usarlo al rechazar una propuesta y al eliminar una habilidad, con foco inicial en "Cancelar"; verificar que confirmar ejecuta la mutación y que cancelar no llama a la API.
- [x] 5.4 Completar `type`, `inputMode`, `autoComplete` y `spellCheck` en los campos de cuenta, correo y valores numéricos; verificar con pruebas de atributos y una revisión manual de autocompletado del navegador documentada en `frontend/docs/accesibilidad.md`.

## 6. Responsividad y accesibilidad visual

- [x] 6.1 Ajustar el tema: quitar la altura global del 100 % de las tarjetas, añadir foco visible, desplazamiento bajo la barra fija y bloque de movimiento reducido, y oscurecer el tono de advertencia usado como texto o icono; verificar con cálculo de contraste documentado en `frontend/docs/accesibilidad.md` y una prueba de humo de accesibilidad.
- [x] 6.2 Corregir contenido largo y acciones de lista en `Perfil`, `Certificacion` y `Acuerdos` para que el texto se envuelva y las acciones tengan fila propia en `xs`; verificar con datos de prueba de nombres, evidencias y comentarios largos y revisión a 320 px sin desbordamiento horizontal.
- [x] 6.3 Revisar las páginas a 320, 480, 768, 1024 y 1440 px, ajustar rejillas y objetivos táctiles, y registrar la lista de comprobación y los resultados en `frontend/docs/accesibilidad.md`; verificar que ninguna página produce desplazamiento horizontal y que las acciones táctiles no se solapan.

## 7. Filtros compartibles en la URL

- [x] 7.1 Implementar `useFiltrosCoincidencias` y conectar `Matches` a `useSearchParams` para categoría, mutuo, certificadas y orden, omitiendo valores por defecto y mapeando los filtros a la llamada existente de la API; verificar que compartir, recargar y atrás/adelante restauran la misma vista.
- [x] 7.2 Validar la categoría solo cuando la sesión ya cargó las categorías y normalizar valores inválidos de categoría u orden; verificar con pruebas de arranque en frío con parámetros válidos y con parámetros desconocidos que la vista carga sin error y sin perder la selección válida.

## 8. Verificación de integración y documentación

- [x] 8.1 Añadir la dependencia de desarrollo de aserciones de accesibilidad y pruebas de humo en `Inicio`, `Login`, `Perfil`, `Matches` y el cajón móvil, documentando que axe no evalúa contraste ni layout en jsdom; verificar que `npm test` pasa con las nuevas pruebas.
- [x] 8.2 Ejecutar la regresión completa: `npm test`, `npm run build`, `npm run auditar:bundle` y los flujos de registro, inicio de sesión, perfil, coincidencias, acuerdo, certificación y calificación con teclado y un lector de pantalla de escritorio; registrar resultados y limitaciones en `frontend/docs/accesibilidad.md`.
- [x] 8.3 Actualizar la guía del frontend con comandos, presupuesto de bundle, decisiones de accesibilidad y navegadores soportados; verificar que los comandos documentados se ejecutan tal como están escritos.
- [x] 8.4 Confirmar que solo se consumen los endpoints existentes de `/api/v1` con los mismos parámetros y cuerpos, y que no hay cambios en `backend/`, `instance/` ni en el esquema; verificar con un diff de las rutas y parámetros solicitados y con la suite de pruebas del backend existente.

## Workflow follow-up

- Revisar los artefactos y, tras la aprobación, archivar el cambio cuando la implementación esté completa.
- Ejecutar `openspec validate mejora-interfaz-react --type change --strict` y comprobar el resultado archivado.
