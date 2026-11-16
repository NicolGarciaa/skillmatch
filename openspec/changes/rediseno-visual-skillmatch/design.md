# Diseño: rediseño visual de SkillMatch

## Contexto

El cliente React vive en `frontend/` (Vite + TypeScript + MUI 7, sin dependencias de UI añadidas) y el backend Flask sirve la API `/api/v1`. Estado actual relevante para este diseño:

- **Colores.** La paleta está casi toda en `frontend/src/theme.ts`, pero el degradado del hero se escribe a mano en `frontend/src/pages/Inicio.tsx:45` (`rgba(31,78,121,0.96)` → `rgba(46,125,50,0.88)`), y el anillo de foco usa dos literales (`#0b57d0` y `#ffffff`) dentro del propio tema. No hay más colores literales en `frontend/src/`.
- **Pruebas que fijan el tema.** `frontend/src/theme.test.ts` afirma el contraste de `warning` y el literal del anillo de foco, y exige que `MuiCard.styleOverrides` sea `undefined` (la regla real que protegía era «sin altura global en las tarjetas»).
- **Composición actual.** La barra es un `AppBar color="primary"` (azul oscuro) con `position="sticky"`; el inicio es un hero de una columna más una cuadrícula de 4 tarjetas; Login y Registro son una tarjeta centrada de `maxWidth: 560`; Coincidencias lista sus tarjetas en un `Stack spacing={2}` de una columna; el alta de habilidad apila Tipo y Categoría.
- **Cifras reales del proyecto.** 90 pruebas de backend, 83 de frontend y 21 rutas `/api/v1`.
- **Presupuesto.** El fragmento inicial mide 149.61 kB gzip y el límite de este cambio es 160 kB gzip; `frontend/scripts/auditar-bundle.mjs` ya mide y falla si se excede.
- **Especificaciones existentes.** `openspec/specs/skillmatch-web-client/spec.md` (11 requisitos) sigue vigente: contraste AA, foco visible, movimiento reducido, operación por teclado, adaptabilidad sin desbordamiento, anuncio de estados y compatibilidad estricta con la API. Este rediseño **debe cumplirlos sin modificarlos**.

Restricciones del cambio: mantener MUI, no agregar dependencias, no tocar `/api/v1`, `backend/`, `instance/`, la autenticación ni las validaciones. El usuario autorizó además editar los tests de presentación afectados y la documentación del frontend.

## Objetivos / No objetivos

**Objetivos:**

- Que el tema sea la única fuente de color, radio y sombra de la interfaz.
- Recomponer la barra, el inicio, el acceso y las pantallas de trabajo según la especificación visual, conservando el comportamiento existente.
- Añadir el carrusel de la página de inicio con su contrato de accesibilidad y sin costo en el fragmento inicial.
- Mantener en verde `npm test` (83), las pruebas de backend (90) y `npm run build`, con el fragmento inicial por debajo de 160 kB gzip.

**No objetivos:**

- Modo oscuro, internacionalización o cambio de tipografía.
- Cambios en la API, el esquema SQLite, la autenticación o las validaciones.
- Nuevas dependencias de runtime o de UI.
- Rediseño de pantallas fuera de la lista (por ejemplo `NoEncontrada`, `Calificar` y `NuevoAcuerdo`, que solo heredan el tema).
- `index.html` y el favicon (requieren permiso aparte).

## Decisiones

### D1. El tema como única fuente de color

La paleta pedida se declara en `palette` y el degradado pasa a ser un valor del tema, no de la página:

| Ranura | Valor | Uso |
| --- | --- | --- |
| `primary.main` | `#1F4E79` | Marca, barra, enlaces, anillo de foco |
| `primary.dark` | `#163A59` | Estados activos y hover sobre el primario |
| `secondary.main` / `success.main` | `#2E7D32` | Acento, insignia de certificación, acciones secundarias |
| `background.default` | `#F4F6FA` | Fondo de la aplicación |
| `background.paper` | `#FFFFFF` | Tarjetas, barra, superficies |
| `text.primary` | `#111827` | Texto principal |
| `text.secondary` | `#4B5563` | Texto secundario |
| `divider` | `#E5E7EB` | Bordes y separadores |
| `warning.main` / `error.main` | `#a24a00` / `#c62828` | Sin cambios: la paleta pedida no los redefine y ya cumplen AA |

El degradado se expone con una ampliación de tipos del tema (`declare module "@mui/material/styles"` + un campo propio, por ejemplo `paletaMarca.degradado`) para que el hero y el panel de acceso lo lean con `useTheme()` sin repetir valores. **Alternativa descartada:** exportar una constante suelta desde `theme.ts`; funciona, pero deja el valor fuera del tema y rompe la comprobación de «cambiar el tema cambia todas las pantallas».

