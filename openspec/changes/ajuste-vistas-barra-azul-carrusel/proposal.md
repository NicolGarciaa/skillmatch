# Propuesta: Ajuste visual de vistas, barra azul y carrusel con imágenes

## Por qué

Tras el rediseño visual reciente, las pantallas autenticadas y la página de inicio presentan inconsistencias de espaciado, orden y jerarquía (tarjetas pegadas, divisores duplicados, filtros/contador desalineados, textos introductorios repetidos y columnas poco aprovechadas en escritorio). Además, la barra de navegación y el pie deben volver a la identidad azul de la marca y el carrusel "Novedades" debe comunicar con fotografías reales en lugar de ilustraciones SVG, sin perder accesibilidad ni rendimiento.

## Qué cambia

- **Barra de navegación y pie (tema MUI, sin colores literales):** barra azul `#1F4E79` con texto/marca blanca en negrita; ítem activo con subrayado blanco de 3 px; hover con fondo blanco al 12 %; botón "Cerrar sesión" con borde/texto blancos y relleno blanco con texto `#1F4E79` al pasar el mouse; pie azul `#1F4E79`; contraste mínimo AA en todos los estados.
- **Espaciado global de vistas:** contenedor de contenido con máximo 1200 px, margen superior de 32 px bajo la barra y separación de 24 px entre tarjetas/secciones.
- **Calificaciones:** margen superior claro del título; tarjetas sin tocarse; eliminación de la línea divisoria duplicada en "Intercambios por calificar"; "Calificaciones que recibiste" y "Calificaciones que hiciste" en 2 columnas desde 900 px y 1 columna en móvil.
- **Mis acuerdos:** propuestas en cuadrícula de 2 columnas desde 900 px (1 en móvil); formato de moneda `es-CO` con `Intl.NumberFormat` en todos los montos, incluida la frase de compensación (ej. "$ 15.000"); estado vacío con ícono y texto breve.
- **Coincidencias:** filtros en una sola fila (apilados en móvil) con 16 px de margen inferior antes del contador "N coincidencias encontradas"; tarjetas en cuadrícula 3 → 2 → 1 columnas con la misma altura por fila (disposición en columna flexible, insignias ajustadas al ancho); barra de compatibilidad y desglose alineados.
- **Certificación:** una sola frase de introducción (sin repetir); cada habilidad/solicitud en tarjeta con insignia de estado y contador de caracteres visible donde aplica.
- **Mi perfil:** se conserva la estructura; "Reputación" y "Datos de la cuenta" en 2 columnas desde 900 px.
- **Carrusel "Novedades" (Inicio):** cada diapositiva usa una imagen de `frontend/public/img/carrusel/` (`/img/carrusel/slide-1..4.webp`) con asignación, texto alternativo y orden definidos; imagen a la derecha (45 %) con bordes redondeados de 16 px (encima del texto en móvil), contenedor con proporción fija 3:2, `object-fit: cover`, `object-position: center`, atributos `width`/`height` fijos (600×400); primera imagen con carga inmediata y las demás con `loading="lazy"`; si la imagen falta o falla (`onError`) se muestra la ilustración SVG actual como respaldo. Se mantienen flechas, indicadores, pausa al pasar el mouse o enfocar, navegación por teclado y respeto a `prefers-reduced-motion`.
- **Actualización de pruebas de presentación:** ajuste de pruebas cuyo texto o estructura esperada cambie por este rediseño, documentando los cambios realizados.

## Capacidades

### Nuevas capacidades
- Ninguna capacidad de negocio nueva; el cambio es de presentación y contenido visual del cliente existente.

### Capacidades modificadas
- `identidad-visual`: barra de navegación y pie vuelven al esquema azul de marca con estados de interacción accesibles definidos en el tema.
- `carrusel-inicio`: el carrusel "Novedades" incorpora fotografías locales con proporción estable, carga progresiva y respaldo SVG, manteniendo su comportamiento accesible.
- `espacio-de-trabajo`: espaciado, disposición en columnas y jerarquía visual de Calificaciones, Mis acuerdos, Coincidencias, Certificación y Mi perfil se ajustan a reglas consistentes y responsivas.

## Impacto

- **Frontend (presentación):** `frontend/src/theme.ts`, `frontend/src/components/Layout.tsx`, `frontend/src/components/Carrusel.tsx`, `frontend/src/components/carruselMedidas.ts` (si aplica), `frontend/src/pages/Inicio.tsx`, `frontend/src/pages/Calificaciones.tsx`, `frontend/src/pages/Acuerdos.tsx`, `frontend/src/pages/Matches.tsx`, `frontend/src/pages/Certificacion.tsx`, `frontend/src/pages/Perfil.tsx`, `frontend/src/utils/formato.ts` (revisión de uso de moneda) y pruebas asociadas.
- **Recursos estáticos:** uso de imágenes ya presentes en `frontend/public/img/carrusel/slide-1..4.webp` (sin descarga ni modificación de archivos de imagen).
- **Sin impacto:** `/api/v1`, backend Flask, autenticación/validaciones y reglas de negocio.
- **Restricciones:** mantener MUI, sin librerías nuevas, sin las palabras "justo"/"justos", sin cifras inventadas, bundle JS sin crecer más de 5 kB gzip, tests en verde (132 frontend, 90 backend) y build sin errores.
