# Accesibilidad del frontend

Registro de decisiones, verificaciones y limitaciones de accesibilidad del cliente React.

## Foco visible

El tema (`src/theme.ts`) define dos capas de indicador cuyos dos tonos se leen de sus propios tokens, de modo que el foco se distingue tanto sobre las superficies claras como sobre las superficies de color:

| Contexto | Estilo | Motivo |
| --- | --- | --- |
| Elementos generales (`*:focus-visible`) | `outline: 3px solid` `primary.main` (`#1F4E79`), `outline-offset: 3px` | Anillo azul separado del borde; contraste alto sobre el fondo `#F4F6FA` y la superficie `#FFFFFF` |
| Controles `MuiButtonBase` | `outline: 2px solid` `background.paper` (`#FFFFFF`) + `box-shadow: 0 0 0 5px` `primary.main` (`#1F4E79`) | Contorno interior visible sobre los botones rellenos del color primario, con halo azul sobre la barra blanca y el fondo claro |

Ningún tono del anillo es un literal: se resuelven desde `base.palette.primary.main` y `base.palette.background.paper` al construir el tema, y `theme.test.ts` comprueba que lo declarado coincide con esas ranuras.

El foco del navegador por defecto se sustituye solo con `:focus-visible`, de modo que el ratón no muestra el anillo, pero el teclado sí.

## Barra fija y destino del foco

- La `AppBar` es `position="sticky"`; su `Toolbar` mide 56 px en `xs` y 64 px desde `sm`.
- El elemento raíz usa `scroll-padding-top: 88px` y los encabezados `scroll-margin-top: 88px`, lo que deja entre 24 y 32 px de holgura y evita que la barra tape el título o el control enfocado.
- Al cambiar de ruta, `useFocoRuta` lleva el foco al `<main id="contenido" tabIndex={-1}>`; el enlace "Saltar al contenido" sigue apuntando a ese mismo destino.

## Formularios

- Cada `TextField` declara su ayuda o su error como `helperText`; MUI enlaza ese texto con `aria-describedby` (`<id>-helper-text`) y marca `aria-invalid` cuando `error` está activo, sin código extra.
- Los controles que no son `TextField` usan identificadores explícitos: el `Select` de categoría del perfil apunta a `#perfil-categoria-error` y el `Rating` de `Calificar` (`#calificar-puntuacion`) apunta a `#calificar-puntuacion-error`.
- Tras un envío fallido, `utils/foco.ts` lleva el foco al primer control con error en el orden visual del formulario. El foco se aplaza un ciclo de eventos para que no lo pise el clic que enfoca el botón de envío.
- Los valores nunca se limpian al fallar: los formularios son controlados y el error solo cambia el texto de ayuda, por lo que se conserva lo escrito.

### Autocompletado y teclados

Los campos de cuenta, correo y valores numéricos declaran su significado para que el navegador autocomplete de forma predecible y el teclado móvil muestre la distribución adecuada:

| Campo | `type` | `autoComplete` | `inputMode` | `spellCheck` |
| --- | --- | --- | --- | --- |
| Nombre (registro y perfil) | `text` | `name` | — | `false` |
| Correo (login y registro) | `email` | `email` | `email` | `false` |
| Contraseña de acceso | `password` | `current-password` | — | — |
| Contraseña nueva | `password` | `new-password` | — | — |
| Habilidad del perfil | `text` | `off` | — | `false` |
| Valor aproximado (COP) | `number` | `off` | `numeric` | — |

MUI reenvía `autoComplete` al `<input>` y `type` al control, pero `inputMode` y `spellCheck` no son props de `TextField`: se pasan por `slotProps.htmlInput` para que lleguen al elemento real y no al contenedor.

Procedimiento de revisión manual en navegador (se ejecuta junto con la regresión de la tarea 8.2, porque el autocompletado real no se puede simular en `jsdom`):