Migración de los literales restantes:

- `theme.ts` (anillo de foco): `#0b57d0` → `primary.main`; `#ffffff` → `background.paper`.
- `Inicio.tsx:45`: el degradado con alfa se sustituye por el valor del tema a opacidad total (`#1F4E79` → `#2E7D32`). El extremo más claro nunca es más claro que el acento, así que el texto blanco conserva AA (medido: 5.13:1 en el extremo de acento y 8.66:1 en el del primario).
- `theme.test.ts`: pasa a leer los valores del tema y a calcular el contraste de cada par nuevo en lugar de afirmar literales.

### D2. Radios y sombras

`shape.borderRadius` se mantiene en 12 (botones y campos) y `MuiCard` recibe `borderRadius: 16` con sombra suave desde `shadows` del tema. Esto obliga a ajustar la prueba que hoy exige `MuiCard.styleOverrides === undefined`: se reescribe para comprobar lo que realmente importa (que no se imponga altura global y que el radio de tarjeta sea 16). **Alternativa descartada:** subir el radio global a 16 y bajar botones y campos a 12; genera más excepciones que la solución directa.

### D3. Anillo de foco derivado del tema

La barra pasa a superficie blanca, así que el anillo actual (contorno blanco de 2 px) desaparecería. Se conserva la idea de doble anillo pero con tokens: contorno interior `background.paper` y halo de 5 px en `primary.main` sobre los controles que usan `MuiButtonBase`, y contorno global `*:focus-visible` de 3 px en `primary.main`. Sobre superficie blanca se ve el halo azul; sobre el degradado y las superficies primarias se ve el contorno blanco. **Alternativa descartada:** un único anillo azul; se pierde visibilidad sobre los botones rellenos del propio color primario.

### D4. Colores de estado y de reputación

`warning.main` (`#a24a00`) y `error.main` (`#c62828`) se conservan tal cual: la paleta pedida no los menciona y ya están verificados en `theme.test.ts`. Las estrellas de reputación siguen usando `warning.main`, que es un tono ámbar oscuro con contraste AA sobre superficie y fondo. **Suposición registrada:** no se inventa un color nuevo para la reputación porque la paleta no lo define.

### D5. Barra de navegación clara

`AppBar` pasa a `elevation={0}` con `bgcolor: "background.paper"` y `borderBottom` en `divider`, manteniendo `position="sticky"` y toda la lógica del cajón móvil, el enlace de salto y la región de anuncio. El nombre SkillMatch va en `primary.main` (8.66:1 sobre blanco) y los enlaces en `text.primary` con el indicador de página actual en `primary.main`. **Alternativa descartada:** conservar el `AppBar` azul y solo retocar detalles; contradice la especificación visual pedida.

### D6. Puntos de quiebre

El punto de 900 px coincide con el breakpoint `md` de MUI, así que hero y acceso usan `md` sin valores mágicos. La cuadrícula de coincidencias usa `xs: 1`, `sm: 2`, `lg: 3` columnas (600 px y 1200 px) y la de «Cómo funciona» usa `xs: 1`, `sm: 2`, `lg: 4`. Se documenta la equivalencia para que nadie interprete `md` como un número distinto de 900.

### D7. Carrusel propio, sin dependencias

`frontend/src/components/Carrusel.tsx` se implementa a mano:

- Estado `indice` y `autoplayActivo`; el temporizador es un `setInterval` de 6000 ms dentro de un `useEffect` que se limpia al desmontar y cuando el avance está detenido.
- Pausa con el puntero (`onMouseEnter` / `onMouseLeave`) y con el foco: como los eventos de foco de React burbujean, se comprueba con `relatedTarget` si el foco sigue dentro de la región antes de reanudar.
- Una flecha o un indicador accionado por la persona detiene el avance automático de forma definitiva (el carrusel no vuelve a avanzar solo sin una acción explícita). **Suposición registrada:** la guía de interfaz exige pausa o detención en animaciones automáticas de más de 5 s; con 6 s de autoplay, la pausa al interactuar y el control manual cumplen esa condición.
- Movimiento reducido con `useMediaQuery("(prefers-reduced-motion: reduce)")`: sin autoplay y sin transición. MUI ya trae `useMediaQuery`, así que no hay dependencia nueva.
- Accesibilidad: `role="region"`, `aria-roledescription="carrusel"`, `aria-label` de la región, cada diapositiva como `role="group"` con `aria-roledescription="diapositiva"` y `aria-label="N de 4"`, flechas e indicadores como botones con `aria-label` (los indicadores marcan el activo con `aria-current`), y el anuncio de posición reutilizando `RegionAnuncio`.
- Carga diferida: `lazy(() => paginaDiferida(() => import("./Carrusel"), "Carrusel"))` dentro de `Inicio.tsx`, envuelto en `Suspense` con un esqueleto de las mismas dimensiones y en `LimiteErrores` para que un fallo de descarga sea recuperable con el reintento que ya existe en `utils/cargaDiferida.ts`.

