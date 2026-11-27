# Propuesta

## Por qué

Los recursos gráficos de la marca ya están disponibles en `frontend/public/img/logo/`, pero la interfaz sigue representando a SkillMatch únicamente con texto y usa un favicon SVG provisional en `frontend/index.html`. Incorporar esos archivos en la barra, el pie, las pantallas de acceso y la pestaña del navegador cierra la identidad visual sin alterar flujos, validaciones ni contratos del servidor.

## Qué cambia

- **Barra de navegación:** sustituir el texto «SkillMatch» por un enlace a Inicio que envuelve `logo-horizontal-blanco.png` a 40 px de alto (ancho automático); por debajo de 600 px usar `logo-icono-blanco.png` a 36 px. El enlace conserva su nombre accesible y muestra foco visible; el `alt` de la imagen es «SkillMatch».
- **Pie de página:** mostrar `logo-horizontal-blanco.png` a 32 px de alto con `alt=""`, dentro del pie azul del tema. El texto del pie deja de incluir la palabra «SkillMatch» para que la marca no se repita en las pantallas de acceso.
- **Inicio de sesión y registro:** colocar `logo-completo.png` centrado sobre el título del formulario, con ancho máximo de 280 px (240 px en móvil) y 24 px de margen inferior. El panel lateral de identidad deja de mostrar el nombre como texto; conserva el degradado, la descripción y los tres beneficios. Los formularios, mensajes y destinos no se modifican.
- **Pestaña del navegador:** en `frontend/index.html`, reemplazar el favicon provisional por `favicon.ico` con `sizes="any"`, agregar `favicon-512.png` como `apple-touch-icon` y declarar `theme-color` con el azul de marca del tema.
- **Imágenes:** dimensiones fijas mediante `width` y `height` en cada `<img>`, carga inmediata solo en la barra y `loading="lazy"` en pie y acceso. Si una imagen falla, se muestra el texto «SkillMatch» con los estilos vigentes del tema.
- **Sin cambios:** banner principal de Inicio, resto de vistas, rutas `/api/v1`, backend Flask, autenticación, validaciones y archivos de imagen. No se agregan dependencias ni colores literales en componentes: los tonos se resuelven desde el tema MUI.
- No hay cambios rupturistas.

## Capacidades

### Capacidades nuevas

- *(ninguna)*

### Capacidades modificadas

- `identidad-visual`: pasa a gobernar el uso de los archivos de marca en barra, pie y pestaña, la carga accesible de imágenes y el respaldo ante fallos; deja sin efecto el requisito heredado de barra blanca con texto del nombre.
- `acceso`: incorpora el logo completo sobre el título del formulario y elimina la repetición del texto «SkillMatch» en el panel y en el resto de elementos visibles de estas pantallas.

## Impacto

- Archivos de presentación: `frontend/src/components/Layout.tsx`, `frontend/src/components/PanelIdentidad.tsx`, `frontend/src/pages/Login.tsx`, `frontend/src/pages/Registro.tsx`, un componente compartido nuevo `frontend/src/components/LogoMarca.tsx` y `frontend/index.html`.
- Pruebas: `frontend/src/components/PanelIdentidad.test.tsx` depende del texto retirado del panel y debe actualizarse. Se revisan además `Layout.test.tsx` y `CargaDiferida.test.tsx`, que localizan el enlace de Inicio por su nombre accesible «SkillMatch», que se conserva.
- Los cinco archivos de imagen ya existen y no se modifican; Vite los copia desde `public/` a `dist/`, por lo que no engrosan el bundle de JavaScript (límite: 2 kB gzip).
- `backend/spa.py` no requiere cambios: ya entrega archivos existentes de `dist/` mediante `send_from_directory`. Se verificará durante la aplicación que `http://127.0.0.1:5000/img/logo/logo-horizontal-blanco.png` responda 200 con `Content-Type: image/png`; si no fuera así, se avisará antes de tocar el backend.
- Verificación prevista: `npm test` (135 pruebas), pruebas del backend (90), `npm run build` sin errores y la comprobación HTTP indicada.