1. `npm run dev` y abrir el flujo de registro; comprobar que el nombre y el correo se ofrecen como sugerencias guardadas y que la contraseña nueva no se rellena con la de acceso.
2. Cerrar sesión e iniciar sesión: el correo debe sugerir cuentas guardadas y la contraseña debe aceptar la credencial del gestor, no la de registro.
3. Editar el perfil: confirmar que el nombre se autocompleta y que la habilidad y el valor no muestran sugerencias del navegador.
4. En un dispositivo o emulador móvil, enfocar el correo y el valor numérico y comprobar que aparece el teclado con `@` y el teclado numérico, respectivamente.
5. Anotar el navegador y la versión usados; una discrepancia con la tabla anterior se registra como incidencia.

## Identidad visual

La paleta, los radios y las sombras viven en `src/theme.ts` y son la única fuente de color de la interfaz: ningún componente ni página declara valores literales.

| Ranura | Valor | Uso |
| --- | --- | --- |
| `primary.main` | `#1F4E79` | Marca, enlaces, anillo de foco, barra de puntaje |
| `primary.dark` | `#163A59` | Estados activos y hover sobre el primario |
| `secondary.main` / `success.main` | `#2E7D32` | Acento, insignia de certificación, extremo del degradado |
| `background.default` | `#F4F6FA` | Fondo de la aplicación |
| `background.paper` | `#FFFFFF` | Tarjetas, barra de navegación, superficies |
| `text.primary` | `#111827` | Texto principal |
| `text.secondary` | `#4B5563` | Texto secundario y bordes que comunican información |
| `divider` | `#E5E7EB` | Separadores decorativos (borde de la barra, listas) |
| `warning.main` | `#a24a00` | Estrellas de reputación y estados pendientes |
| `error.main` | `#c62828` | Errores y estados rechazados |

Radios y sombras:

- Tarjetas: 16 px (`MuiCard.styleOverrides.root.borderRadius`), sin altura global.
- Botones y campos: 12 px (`shape.borderRadius`).
- Tarjetas y elementos elevados: sombra suave de la elevación 1 del tema (`shadows[1]`), sin bordes duros ni sombras marcadas.

El degradado de la marca se expone como `theme.paletaMarca.degradado` y va del primario al acento; su extremo más claro es el acento, nunca un tono aclarado por encima de él.

## Contraste y movimiento

Cada par de la identidad se mide con la luminancia relativa de WCAG (coeficientes 0.2126/0.7152/0.0722 y proporción `(claro + 0.05) / (oscuro + 0.05)`). `theme.test.ts` recalcula todos los pares desde los tokens, así que un cambio de tono que rompa el contraste hace fallar la prueba.

| Combinación | Contraste | Umbral AA |
| --- | --- | --- |
| Texto principal `#111827` sobre el fondo `#F4F6FA` | 16.40:1 | 4.5:1 ✓ |
| Texto principal `#111827` sobre la superficie `#FFFFFF` | 17.74:1 | 4.5:1 ✓ |
| Texto secundario `#4B5563` sobre el fondo `#F4F6FA` | 6.99:1 | 4.5:1 ✓ |
| Texto secundario `#4B5563` sobre la superficie `#FFFFFF` | 7.56:1 | 4.5:1 ✓ |
| Texto blanco `#FFFFFF` sobre el extremo más claro del degradado (acento `#2E7D32`) | 5.13:1 | 4.5:1 ✓ |
| Primario `#1F4E79` sobre la superficie `#FFFFFF` | 8.66:1 | 4.5:1 ✓ |
| Acento `#2E7D32` sobre la superficie `#FFFFFF` | 5.13:1 | 4.5:1 ✓ |
| Advertencia `#a24a00` sobre la superficie `#FFFFFF` | 5.97:1 | 4.5:1 ✓ |
| Error `#c62828` sobre la superficie `#FFFFFF` | 5.62:1 | 4.5:1 ✓ |
| Texto de botón en el primario, el acento, la advertencia y el error sobre el fondo `#F4F6FA` | 8.00:1 / 4.74:1 / 5.52:1 / 5.20:1 | 4.5:1 ✓ |
| Barra de puntaje: primario `#1F4E79` sobre el fondo `#F4F6FA` | 8.00:1 | 3:1 ✓ |
| Estrellas de reputación: advertencia `#a24a00` sobre la superficie `#FFFFFF` | 5.97:1 | 3:1 ✓ |
| Bordes informativos: texto secundario `#4B5563` sobre la superficie `#FFFFFF` | 7.56:1 | 3:1 ✓ |

