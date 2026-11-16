# Propuesta: rediseño visual de SkillMatch

## Por qué

La interfaz funciona y es accesible, pero su aspecto quedó a medio camino: parte de la paleta vive en el tema y otra parte se escribe a mano en los componentes, y todas las pantallas comparten una composición genérica que no comunica lo que hace la plataforma. En un producto cuyo valor depende de que dos personas desconocidas acuerden un intercambio, una identidad visual coherente, moderna y verificable sostiene la confianza. Además, el hero y el panel de acceso no tienen hoy una ilustración ni una jerarquía que expliquen el producto de un vistazo.

## Qué cambia

- **Identidad visual centralizada.** La paleta, los radios (16 px en tarjetas, 12 px en botones y campos) y las sombras se definen una sola vez en `createTheme`. Ningún componente declara colores literales.
- **Barra de navegación** sobre superficie blanca con borde inferior, logo SkillMatch en el color primario y botones con contraste verificado.
- **Inicio** con hero en dos columnas (texto 55 % a la izquierda, ilustración SVG 45 % a la derecha; una sola columna por debajo de 900 px), bloque "Cómo funciona" con 4 tarjetas con ícono (4 → 2 → 1 columnas) y franja de métricas con cifras reales y verificables.
- **Carrusel nuevo** en Inicio (`Carrusel.tsx`, carga diferida): 4 diapositivas con título, texto corto, botón e ilustración SVG propia; autoplay de 6 s con pausa al pasar el mouse o al enfocar, flechas e indicadores con `aria-label`, navegación por teclado y sin movimiento cuando el sistema pide movimiento reducido.
- **Login y Registro** en dos columnas desde 900 px: panel izquierdo con el degradado, el nombre SkillMatch y 3 beneficios cortos (estático, sin autoplay); a la derecha, la tarjeta del formulario con campos claros y errores visibles. En móvil se muestra solo la tarjeta del formulario.
- **Mi perfil, Mis acuerdos, Certificación y Calificaciones** en una columna de tarjetas, con "Agregar habilidad" en dos columnas (Tipo y Categoría). **Coincidencias** pasa a cuadrícula de 3 → 2 → 1 columnas, con el puntaje de 0 a 100 como barra de progreso, la insignia "Certificada" y las estrellas de reputación; estados vacíos y de carga cuidados.
- **Texto**: se elimina el uso de "justo"/"justos" y se dice "compensación calculada y transparente".
- **Sin cambios de comportamiento**: no se toca `/api/v1`, ni el backend Flask, ni la autenticación, ni las validaciones, ni las dependencias (`package.json` no cambia).

## Capacidades

### Capacidades nuevas

- `identidad-visual`: paleta, radios, sombras y contraste AA definidos en el tema y aplicados a la barra de navegación, las tarjetas, los formularios y los estados, sin colores literales en los componentes.
- `inicio-publico`: composición de la página de inicio (hero de dos columnas con ilustración, bloque "Cómo funciona" y franja de métricas con cifras reales).
- `carrusel-inicio`: comportamiento e interacción del carrusel de la página de inicio (diapositivas, autoplay, pausa, teclado, ARIA, movimiento reducido y carga diferida).
- `acceso`: composición de Login y Registro en dos columnas con panel de degradado y beneficios, y su variante de una sola columna en móvil.
- `espacio-de-trabajo`: composición de las pantallas de trabajo (perfil, coincidencias, acuerdos, certificación y calificaciones), incluidos la cuadrícula de coincidencias con barra de puntaje, insignia y reputación, y los estados vacíos y de carga.

### Capacidades modificadas

Ninguna. El rediseño agrega comportamiento nuevo y debe cumplir los requisitos ya existentes de `skillmatch-web-client` (contraste AA, foco visible, movimiento reducido, teclado, adaptabilidad y compatibilidad con la API) sin cambiarlos.

## Colores fijos detectados en `frontend/src/` y su migración al tema

| Ubicación | Valor actual | Migración |
| --- | --- | --- |
| `theme.ts` → `palette` | `#1f4e79`, `#2e7d32`, `#f4f6f9`, `#ffffff`, `#a24a00`, `#c62828` | Pasan a las ranuras del tema: `primary.main` `#1F4E79`, `primary.dark` `#163A59`, `secondary.main` y `success.main` `#2E7D32`, `background.default` `#F4F6FA`, `background.paper` `#FFFFFF`, `text.primary` `#111827`, `text.secondary` `#4B5563`, `divider` `#E5E7EB`. `warning.main` y `error.main` se conservan porque la paleta pedida no los redefine y ya cumplen AA. |
| `theme.ts` → anillo de foco | `#0b57d0` (contorno), `#ffffff` (borde del doble anillo) | Dejan de ser literales: el anillo se resuelve con un token del tema y el borde con `common.white`, para que el foco siga visible sobre la barra blanca y sobre el degradado. |
| `pages/Inicio.tsx:45` | `linear-gradient(135deg, rgba(31,78,121,0.96), rgba(46,125,50,0.88))` | Se reemplaza por un degradado del tema a opacidad total (`#1F4E79` → `#2E7D32`, nunca más claro que `#2E7D32`), reutilizable por el hero y por el panel de Login y Registro. |
| `theme.test.ts` | Afirma los hex literales y calcula contraste | Se actualiza para leer los valores del tema nuevo y seguir comprobando contraste AA. |
| `index.html` | Favicon con `%231f4e79` | Ya coincide con `primary.main`; se deja como está y no se toca sin permiso. |

## Impacto

- **Presentación modificada**: `frontend/src/theme.ts`, `frontend/src/theme.test.ts`, `frontend/src/components/Layout.tsx`, `frontend/src/pages/*.tsx` y los componentes visuales compartidos (`Estrellas`, `EstadoChip`, `EncabezadoPagina`, `EsqueletoLista`, `Aviso`, `ErrorRecuperable`, `Cargando`).
- **Archivos nuevos**: `frontend/src/components/Carrusel.tsx` con su prueba, las ilustraciones SVG del hero y de las diapositivas, y las pruebas de presentación nuevas.
- **Documentación**: `frontend/docs/accesibilidad.md`, `frontend/docs/rendimiento.md` y `README.md` (paleta, contraste y presupuesto de bundle).
- **Sin impacto** en `/api/v1`, `backend/`, `instance/`, autenticación, validaciones ni dependencias.
- **Presupuesto**: el fragmento inicial no puede pasar de 160 kB gzip (hoy 149.61 kB); el carrusel y las ilustraciones se cargan de forma diferida.
- **Riesgo principal**: los pares de color nuevos deben sostener 4.5:1 en texto y 3:1 en elementos no textuales, y las pruebas de presentación existentes que afirman textos o estructura tendrán que actualizarse junto con el rediseño.
