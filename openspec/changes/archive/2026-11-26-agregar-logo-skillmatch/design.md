# Diseño

## Contexto

El cliente React ya tiene el tema MUI con primario `#1F4E79` y `contrastText` blanco, una barra azul implementada en el cambio anterior y cinco archivos de imagen sin usar en `frontend/public/img/logo/`. La barra muestra hoy el nombre como `Typography` enlazado a Inicio, el pie incluye el nombre en su texto, el panel de acceso muestra otro `Typography` con el nombre y `frontend/index.html` conserva un favicon SVG provisional. Las pruebas localizan el enlace de Inicio por el nombre accesible «SkillMatch» y `PanelIdentidad.test.tsx` comprueba el texto que se retira. `backend/spa.py` ya entrega archivos existentes de `dist/` por `send_from_directory`, de modo que el servidor no tiene que cambiar. La motivación está en `proposal.md`; los comportamientos exigidos están en las dos deltas de `specs/`.

## Objetivos / No objetivos

**Objetivos:**

- Reutilizar los cinco archivos existentes sin regenerarlos ni importarlos al código JavaScript.
- Mantener un único origen de color: el tema MUI, sin literales de color en componentes.
- Preservar el nombre accesible del enlace a Inicio y el foco visible.
- Reservar el espacio de cada imagen y ofrecer respaldo textual cuando falle.
- Mantener los flujos de autenticación, las validaciones y la API intactos.

**No objetivos:**

- Modificar `/api/v1`, Flask, la autenticación, las validaciones ni los archivos de imagen.
- Cambiar el banner degradado de Inicio, el carrusel, el panel de beneficios ni otras vistas.
- Agregar dependencias externas o cambiar el tema de color.
- Perseguir el favicon anterior una vez reemplazado.

## Decisiones

1. **Imágenes servidas como recursos estáticos.** Se referencian por `/img/logo/<nombre>` desde `public/`, sin `import`. Vite las copia a `dist/img/logo/`; así no entran al bundle de JavaScript y los nombres de archivo se mantienen estables. Se descarta importarlas desde `src/`, que cambiaría el hash del bundle y podría superar el límite de 2 kB gzip.

2. **Un componente presentacional compartido.** `frontend/src/components/LogoMarca.tsx` recibe `src`, `alt`, `alto`, `anchoMaximo` y `cargaInmediata`, declara los atributos intrínsecos `width`/`height` de cada PNG y aplica el tamaño de presentación con estilos del tema. Centraliza el estado de `onError` para sustituir la imagen por un `Typography` «SkillMatch» con estilos del tema. Se descarta repetir el manejador en cuatro archivos: duplicaría lógica y facilitaría divergencias en el respaldo.

   Dimensiones intrínsecas observadas, usadas solo como atributos para reservar proporción: `logo-completo.png` 2033×612, `logo-horizontal-blanco.png` 2152×612, `logo-icono-blanco.png` 539×612 y `favicon-512.png` 512×512. El tamaño visible se controla por CSS (alto de 40, 36 o 32 px; ancho máximo de 280 o 240 px).

3. **Barra con un solo elemento de marca.** Se mantiene el `Typography` como enlace `RouterLink` a `/`, con `aria-label="SkillMatch"` para conservar el nombre accesible que usan las pruebas, y se coloca la imagen dentro. Se elige `useMediaQuery(theme.breakpoints.down(600))` para alternar entre la versión horizontal (40 px) y la de icono (36 px), en lugar de renderizar dos imágenes y ocultar una por CSS: evita dos alternativas textuales y un doble manejador de fallo. El foco `focus-visible` sigue resuelto desde `primary.contrastText`.

4. **Pie sin repetición de la marca.** El pie muestra `logo-horizontal-blanco.png` a 32 px con `alt=""` y carga diferida. Se suprime el prefijo «SkillMatch · » del texto existente; las pruebas buscan el resto de la frase, que permanece. Se descarta una condición por ruta porque obligaría a acoplar el pie al router y dejaría textos distintos según la página.

5. **Acceso con el logo sobre el título.** `Login.tsx` y `Registro.tsx` insertan el componente antes de `EncabezadoPagina`, centrado, con margen inferior de 24 px y ancho máximo de 280/240 px. `PanelIdentidad.tsx` pierde únicamente el `Typography` con el nombre y conserva degradado, descripción y tres beneficios. El panel sigue oculto por debajo de 900 px. Los formularios no se tocan.

6. **Pestaña del navegador.** `frontend/index.html` sustituye el icono `data:` por `<link rel="icon" href="/img/logo/favicon.ico" sizes="any">`, agrega `<link rel="apple-touch-icon" href="/img/logo/favicon-512.png">` y declara `<meta name="theme-color" content="#1F4E79">`. El valor es literal porque el HTML estático no puede leer el tema MUI; coincide con el token ya declarado en `theme.ts`. Se descarta generar nuevos iconos.

7. **Pruebas ajustadas al cambio observable.** Se actualiza `PanelIdentidad.test.tsx`, que esperaba el texto retirado. `Layout.test.tsx` y `CargaDiferida.test.tsx` no cambian porque el nombre accesible del enlace se conserva. En jsdom las imágenes no se descargan, así que las nuevas comprobaciones verifican atributos (`src`, `alt`, `width`, `height`, `loading`) en lugar de simular la red.

## Riesgos / compensaciones

- **El servidor no entrega los PNG con su tipo correcto** → verificar la URL indicada antes de tocar `backend/spa.py`; si falla, avisar y detener el cambio de backend hasta nueva instrucción.
- **Crecimiento del bundle** → el componente compartido es pequeño y no importa imágenes; medir el tamaño gzip de `dist/assets/*.js` antes y después y exigir un aumento de como máximo 2 kB.
- **Cambio del texto del pie en todas las vistas** → es una consecuencia deliberada de eliminar la repetición del nombre en acceso; se comprueba con las pruebas que buscan el resto de la frase.
- **Foco o nombre accesible alterado al envolver la imagen** → mantener `aria-label` en el enlace y la misma ruta; ejecutar las pruebas de teclado existentes.
- **Salto de diseño** → los atributos de dimensión usan las proporciones reales y el CSS fija el alto; revisar que no aparezcan desplazamientos horizontales en 320 px y 1280 px.
- **Color literal en `index.html`** → está fuera de los componentes React; se documenta aquí como excepción controlada.

## Plan de aplicación

1. Compilar el cliente para que `dist/img/logo/` contenga los cinco archivos; no hay migración de datos ni cambios de esquema.
2. Aplicar los cambios de presentación y ajustar la prueba del panel.
3. Verificar pruebas de frontend y backend, build y respuesta HTTP de la imagen.
4. Reversión: revertir los archivos de presentación y recompilar; el backend queda intacto.