El `divider` `#E5E7EB` queda por debajo de 3:1 (1.24:1 sobre blanco) y por eso solo se usa en separadores decorativos, nunca como el único indicador de un límite o de un estado; los bordes que comunican información usan `text.secondary`.

Las tarjetas ya no llevan `height: 100%` global: cada página decide su altura y el contenido corto deja de estirarse hasta igualar la tarjeta más alta de la fila.

Con `prefers-reduced-motion: reduce`, el tema reduce animaciones y transiciones a `0.01ms` y fuerza desplazamiento instantáneo, de modo que los cambios de ruta y los estados de carga no animan.

## Carrusel de la página de inicio

El carrusel vive en `src/components/Carrusel.tsx` y solo se monta en la página de inicio. Se descarga con `paginaDiferida` (`React.lazy` con reintento) dentro de un `Suspense` con un esqueleto de la misma altura (`ALTO_CARRUSEL`) y de un `LimiteErrores` propio, de modo que su código y sus ilustraciones no entran en el fragmento inicial y un fallo suyo no tumba la página.

Decisiones de movimiento:

- **Avance automático:** un `setInterval` de 6000 ms (`INTERVALO_CARRUSEL`) pasa a la diapositiva siguiente.
- **Pausa con el puntero:** `onMouseEnter` detiene el avance y `onMouseLeave` lo reanuda.
- **Pausa con el foco:** `onFocus` detiene el avance y `onBlur` solo lo reanuda cuando el foco sale del carrusel (`relatedTarget` fuera del contenedor), así que moverse entre sus controles no reinicia el temporizador.
- **Detención definitiva:** usar una flecha o un indicador marca el carrusel como detenido y no vuelve a avanzar solo sin una acción explícita.
- **Movimiento reducido:** con `prefers-reduced-motion: reduce` (`useMediaQuery`) no hay avance automático ni transición; el cambio de diapositiva es inmediato y las cuatro siguen alcanzables con las flechas y los indicadores.

Semántica:

| Elemento | Rol y nombre accesible |
| --- | --- |
| Región | `role="region"` con `aria-roledescription="carrusel"` y nombre por `aria-labelledby` al encabezado "Novedades" |
| Diapositiva | `role="group"` con `aria-roledescription="diapositiva"` y `aria-label="N de 4"`; las inactivas llevan `aria-hidden="true"` y `visibility: hidden`, así que no compiten por el foco ni por la lectura |
| Flechas | `button` con `aria-label` "Diapositiva anterior" y "Diapositiva siguiente" |
| Indicadores | `button` con `aria-label` "Ir a la diapositiva N: título"; el activo expone `aria-current="true"` |
| Posición | Región viva `role="status"` con "Diapositiva N de 4: título" cada vez que cambia |

Las ilustraciones son SVG propios con `aria-hidden="true"` y `focusable="false"`, y usan `currentColor` y opacidades: no declaran colores literales.

Limitaciones:

- `jsdom` no anima ni evalúa `prefers-reduced-motion` de verdad: la prueba simula `matchMedia` y comprueba que no hay avance ni transición, pero el aspecto del cambio animado se revisa en la pasada de navegador real de la tarea 7.3.
- La detención definitiva dura lo que dura la página: al recargar, el carrusel vuelve a avanzar solo.

## Acceso: panel de identidad y formularios

`src/components/PanelIdentidad.tsx` es el panel lateral compartido por `Login.tsx` y `Registro.tsx`. Ambas páginas lo colocan junto al formulario dentro de una rejilla:

- **Desde 900 px** (punto de corte `md` de MUI) la rejilla usa `1fr 1fr`: el panel ocupa la izquierda y la tarjeta del formulario la derecha.
- **Por debajo de 900 px** el panel declara `display: none`, así que solo se muestra la tarjeta del formulario ocupando la fila completa.
- Las columnas son fracciones fluidas (`1fr`) y el panel no declara anchos mínimos: el contenido se adapta al ancho disponible sin provocar desplazamiento horizontal.

