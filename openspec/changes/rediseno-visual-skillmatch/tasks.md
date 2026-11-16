# Tasks

## 1. Tema e identidad visual

- [x] 1.1 Declarar la paleta pedida (primario `#1F4E79`, primario oscuro `#163A59`, acento `#2E7D32`, fondo `#F4F6FA`, superficie `#FFFFFF`, texto `#111827`, texto secundario `#4B5563`, divisor `#E5E7EB`) y el degradado como valor del tema en `frontend/src/theme.ts`, conservando `warning` y `error`; verificar que `npx tsc --noEmit` pasa y que el degradado se lee desde el tema y no desde la página.
- [x] 1.2 Sustituir los literales del anillo de foco (`#0b57d0` y `#ffffff`) por tokens del tema, manteniendo el doble anillo sobre `MuiButtonBase` y el contorno global; verificar en `theme.test.ts` que el anillo sigue declarado y que sus dos tonos provienen del tema.
- [x] 1.3 Aplicar los radios (tarjeta 16 px, botones y campos 12 px) y las sombras suaves, y reescribir la aserción de `MuiCard` en `theme.test.ts` para comprobar que no se impone altura global y que el radio de tarjeta es 16; verificar que `npm test` pasa.
- [x] 1.4 Añadir a `theme.test.ts` el cálculo de contraste de los pares nuevos (texto principal y secundario sobre fondo y superficie, blanco sobre el extremo más claro del degradado, texto de botón sobre fondos claros y gráficos esenciales) exigiendo 4.5:1 o 3:1; verificar que `npm test` pasa y que un valor por debajo del umbral hace fallar la prueba.
- [x] 1.5 Documentar la paleta, los radios, las sombras y los contrastes medidos en `frontend/docs/accesibilidad.md`, y verificar que cada valor citado coincide con `frontend/src/theme.ts`.

## 2. Barra de navegación y componentes compartidos

- [x] 2.1 Recomponer `frontend/src/components/Layout.tsx` con la barra sobre superficie blanca, borde inferior del divisor, nombre SkillMatch en el primario y enlaces con contraste y foco visible, sin alterar el cajón móvil, el enlace de salto ni la región de anuncio; verificar con `npm test` que `Layout.test.tsx` sigue comprobando título, foco por ruta, anuncio y primer destino del tabulador.
- [x] 2.2 Revisar los componentes compartidos (`EstadoChip`, `Estrellas`, `EncabezadoPagina`, `Aviso`, `ErrorRecuperable`, `EsqueletoLista`, `Cargando`) para que tomen color, radio y sombra del tema; verificar con una búsqueda de valores de color literales en `frontend/src/` que no queda ninguno fuera de `theme.ts`.
- [x] 2.3 Actualizar las pruebas de presentación de la barra y de los componentes compartidos que el rediseño rompa; verificar que `npm test` pasa con el mismo número de pruebas o más.

## 3. Página de inicio

- [x] 3.1 Recomponer el hero de `frontend/src/pages/Inicio.tsx` en dos columnas (texto 55 % a la izquierda, ilustración SVG decorativa 45 % a la derecha) con una sola columna por debajo de 900 px; verificar con una prueba de presentación que en ancho reducido el texto y la ilustración se apilan y no hay desbordamiento horizontal.
- [x] 3.2 Recomponer el bloque "Cómo funciona" con cuatro tarjetas con ícono (4 → 2 → 1 columnas) y verificar con una prueba que existen cuatro tarjetas con su encabezado y que los íconos están ocultos para tecnologías de asistencia.
- [x] 3.3 Añadir la franja de métricas con las cifras reales (90 pruebas de backend, 132 de frontend y 21 rutas de `/api/v1`) y verificar que coinciden con el recuento real volviendo a contar las pruebas y listando las rutas de la API.
- [x] 3.4 Sustituir las apariciones de "justo" y "justos" en `frontend/src/pages/Inicio.tsx` por "compensación calculada y transparente" y verificar con una búsqueda en `frontend/src/` que no queda ninguna aparición y que `npm test` pasa.
- [x] 3.5 Documentar en `README.md` la composición del inicio y cómo recalcular las cifras de la franja, y verificar que los comandos citados se ejecutan tal como están escritos.

## 4. Carrusel de la página de inicio

