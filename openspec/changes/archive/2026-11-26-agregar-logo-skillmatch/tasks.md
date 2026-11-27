# Tareas

## 1. Componente compartido de marca

- [x] 1.1 Crear `frontend/src/components/LogoMarca.tsx` con `src`, `alt`, `alto`, `anchoMaximo` y `cargaInmediata`; declarar `width`/`height` con las dimensiones intrínsecas de cada PNG, aplicar el tamaño visible desde el tema y sustituir la imagen por el texto «SkillMatch» con estilos del tema al fallar `onError`. Verificar que el archivo compila ejecutando `npm run build` sin errores.
- [x] 1.2 Agregar `frontend/src/components/LogoMarca.test.tsx` con comprobaciones de `src`, `alt`, atributos de dimensión, `loading` y texto de respaldo. Verificar que el archivo de pruebas pasa con `npm test -- --run src/components/LogoMarca.test.tsx`.

## 2. Barra de navegación y pie de página

- [x] 2.1 Sustituir en `Layout.tsx` el `Typography` de texto del enlace a Inicio por `LogoMarca` dentro del `RouterLink` a `/`, con `aria-label="SkillMatch"`, `alt="SkillMatch"`, 40 px de alto y carga inmediata; por debajo de 600 px usar `logo-icono-blanco.png` a 36 px mediante `useMediaQuery`. Conservar el indicador de foco `focus-visible` del tema. Verificar que las pruebas de teclado y de enlace de Inicio siguen pasando con `npm test -- --run src/components/Layout.test.tsx src/components/CargaDiferida.test.tsx`.
- [x] 2.2 Agregar al pie de `Layout.tsx` el `logo-horizontal-blanco.png` a 32 px con `alt=""` y `loading="lazy"`, y quitar el prefijo «SkillMatch · » del texto existente. Verificar que `Layout.test.tsx` y `CargaDiferida.test.tsx` siguen localizando el pie por el texto restante.

## 3. Pantallas de acceso

- [x] 3.1 Insertar `LogoMarca` con `logo-completo.png`, centrado, `alt="SkillMatch"`, ancho máximo de 280 px (240 px por debajo de 600 px), margen inferior de 24 px y carga diferida antes de `EncabezadoPagina` en `Login.tsx`, sin tocar el formulario. Verificar con `npm test -- --run src/pages/Login.test.tsx` que las validaciones, mensajes y destinos siguen iguales.
- [x] 3.2 Repetir la inserción del logo en `Registro.tsx` con la misma configuración y sin modificar el formulario. Verificar con `npm test -- --run src/pages/Registro.test.tsx` que el envío y los errores conservan su comportamiento.
- [x] 3.3 Quitar de `PanelIdentidad.tsx` el `Typography` con el texto «SkillMatch», conservando degradado, descripción y tres beneficios, y actualizar `PanelIdentidad.test.tsx` para comprobar la ausencia del texto y la presencia de los tres beneficios. Verificar con `npm test -- --run src/components/PanelIdentidad.test.tsx` y avisar en el informe qué prueba se actualizó.

## 4. Pestaña del navegador

- [x] 4.1 Reemplazar en `frontend/index.html` el icono provisional por `<link rel="icon" href="/img/logo/favicon.ico" sizes="any">`, agregar `<link rel="apple-touch-icon" href="/img/logo/favicon-512.png">` y `<meta name="theme-color" content="#1F4E79">`. Verificar en el `index.html` generado que las tres declaraciones están presentes y que no queda el icono `data:`.

## 5. Verificación integral

- [x] 5.1 Ejecutar `npm test` en `frontend/`; verificar que las 135 pruebas existentes siguen en verde e informar el total final si las nuevas comprobaciones lo incrementan.
- [x] 5.2 Ejecutar la suite del backend (90 pruebas) y verificar que termina sin fallos, sin tocar `/api/v1` ni Flask.
- [x] 5.3 Ejecutar `npm run build` y verificar que `frontend/dist/img/logo/` contiene los cinco archivos sin modificaciones y que no hay errores de compilación.
- [x] 5.4 Comparar el tamaño gzip de los archivos `frontend/dist/assets/*.js` antes y después del cambio; verificar que el aumento conjunto no supera 2 kB.
- [x] 5.5 Solicitar `http://127.0.0.1:5000/img/logo/logo-horizontal-blanco.png` y verificar respuesta 200 con `Content-Type: image/png`. Si falla, avisar y detenerse antes de modificar `backend/spa.py`.
- [x] 5.6 Revisar en 320 px y 1280 px que no hay desplazamiento horizontal, que el foco del enlace de Inicio es visible y que al forzar un fallo de imagen aparece el texto «SkillMatch» con el estilo del tema. Verificar que el banner de Inicio y las demás vistas no muestran logos nuevos.