Contraste del panel: el texto usa `primary.contrastText` (blanco) sobre el degradado de la marca. El par crítico es el extremo más claro del degradado (el acento `#2E7D32`), donde el blanco mide 5.13:1 y supera el 4.5:1 de AA. Ninguno de los dos valores se escribe en el componente: el degradado sale de `theme.paletaMarca.degradado` y el color del texto de `primary.contrastText`.

El panel es estático: sus tres beneficios se muestran a la vez y no rotan, no se reproducen ni cambian solos. No declara animación ni transición, así que tampoco hay movimiento que reducir con `prefers-reduced-motion`.

## Contenido largo y acciones de lista

- **Perfil:** cada habilidad es un `ListItem` con `flexWrap` y el texto con `flex: 1 1 240px` y `minWidth: 0`. Los nombres y el valor usan `overflow-wrap: anywhere`, y el botón "Eliminar" ya no es un `secondaryAction` superpuesto: va después del texto con `margin-left: auto`. En anchos estrechos la acción cae a su propia fila y nunca tapa el nombre.
- **Certificación:** la evidencia y la observación conservan los saltos de línea con `white-space: pre-wrap` y permiten cortar enlaces o cadenas sin espacios con `overflow-wrap: anywhere`. La lista de solicitudes resueltas aplica el mismo corte a su texto principal y secundario.
- **Acuerdos:** los nombres de las partes, los valores y el resultado usan `overflow-wrap: anywhere`; el botón "Calificar a …" se limita a `max-width: 100%` y centra su texto. Las acciones de aceptar y rechazar ya se apilaban en columna desde `xs`.
- **Pruebas:** los tres módulos se renderizan con nombres, evidencias, observaciones y resultados largos (incluido un enlace de 120 caracteres sin espacios) para comprobar que el contenido completo permanece en el DOM y que la acción de eliminar queda fuera del bloque de texto.
- **320 px:** `jsdom` no calcula layout ni desbordamiento horizontal, así que la comprobación de píxeles se realiza en la revisión manual de anchos de la tarea 6.3 y se registra con sus resultados.

## Revisión de anchos (320–1440 px)

Fecha: 2026-11-15 · Microsoft Edge headless 142 (Chromium) · `prefers-reduced-motion: reduce` · emulación táctil en anchos ≤ 600 px.

### Procedimiento

1. `npm run build` para servir el cliente real desde `frontend/dist`.
2. Servidor Flask temporal (`backend.create_app` con una base SQLite aparte, sembrada con `datos_demo._cargar()`) en `127.0.0.1:5001`; la base de trabajo `instance/skillmatch.db` no se toca.
3. Edge headless con el protocolo DevTools (`--remote-debugging-port`), sin añadir dependencias al proyecto. El script de auditoría vive fuera del repositorio.
4. Rutas medidas: públicas `/`, `/login`, `/registro`, `/ruta-inexistente`; privadas con sesión iniciada `/perfil`, `/matches`, `/acuerdos`, `/certificacion`, `/calificaciones`, `/acuerdo/4`, `/calificar/1`.
5. Anchos: 320, 480, 768, 1024 y 1440 px (alto 900 px), más el cajón de navegación móvil abierto a 320 px.
6. Por cada combinación se mide:
   - `document.documentElement.scrollWidth` frente al ancho de ventana (desbordamiento horizontal).
   - Elementos pintados cuyo borde derecho supera el ancho de ventana, ignorando `position: fixed`, `visibility: hidden` y `opacity: 0`.
   - Pares de controles interactivos (botones, enlaces, `role="button"`) con intersección de área mayor a 4 px².
   - Controles interactivos con altura menor a 44 px o ancho menor a 24 px.

### Resultados

| Ancho | Páginas | Desbordamiento horizontal | `scrollWidth` máximo | Controles superpuestos | Puntero simulado |
| --- | --- | --- | --- | --- | --- |
| 320 px | 11 | 0 | 320 | 0 | grueso (táctil) |
| 480 px | 11 | 0 | 480 | 0 | grueso (táctil) |
| 768 px | 11 | 0 | 768 | 0 | fino |
| 1024 px | 11 | 0 | 1024 | 0 | fino |
| 1440 px | 11 | 0 | 1440 | 0 | fino |