**Alternativa descartada:** usar una librería de carrusel (prohibido por el candado de dependencias) o `MobileStepper` de MUI (resuelve los indicadores, pero no el autoplay, la pausa ni el contrato ARIA, que habría que escribir igual).

### D8. Ilustraciones SVG propias

El hero y las cuatro diapositivas usan componentes SVG en línea dentro de los archivos que los consumen (`IlustracionHero` en la página de inicio, una por diapositiva en `Carrusel.tsx`). **Alternativa descartada:** archivos `.svg` importados como recurso; añade peticiones y un paso de build sin beneficio, y todas son decorativas (`aria-hidden`, `focusable="false"`).

### D9. Cifras reales en la franja de métricas

Las cifras viven en una constante del módulo de la página de inicio con un comentario que indica cómo recalcularlas (`npm test` para el frontend, `python -m unittest discover -s tests` para el backend y el listado de rutas de `/api/v1`). **Alternativa descartada:** derivarlas en tiempo de build; exigiría leer resultados de pruebas desde Vite y añade complejidad desproporcionada.

### D10. Texto sin «justo»

Se sustituyen las dos apariciones en `frontend/src/pages/Inicio.tsx` («Acuerda un intercambio justo» y «acuerdos justos») por «compensación calculada y transparente». Se verificó que ninguna prueba afirma esos textos, así que la única aserción a revisar es la que se toque por el rediseño.

## Riesgos / Compensaciones

- **Contraste de los pares nuevos** → se añade una prueba que calcula la relación de cada par (texto sobre fondo y superficie, blanco sobre el extremo del degradado, texto de botón sobre fondos claros, gráficos esenciales) y falla por debajo de 4.5:1 o 3:1. Los valores medidos a mano dan 8.66:1, 7.56:1 y 5.13:1 en los casos críticos.
- **Presupuesto de 160 kB gzip** → el carrusel y las ilustraciones salen del fragmento inicial por la carga diferida, no se añaden dependencias y `npm run auditar:bundle` falla si se excede. Si el inicio creciera demasiado, la salida es mover las tarjetas de «Cómo funciona» a datos más compactos antes que relajar el presupuesto.
- **Pruebas de presentación existentes** → `theme.test.ts` (anillo de foco y `MuiCard`), y cualquier prueba que dependa de la estructura de la barra, del inicio o de la cuadrícula de coincidencias. Se identifican al ejecutar `npm test` y se actualizan junto con el rediseño.
- **El carrusel diferido añade una petición en la página de inicio** → el esqueleto reserva las mismas dimensiones para no provocar saltos de diseño, y el carrusel va debajo del hero, así que el contenido principal pinta antes.
- **Las cifras de la franja pueden quedar desactualizadas** → una tarea de verificación las recalcula al cerrar el cambio y `frontend/docs/rendimiento.md` documenta cómo volver a contarlas.
- **El entorno de pruebas no calcula maquetación ni preferencias** → el contraste se calcula desde los tokens del tema (no desde el DOM), el movimiento reducido se simula con `matchMedia` y la comprobación visual real se repite en navegador como en el cambio anterior.
- **Duplicación con la especificación existente** → los requisitos de anuncio de estados, distinción de error y adaptabilidad ya viven en `skillmatch-web-client`; las deltas nuevas solo cubren lo que el rediseño agrega y las referencian en lugar de repetirlas.

## Plan de migración

1. Tema y pruebas del tema (paleta, radios, sombras, anillo de foco, degradado).
2. Barra de navegación y componentes compartidos (chip, estrellas, encabezado, aviso, esqueleto).
3. Página de inicio: hero, «Cómo funciona», franja de métricas y texto sin «justo».
4. Carrusel con su prueba y su carga diferida.
5. Acceso: panel de identidad y composición en dos columnas.
6. Espacio de trabajo: tarjetas, alta de habilidad en dos columnas y cuadrícula de coincidencias con puntaje, insignia y reputación.
7. Pruebas, documentación y medición final del bundle.

**Reversión:** todos los cambios son de presentación; revertir los archivos afectados devuelve el aspecto anterior sin migración de datos ni pasos de servidor. No hay cambios de esquema, así que no hace falta plan de datos.

## Preguntas abiertas

- Añadir `<meta name="theme-color">` con el fondo nuevo y regenerar el favicon desde el tema requiere tocar `index.html`, que está fuera del conjunto autorizado. El favicon actual ya usa `#1f4e79`, así que no bloquea nada y puede decidirse más adelante con permiso explícito.
