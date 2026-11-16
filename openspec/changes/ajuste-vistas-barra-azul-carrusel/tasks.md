# Tareas

## 1. Tema e identidad de barra y pie

- [x] 1.1 Actualizar `frontend/src/theme.ts` para definir los tokens/overrides MUI de barra y pie en azul `#1F4E79` (texto/marca blanca, ítem activo con subrayado blanco 3 px, hover con fondo blanco 12 %, botón "Cerrar sesión" con borde/texto blancos y hover relleno blanco con texto `#1F4E79`) asegurando contraste AA, y verificar con pruebas de `Layout` actualizadas que reflejen los estilos esperados.
- [x] 1.2 Ajustar `frontend/src/components/Layout.tsx` para consumir el tema en barra, navegación (desktop/móvil) y pie sin colores literales, manteniendo accesibilidad y comportamiento actual; verificar con `frontend/src/components/Layout.test.tsx` (y pruebas relacionadas si aplica) que la navegación, estados activos y pie se renderizan correctamente.
- [x] 1.3 Identificar y documentar los colores fijos presentes en `frontend/src/` y registrar la acción tomada con cada uno (migrado a tema o justificado si es de prueba/aseveración), dejando constancia en la entrega de implementación.

## 2. Espaciado y disposición de vistas autenticadas

- [x] 2.1 Aplicar contenedor de máximo 1200 px, margen superior de 32 px bajo la barra y separación de 24 px entre tarjetas en el layout/vistas afectadas, verificando coherencia visual en Calificaciones, Acuerdos, Coincidencias, Certificación y Perfil.
- [x] 2.2 Ajustar `frontend/src/pages/Calificaciones.tsx`: margen superior del título, separación entre tarjetas, eliminar línea divisoria duplicada en "Intercambios por calificar" y disponer "Calificaciones que recibiste"/"Calificaciones que hiciste" en 2 columnas desde 900 px (1 en móvil); verificar renderizado y, si existen, actualizar/añadir pruebas de presentación afectadas.
- [x] 2.3 Ajustar `frontend/src/pages/Acuerdos.tsx`: cuadrícula 2→1 columnas desde 900 px, estado vacío con ícono y texto breve, y formateo `es-CO` con `Intl.NumberFormat` en todos los montos incluida la frase de compensación (usando `frontend/src/utils/formato.ts` y campos numéricos disponibles sin inventar cifras); actualizar `frontend/src/pages/Acuerdos.test.tsx` y verificar que las aserciones de montos/estado vacío sean correctas.
- [x] 2.4 Ajustar `frontend/src/pages/Matches.tsx`: filtros en una sola fila (apilados en móvil) con 16 px antes del contador "N coincidencias encontradas", tarjetas en cuadrícula 3→2→1 con misma altura por fila (flex columna, insignias ajustadas) y barra/desglose alineados; actualizar `frontend/src/pages/Matches.test.tsx` si cambia texto o estructura y verificarla.
- [x] 2.5 Ajustar `frontend/src/pages/Certificacion.tsx`: una sola frase de introducción, tarjeta por habilidad/solicitud con insignia de estado y contador de caracteres visible donde aplique; actualizar `frontend/src/pages/Certificacion.test.tsx` y verificarla.
- [x] 2.6 Ajustar `frontend/src/pages/Perfil.tsx`: mantener estructura y mostrar "Reputación" y "Datos de la cuenta" en 2 columnas desde 900 px (1 en móvil); actualizar `frontend/src/pages/Perfil.test.tsx` si corresponde y verificarla.

## 3. Carrusel "Novedades" con imágenes

- [x] 3.1 Actualizar `frontend/src/components/Carrusel.tsx` para usar las imágenes `/img/carrusel/slide-1..4.webp` con los títulos/alt asignados, disposición imagen derecha 45 % (encima en móvil), contenedor 3:2 con `object-fit: cover`, `object-position: center`, `width`/`height` 600×400, bordes redondeados 16 px, primera imagen `eager` y resto `loading="lazy"`, y respaldo a la ilustración SVG actual en `onError`, conservando flechas, indicadores, pausa, teclado y `prefers-reduced-motion`.
- [x] 3.2 Ajustar `frontend/src/pages/Inicio.tsx` y estilos/medidas relacionados (`frontend/src/components/carruselMedidas.ts` si es necesario) para integrar el carrusel actualizado sin romper la carga diferida ni el layout del hero/secciones, y sin introducir las palabras "justo"/"justos".
- [x] 3.3 Actualizar `frontend/src/components/Carrusel.test.tsx` y `frontend/src/pages/Inicio.test.tsx` para reflejar el nuevo contenido (títulos/alt/orden), la presencia de imágenes con atributos de carga/dimensiones y el comportamiento de respaldo/accesibilidad esperado, y verificar que las pruebas pasan.

## 4. Verificación integral

- [x] 4.1 Ejecutar `cd frontend && npm test` y confirmar que las 132 pruebas del frontend pasan (o el total vigente actualizado solo por cambios de presentación justificados), corrigiendo regresiones de presentación.
- [x] 4.2 Ejecutar `.venv\Scripts\python.exe -m unittest discover -s tests` y confirmar que las 90 pruebas del backend siguen en verde sin cambios de backend.
- [x] 4.3 Ejecutar `cd frontend && npm run build` y confirmar que la compilación termina sin errores, que `dist/` queda actualizada y que el bundle de JavaScript no crece más de 5 kB gzip respecto al estado actual.

## Seguimiento del flujo

- Archivar el cambio cuando la implementación y revisión estén completas y confirmadas, ejecutando las verificaciones requeridas.
- Verificar el resultado archivado y el estado de sincronización de especificaciones según corresponda.