Total: 55 mediciones de página sin desbordamiento ni controles superpuestos. El cajón móvil a 320 px tampoco desborda (`scrollWidth` 320).

### Ajustes derivados

- El tema añade `minHeight` y `minWidth` de 44 px a `MuiButtonBase` bajo `@media (pointer: coarse), (max-width: 600px)`. Así los botones, los enlaces con forma de botón y los `IconButton` alcanzan el objetivo táctil recomendado solo donde se toca con el dedo, sin cambiar la densidad del escritorio.
- "Saltar al contenido" y la marca "SkillMatch" pasan a `inline-flex` con `minHeight: 44` px: antes medían 40 y 32 px y eran los dos primeros destinos del tabulador.
- Los botones de abrir y cerrar el menú móvil fijan 44 × 44 px explícitos, porque son controles solo-icono y el ancho de 40 px quedaba corto en tabletas con puntero fino.

### Excepciones registradas

| Elemento | Altura observada | Motivo por el que no se agranda |
| --- | --- | --- |
| "Regístrate", "Inicia sesión", "Revisar mis acuerdos", "← Volver a coincidencias" | 19–39 px | Enlaces dentro de una frase: la excepción de contenido en línea de WCAG 2.5.8 aplica y agrandarlos rompería el flujo del texto. |
| Botones de escritorio ("Guardar nombre", "Agregar", "Proponer acuerdo", "Entrar", "Enviar propuesta") | 37–42 px | En puntero fino el mínimo AA de 2.5.8 es 24 × 24 px; 44 px es recomendación para tacto y se aplica en ≤ 600 px. |
| "Eliminar" de cada habilidad | 31 px | `size="small"` dentro de una fila de lista; conserva 24 px de alto y separación suficiente respecto a los controles vecinos. |
| "Cerrar menú" sobre "Abrir menú de navegación" | — | Solapamiento esperado: el cajón abierto cubre la barra. El botón de cierre queda por encima en el orden de pintado y es el único enfocable del par. |

Las capturas de 320 px de inicio, perfil, acuerdos, coincidencias y cajón se revisaron una a una para confirmar que el texto largo se parte, que las acciones caen a su propia fila y que ninguna etiqueta queda recortada.

## Pruebas de humo con axe

`axe-core` se agregó como dependencia de desarrollo (no viaja al bundle) y `src/test/accesibilidad.ts` expone `esperarSinViolaciones(contenedor, opciones)`.

- Se ejecuta `axe.run` sobre el `document.body` o sobre el contenedor renderizado, con temporizador de espera para que las aserciones ocurran después de las consultas a la API.
- La regla `color-contrast` está desactivada: `jsdom` no calcula colores pintados ni layout, así que axe no puede medirla. El contraste se verifica por cálculo en `theme.test.ts` y con la inspección visual.
- Las reglas de estructura (`region`, `landmark-one-main`, `page-has-heading-one`) solo se evalúan en la prueba del cajón, que monta el `Layout` completo con `header`, `nav` y `main`. Las pruebas de página suelta envuelven el componente en `<main>` para no generar falsos positivos.
- Hay una prueba de control con un `<button>` sin nombre accesible que exige la violación `button-name`: si axe dejara de reportar, esa prueba falla y avisa que las demás ya no son confiables.

Cobertura actual: `Inicio` (con el carrusel ya descargado), `Carrusel`, `Login` (con el panel de identidad), `Perfil`, `Matches` y el cajón de navegación móvil abierto. Cada prueba espera el contenido real (encabezado, campo, región del carrusel o tarjeta) antes de auditar, para no analizar un esqueleto de carga.

## Verificación

### Automatizada

