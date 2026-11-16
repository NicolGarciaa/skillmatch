# Proposal

## Why

El cliente React de SkillMatch funciona y tiene pruebas, pero nunca se ha revisado su rendimiento ni su accesibilidad desde que se separó del backend. Hoy las diez rutas se descargan en un único bundle de 592.7 kB (≈181 kB gzip) porque `frontend/src/App.tsx` importa todas las páginas de forma anticipada; no existe ninguna barrera de error de renderizado; y seis pantallas reemplazan todo su contenido por un indicador de carga en cada recarga, lo que descarta formularios a medio llenar y descoloca el foco. Además, la aplicación no anuncia los cambios de ruta, el menú móvil no tiene un cierre explícito y los filtros de coincidencias no se pueden compartir por URL.

Es el momento adecuado porque el backend Flask ya está separado y cubierto por pruebas, la interfaz no debe cambiar su contrato con la API y existe una red de seguridad de pruebas de componentes que permite refactorizar sin alterar la lógica de negocio.

## What Changes

**Rendimiento y carga**

- Dividir el código por ruta (importaciones diferidas con `React.lazy` y `Suspense`) para que abrir una pantalla no descargue las demás, con un indicador de carga accesible y un mecanismo de reintento si un fragmento falla al cargar.
- Medir el bundle antes y después (tamaño total y por fragmento) y dejar el presupuesto documentado.
- Cancelar solicitudes que ya no son relevantes (`AbortController` en `useRecurso`) y conservar los datos vigentes durante una recarga en lugar de vaciar la pantalla.
- Evitar trabajo derivado innecesario: dejar de sincronizar estado con `useEffect` en el perfil, estabilizar callbacks y aplazar actualizaciones no urgentes de filtros.

**Estructura de componentes**

- Extraer los bloques grandes de `Perfil`, `Matches`, `Acuerdos`, `Certificacion` y `Calificaciones` en subcomponentes y hooks por funcionalidad, sin cambiar la apariencia ni los flujos.
- Unificar el patrón repetido de "cargando → error → datos" en un componente de estado asíncrono reutilizable y un hook de mutación con reintento.
- Consolidar piezas duplicadas (resumen de reputación, avisos, acciones de error) y mantener las pruebas existentes como contrato de regresión.

**Estados de carga, error y vacío**

- Añadir barreras de error global y por ruta con mensaje comprensible, acción de reintento y sin exponer trazas técnicas.
- Mantener el contexto de la persona durante una recarga: cabecera, formularios y valores escritos permanecen visibles, con progreso no bloqueante.
- Distinguir claramente carga inicial, recarga, error recuperable, error de validación y ausencia de resultados; anunciarlos con `aria-live` y `aria-busy`.
- Impedir mensajes de éxito contradictorios cuando una operación falla y conservar los datos ingresados.

**Accesibilidad**

- Gestionar foco y título del documento en cada cambio de ruta, anunciar la nueva pantalla y respetar el enlace "Saltar al contenido".
- Completar el menú móvil: botón de cierre accesible, título asociado, foco contenido en el cajón y `aria-current` también en la navegación móvil.
- Etiquetar iconos decorativos, dar rol adecuado a las estrellas de reputación y evitar lecturas duplicadas.
- Formularios: `autocomplete` y `type` correctos, envío con Enter, errores asociados al campo, foco en el primer error, botón deshabilitado solo durante la petición y confirmación en la acción destructiva de rechazo.
- Foco visible en todos los controles, contraste AA en texto, chips e iconos, y respeto a `prefers-reduced-motion`.

**Diseño responsivo**

- Corregir desbordamientos con nombres, evidencias y valores largos; evitar el desplazamiento horizontal de la página y las superposiciones entre texto y acciones.
- Ajustar objetivos táctiles, rejillas y pilas en `xs`/`sm`/`md`/`lg`, el desplazamiento bajo la barra superior fija y las áreas seguras en móvil.

**Compatibilidad y estado en la URL**

- Reflejar filtros y orden de coincidencias en la URL (`categoria`, `solo_mutuo`, `solo_certificadas`, `orden`) para que sean compartibles y funcionen con atrás/adelante, normalizando valores inválidos sin romper la vista.
- Consumir exclusivamente los endpoints existentes de `/api/v1` con los mismos parámetros y cuerpos; sin cambios en sesión/cookies, CSRF, lógica de negocio ni base de datos.

**No incluye**

- Cambios en endpoints, serialización o reglas de Flask; migraciones de base de datos; pagos.
- Rediseño de la identidad visual: se conserva el tema, la paleta y la estructura de páginas, corrigiendo solo defectos de responsividad, foco y contraste.
- Sustitución de React Router, MUI o el sistema de pruebas.

## Capabilities

### New Capabilities

- `skillmatch-web-client`: comportamiento del cliente web React: navegación, rendimiento de carga, estados asíncronos, accesibilidad, adaptabilidad y compatibilidad con la API de SkillMatch.

### Modified Capabilities

Ninguna: `openspec/specs/` no contiene capacidades publicadas todavía. Los requisitos que este cambio añade son distintos de los ya descritos en el cambio `separate-react-frontend-flask-backend` y se incorporarán a la misma ruta de capacidad cuando se archiven.

## Impact

- **Código afectado**: `frontend/src/App.tsx` (rutas diferidas, barreras de error), `frontend/src/components/*` (nuevos componentes de estado y diálogo, ajustes en `Layout`, `Cargando`, `Estrellas`), `frontend/src/hooks/useRecurso.ts` y nuevos hooks, `frontend/src/auth/SesionContexto.tsx` (solo exposición de estado de carga), páginas de `frontend/src/pages/*` (refactor interno), `frontend/src/theme.ts` (foco, contraste, movimiento) y `frontend/src/api/client.ts` (cancelación de peticiones, sin cambiar rutas).
- **API**: sin cambios. Se mantienen `/api/v1`, el token CSRF, la cookie de sesión, los códigos de error y los parámetros ya documentados en `docs/API.md`.
- **Dependencias**: solo de desarrollo y mínimas (por ejemplo, utilidades de aserción de accesibilidad y análisis del bundle). Sin nuevas dependencias en tiempo de ejecución.
- **Pruebas**: se conservan y amplían las pruebas de Vitest/Testing Library existentes; se añaden comprobaciones de carga diferida, estados de error, foco, teclado y filtros en URL.
- **Documentación**: se actualiza la guía de ejecución del frontend con el presupuesto de bundle y las decisiones de accesibilidad; `docs/API.md` no cambia.
- **Riesgos principales**: que el troceado del bundle retrase la primera interacción si se abusa de fragmentos, que la gestión de foco interfiera con el lector de pantalla si se implementa sin pruebas, y que el refactor altere selectores usados por las pruebas actuales.