- [x] 4.1 Crear `frontend/src/components/Carrusel.tsx` con las cuatro diapositivas (título, texto corto, botón e ilustración SVG propia) y la navegación por flechas e indicadores; verificar con `Carrusel.test.tsx` que hay cuatro diapositivas y que flechas e indicadores tienen nombre accesible.
- [x] 4.2 Implementar el avance automático cada 6 segundos con pausa al pasar el puntero y al enfocar, y detención definitiva al usar una flecha o un indicador; verificar con temporizadores simulados que avanza, que se pausa y que no vuelve a avanzar solo tras una interacción manual.
- [x] 4.3 Implementar la semántica del carrusel (`role="region"`, `aria-roledescription="carrusel"`, nombre accesible, diapositivas como grupo con "N de 4" y `aria-current` en el indicador activo) y el anuncio de la posición; verificar con una prueba que los roles, los nombres y el anuncio están presentes.
- [x] 4.4 Respetar la preferencia de movimiento reducido (sin avance automático y sin transición) y verificar con `matchMedia` simulado que no hay autoplay ni transición y que las cuatro diapositivas siguen siendo alcanzables.
- [x] 4.5 Cargar el carrusel de forma diferida desde `frontend/src/pages/Inicio.tsx` con `paginaDiferida`, `Suspense` y `LimiteErrores`, con un esqueleto de las mismas dimensiones; verificar con `npm run build` que el código del carrusel queda en un fragmento separado del inicial y que el inicio sigue renderizando sin el carrusel.
- [x] 4.6 Añadir el carrusel a las pruebas de humo de accesibilidad y documentar en `frontend/docs/accesibilidad.md` sus decisiones de autoplay, pausa y movimiento reducido; verificar que `npm test` pasa.

## 5. Pantallas de acceso

- [x] 5.1 Crear el panel de identidad compartido (degradado, nombre SkillMatch y tres beneficios cortos, estático) y recomponer `Login.tsx` y `Registro.tsx` en dos columnas desde 900 px; verificar con pruebas de presentación que en ancho reducido solo se muestra la tarjeta del formulario y que no hay desbordamiento horizontal.
- [x] 5.2 Verificar que el comportamiento de los formularios no cambia (mismas validaciones, mensajes del backend y destino tras el envío) actualizando `Login.test.tsx` y `Registro.test.tsx` si el rediseño lo exige y ejecutando `npm test`.
- [x] 5.3 Documentar en `frontend/docs/accesibilidad.md` el contraste del panel y del degradado del acceso, y verificar que los valores citados coinciden con los del tema.

## 6. Pantallas de trabajo

- [x] 6.1 Recomponer las tarjetas de `Perfil.tsx`, `Acuerdos.tsx`, `Certificacion.tsx` y `Calificaciones.tsx` en una sola columna con encabezados por sección; verificar con `npm test` que sus pruebas siguen pasando y que no aparece desplazamiento horizontal.
- [x] 6.2 Poner los campos Tipo y Categoría del alta de habilidad en dos columnas, apilados en pantallas angostas; verificar con una prueba de presentación que en ancho reducido se apilan y que el resto del formulario y el envío siguen funcionando.
- [x] 6.3 Convertir la lista de coincidencias en una cuadrícula de 3 a 2 a 1 columnas con tarjetas de altura uniforme; verificar con una prueba de presentación que en ancho reducido hay una sola columna y que ninguna tarjeta queda recortada.
- [x] 6.4 Mostrar el puntaje de cada coincidencia como barra de progreso con su valor numérico y su escala accesible; verificar con pruebas que el valor es visible, que la barra expone el puntaje y que los extremos 0 y 100 se representan dentro del rango.
- [x] 6.5 Mostrar la insignia "Certificada" con texto y la reputación con estrellas, promedio y cantidad, sin estrellas vacías ni valores inventados cuando no hay calificaciones; verificar con pruebas los tres casos.
- [x] 6.6 Cuidar los estados de carga (marcador con la forma del contenido esperado) y de lista vacía (explicación y acción siguiente, distinto de un error); verificar con pruebas que la pantalla no queda en blanco durante la carga y que el estado vacío se distingue de un error.

## 7. Verificación de integración

- [x] 7.1 Ejecutar `npm test`, `npm run build` y `npm run auditar:bundle` y verificar que todas las pruebas pasan, que el build termina sin errores y que el fragmento inicial no pasa de 160 kB gzip.
- [x] 7.2 Ejecutar `.venv\Scripts\python.exe -m unittest discover -s tests` y verificar las 90 pruebas, confirmando además que no hay cambios en `backend/`, en `instance/` ni en `/api/v1`.
- [x] 7.3 Recorrer en navegador real las pantallas rediseñadas a 320, 480, 768, 1024 y 1440 px, comprobando contraste, foco visible, ausencia de desbordamiento horizontal y el carrusel con teclado y con movimiento reducido; registrar los resultados y las limitaciones en `frontend/docs/accesibilidad.md`.
- [x] 7.4 Actualizar `README.md` con la identidad visual y las cifras finales del bundle, y verificar que los comandos documentados se ejecutan tal como están escritos.

## Workflow follow-up

- Revisar y aprobar los artefactos antes de iniciar la implementación con `/opsx-apply`.
- Archivar el cambio cuando la implementación y la verificación estén completas.