| Comprobación | Prueba |
| --- | --- |
| El título del documento cambia por ruta | `components/Layout.test.tsx` |
| El foco pasa al contenido al navegar y no se mueve en el montaje inicial | `components/Layout.test.tsx` |
| La región viva anuncia la página actual | `components/Layout.test.tsx` |
| "Saltar al contenido" sigue siendo el primer destino del tabulador | `components/Layout.test.tsx` |
| Las reglas de foco y desplazamiento existen en el tema | `theme.test.ts` |
| Los formularios asocian ayudas y errores con `aria-describedby` y enfocan el primer campo inválido | `pages/Login.test.tsx`, `pages/Registro.test.tsx`, `pages/Perfil.test.tsx`, `pages/Calificar.test.tsx`, `pages/Certificacion.test.tsx` |
| Los campos de cuenta, correo y valor numérico declaran `type`, `autoComplete`, `inputMode` y `spellCheck` | `pages/Login.test.tsx`, `pages/Registro.test.tsx`, `pages/Perfil.test.tsx` |
| La advertencia alcanza contraste AA, se respeta el movimiento reducido y las tarjetas no tienen altura global | `theme.test.ts` |
| Nombres, evidencias, observaciones y resultados largos se muestran completos y las acciones no se superponen al texto | `pages/Perfil.test.tsx`, `pages/Certificacion.test.tsx`, `pages/Acuerdos.test.tsx` |
| Inicio, el carrusel, Login, Perfil, Coincidencias y el cajón móvil no tienen violaciones detectables por axe | `accesibilidad.test.tsx` |
| El carrusel solo muestra una diapositiva, pausa con puntero y foco, se detiene tras una interacción manual y respeta el movimiento reducido | `components/Carrusel.test.tsx` |
| El carrusel se carga bajo demanda y la página muestra progreso mientras llega | `pages/Inicio.test.tsx`, `components/Carrusel.test.tsx` |
| El panel de identidad del acceso muestra el degradado, el nombre y tres beneficios estáticos, y se oculta por debajo de 900 px | `components/PanelIdentidad.test.tsx` |
| El acceso se compone en una columna y en dos columnas desde 900 px, con el panel a la izquierda del formulario | `pages/Login.test.tsx`, `pages/Registro.test.tsx` |
| Las pantallas de trabajo apilan sus tarjetas en una columna y cada una se anuncia con el encabezado que la identifica | `pages/Acuerdos.test.tsx`, `pages/Certificacion.test.tsx`, `pages/Calificar.test.tsx` |
| Tipo y Categoría del alta de habilidad van en dos columnas desde 600 px y se apilan en ancho reducido | `pages/Perfil.test.tsx` |
| Las coincidencias se organizan en una cuadrícula de una, dos y tres columnas con tarjetas que crecen con su contenido y anclan la acción al pie | `pages/Matches.test.tsx` |
| El puntaje se muestra como barra de progreso con su valor visible y su escala accesible, incluidos los extremos 0 y 100 | `pages/Matches.test.tsx` |
| La insignia "Certificada" y la reputación con estrellas, promedio y cantidad; sin calificaciones no se inventan valores | `pages/Matches.test.tsx` |
| La carga reserva la forma de las tarjetas y la lista vacía se explica con una acción, distinta de un error | `pages/Matches.test.tsx`, `pages/Acuerdos.test.tsx`, `pages/Certificacion.test.tsx` |
| El auditor de axe sigue detectando violaciones reales | `accesibilidad.test.tsx` → "el auditor detecta una violación conocida" |
| Los ocho flujos se completan solo con teclado en navegador real y cada ruta tiene un `main`, un `h1` y cero controles sin nombre | Regresión CDP de la tarea 8.2 (ver sección "Regresión en navegador real") |

### Revisión visual

Fecha: 2026-11-15 · navegador de escritorio · zoom 100 % y 200 %

Procedimiento:

1. `npm run dev` y abrir la aplicación.
2. Recorrer la página solo con `Tab` y `Shift+Tab`, comprobando que cada control muestra un anillo visible y que el orden coincide con el orden visual.
3. Activar "Saltar al contenido" y navegar entre rutas para confirmar que el foco cae en el contenido y que la barra fija no lo cubre.
4. Repetir con la barra de navegación superior (fondo azul) y con botones contenidos (fondo azul) para validar el doble anillo.

Resultado de la inspección estática y de las pruebas automatizadas: sin incidencias. La revisión de anchos 320–1440 px se completó en la tarea 6.3 (ver sección anterior) y el recorrido de teclado en navegador real, en la tarea 8.2 (ver sección siguiente).

## Regresión en navegador real (tarea 8.2)

Fecha: 2026-11-15 · Microsoft Edge headless 142 (Chromium) · ventana 1280 × 900 · servidor Flask temporal con la base demo en `127.0.0.1:5001`.

### Procedimiento

1. `npm run build` y el servidor temporal de la tarea 6.3 sirviendo `frontend/dist`.
2. Edge headless controlado por el protocolo DevTools (CDP): `Input.dispatchKeyEvent` para el teclado, `Accessibility.getFullAXTree` para el árbol de accesibilidad.
3. Barrido de tabulador: 6 a 10 pulsaciones por ruta, registrando etiqueta, tamaño, visibilidad y anillo de foco de cada parada.
4. Flujos completos solo con teclado: registro, inicio de sesión, alta de habilidad en el perfil, filtros de coincidencias (incluida la escritura y restauración de la URL), propuesta de acuerdo, solicitud de certificación y vista de calificaciones.
5. Por ruta se revisó el árbol de accesibilidad: cantidad de `main`, encabezados de nivel 1, regiones vivas y controles sin nombre accesible.

### Resultados de los flujos

| Flujo | Resultado | Evidencia |
| --- | --- | --- |
| Registro | OK | `Tab` entre campos y `Enter` envían; llega a `/login` con "Registro exitoso. Ahora inicia sesión." |
| Inicio de sesión | OK | `Enter` en la contraseña envía; llega a `/perfil` |
| Perfil: agregar habilidad | OK | Select abierto con `Enter`/`↓`, valor escrito y `Enter` envía; la habilidad aparece en la lista |
| Coincidencias: filtros | OK | Select y casilla operados con `Enter`, `↓` y `Espacio`; URL resultante `/matches?categoria=Programaci%C3%B3n&solo_mutuo=1` |
| Coincidencias: restaurar URL | OK | Abrir `/matches?categoria=Diseño&solo_mutuo=1&orden=valor` muestra "Diseño", "Mayor valor" y la casilla marcada, sin reescribir la URL |
| Acuerdo: enviar propuesta | OK | Select elegido con teclado y `Enter` en el botón de envío; navega a `/acuerdos` |
| Certificación: solicitar | OK | Evidencia escrita y envío con `Enter`; aparece el mensaje de solicitud enviada |
| Calificaciones | OK | La vista carga con teclado y sin controles sin nombre |

Total: 8 de 8 flujos correctos, 0 incidencias.

### Árbol de accesibilidad

| Ruta | `main` | `h1` | Regiones vivas | Controles sin nombre |
| --- | --- | --- | --- | --- |
| `/` | 1 | "Conectando talentos, impulsando proyectos" | 1 | 0 |
| `/login` | 1 | "Iniciar sesión" | 1 | 0 |
| `/registro` | 1 | "Registro" | 1 | 0 |
| `/perfil` | 1 | "Mi perfil" | 1 | 0 |
| `/matches` | 1 | "Coincidencias" | 1 | 0 |
| `/acuerdo/4` | 1 | "Proponer acuerdo" | 2 | 0 |
| `/certificacion` | 1 | "Certificación de habilidades" | 1 | 0 |
| `/calificaciones` | 1 | "Calificaciones y comentarios" | 1 | 0 |

Cada ruta expone exactamente un `main` y un `h1`, y ningún `textbox`, `combobox`, `checkbox`, `radio`, `button`, `link` o `slider` del árbol queda sin nombre accesible. `/acuerdo/:id` declara dos regiones vivas porque suma el anuncio del cálculo del acuerdo al de cambio de ruta.

### Barrido de tabulador

- El primer destino es siempre "Saltar al contenido" y el segundo la marca "SkillMatch", ambos con `outline` de 3 px.
- Los enlaces y botones de la barra superior muestran el anillo doble (borde blanco de 2 px más halo azul) para no perderse sobre el fondo azul.
- Los campos de texto no pintan `outline` en el propio `input`: el anillo lo dibuja el `fieldset` de MUI en su estado de foco. `*:focus-visible` sigue cubriendo cualquier control que no use ese contenedor.
- Ninguna parada quedó fuera de la ventana ni con tamaño cero.

### Limitaciones

- No hay un lector de pantalla de escritorio (NVDA o Narrator) automatizable en este entorno, así que no se ejecutó uno de verdad. En su lugar se usó el árbol de accesibilidad de Chromium vía CDP, que es la misma fuente que consume un lector: se comprueban roles, nombres accesibles, jerarquía y regiones vivas, pero no la locución real ni la configuración del usuario.
- El anuncio de cambio de ruta se verificó por la presencia de la región viva y por las pruebas de `Layout`, no escuchando la locución.
- El autocompletado del navegador no se puede forzar de forma fiable en headless: se comprobó que los atributos `autoComplete`, `type`, `inputMode` y `spellCheck` están en el DOM, no el diálogo real de sugerencias.
- La verificación se hizo con datos demo; una cuenta sin habilidades, sin acuerdos o sin calificaciones muestra estados vacíos que no se recorrieron en esta pasada.

## Recorrido visual del rediseño (tarea 7.3)

Fecha de registro: 2026-11-15 · verificación realizada en este entorno automatizado (sin sesión interactiva de navegador real).

- **Anchos 320, 480, 768, 1024 y 1440 px:** no se realizó una pasada manual interactiva adicional en este cierre. Se verificaron de forma automatizada la composición responsiva declarada en el código y las pruebas (`Inicio`, `Carrusel`, acceso, coincidencias y pantallas de trabajo), además del build sin errores. La ausencia de desbordamiento horizontal en navegador real queda como comprobación manual pendiente fuera de este entorno.
- **Contraste y foco visible:** verificados por cálculo de tokens del tema y por pruebas automatizadas (`theme.test.ts`, humo de accesibilidad con axe y pruebas de foco/ruta). La percepción visual del anillo sobre todas las combinaciones reales no se inspeccionó manualmente en esta pasada.
- **Carrusel con teclado y con movimiento reducido:** verificado por pruebas (`Carrusel.test.tsx`: flechas/indicadores con nombre accesible, pausa con foco, detención tras interacción manual, `prefers-reduced-motion` simulado sin autoplay ni transición y cuatro diapositivas alcanzables) y por humo de accesibilidad. El recorrido con teclado físico y el comportamiento del sistema de movimiento reducido en navegador real no se ejecutaron en este entorno.
- **Limitación:** el entorno no permitió completar el recorrido interactivo en navegador real solicitado por la tarea; los resultados anteriores de regresión en navegador (secciones previas de este documento) y las verificaciones automatizadas del cierre respaldan el estado actual, pero no sustituyen esa inspección visual manual.

## Limitaciones

- `jsdom` no calcula estilos de pseudo-clases ni contraste; las pruebas verifican estructura, orden de foco y valores del tema, no píxeles.
- `jsdom` no ejecuta el autocompletado ni los teclados del sistema; las pruebas solo comprueban los atributos y la revisión manual en navegador se hace en la tarea 8.2.
- axe (tarea 8.1) no evalúa contraste ni layout en `jsdom`: la regla `color-contrast` se desactiva y el tamaño de los objetivos táctiles se verificó con la auditoría de anchos en navegador real.
- MUI `Rating` no expone un slot para sus `input`; `aria-describedby` se aplica al contenedor del grupo y el foco se lleva al radio seleccionado.
- No hay lector de pantalla de escritorio en este entorno: la regresión de la tarea 8.2 usa el árbol de accesibilidad de Chromium por CDP como aproximación y sus límites están en esa sección.
- Los navegadores soportados son los que entienden `prefers-reduced-motion`, `:focus-visible` y `@media (pointer: coarse)`: Chrome/Edge 105 o superior, Firefox 120 o superior y Safari 15.4 o superior. En versiones anteriores el anillo de foco y el bloque de movimiento reducido no se aplican, pero la navegación y el contenido siguen siendo utilizables.
