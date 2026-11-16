# Diseño: ajuste de vistas, barra azul y carrusel con imágenes

## Contexto

El cliente React (Vite + MUI) ya cuenta con un tema centralizado (`frontend/src/theme.ts`), un layout compartido (`Layout.tsx`) y vistas autenticadas funcionales contra `/api/v1`. El cambio `rediseno-visual-skillmatch` introdujo la identidad actual (barra clara, carrusel con SVG diferido, secciones en tarjetas) pero dejó ajustes pendientes de espaciado, jerarquía y retorno de la barra/pie al azul de marca. Las imágenes del carrusel ya existen en `frontend/public/img/carrusel/slide-1..4.webp` y deben servirse como recursos estáticos. Restricciones: sin librerías nuevas, sin cambios en API/backend/lógica de negocio, sin colores literales en componentes (gobernados por tema), sin "justo/justos", bundle JS sin crecer > 5 kB gzip, tests 132/90 y build en verde.

Ver `proposal.md` para motivación y alcance.

## Objetivos / No objetivos

**Objetivos**
- Unificar barra/pie al esquema azul `#1F4E79` con estados accesibles (activo, hover, botón cerrar sesión) vía tema/tokens MUI.
- Normalizar espaciado de vistas (contenedor máx. 1200 px, 32 px bajo barra, 24 px entre tarjetas) y corregir disposiciones específicas por pantalla (Calificaciones, Acuerdos, Coincidencias, Certificación, Perfil).
- Reemplazar ilustraciones del carrusel por las 4 imágenes webp con proporción 3:2 fija, carga inmediata solo en la primera, `lazy` en el resto y respaldo SVG en `onError`, manteniendo comportamiento accesible.
- Garantizar formato de moneda `es-CO` con `Intl.NumberFormat` en todos los montos visibles de acuerdos (incluida la frase de compensación).
- Mantener pruebas y build en verde actualizando solo pruebas de presentación cuyo texto/estructura cambie.

**No objetivos**
- Cambiar contratos de `/api/v1`, backend Flask, autenticación, validaciones o reglas de negocio.
- Descargar o editar archivos de imagen; rediseñar flujos o copiar funcionalidades nuevas.
- Introducir librerías, cambiar el sistema de estilos (MUI) o modificar métricas/cifras del inicio salvo que sea necesario para textos permitidos.

## Decisiones

1. **Tema como fuente de color y estados:** definir/ajustar tokens en `theme.ts` (paleta, `MuiAppBar`, `MuiButton` variantes/overrides y estilos de enlace activo/hover/focus) para que barra, ítems y pie consuman `primary.main` (#1F4E79) y contrastes AA sin hex/rgb en componentes. `Layout.tsx` usará `sx` con claves de tema (`primary.main`, `primary.contrastText`, opacidades vía `alpha` de MUI si ya disponible en el stack; si no, derivar mediante utilidades del tema) para hover 12% y subrayado blanco 3 px. *Alternativa:* estilos inline por componente — descartada por la restricción de no colores a mano y por mantenibilidad.
2. **Espaciado estructural en layout/contenedor:** aplicar en `Layout.tsx` (contenedor principal) `maxWidth` equivalente a 1200 px, `mt`/padding-top de 32 px bajo la barra y `gap`/`spacing` de 24 px entre bloques; las páginas ajustarán sus `Stack`/grids locales para no duplicar ni anular el ritmo. *Alternativa:* solo por página — más propenso a inconsistencias.
3. **Carrusel con `<img>` y fallback SVG:** extender `Carrusel.tsx` para modelar cada slide con metadatos (título, descripción, cta, `src`, `alt`, componente SVG de respaldo). Renderizar un contenedor con `aspect-ratio: 3 / 2`, `width/height` 600×400, imagen con `objectFit: cover`, `objectPosition: center`, `borderRadius: 16px`; `loading="eager"` en índice 0 y `"lazy"` en los demás. Estado local por slide (o por índice) para conmutar a SVG en `onError`. Mantener estructura ARIA/roles/controles/pausa/reduced-motion existentes y actualizar copia/alt según especificación. *Alternativa:* CSS background-image — peor para `alt`, `loading` y fallback semántico.
4. **Disposiciones responsivas con Grid/Stack MUI:** usar breakpoints MUI (`md` ≈ 900 px donde se indica, y sm/md/lg para 3→2→1 en Coincidencias) para columnas; en Coincidencias forzar misma altura por fila con tarjetas `height: 100%` y contenedor flex column interno (insignias con `flexWrap`). Filtros en fila con `flexWrap`/stack en móvil y `mb` 16 px antes del contador.
5. **Moneda consistente:** reutilizar `formatearValor` (ya `Intl.NumberFormat("es-CO", currency COP, maximumFractionDigits 0)`) para todo monto numérico renderizado en Acuerdos, incluida la parte monetaria de la frase de compensación; si el texto de `resultado` viene compuesto desde backend, extraer/derivar valores numéricos disponibles en el modelo (`doyValor`, `reciboValor`, diferencia implícita) para construir o complementar la frase en cliente sin inventar cifras, o formatear montos embebidos de forma segura. No se modifica backend.
6. **Pruebas de presentación:** actualizar aserciones afectadas (textos del carrusel, roles/atributos de imagen, colores esperados en `Layout.test.tsx` acordes al nuevo tema azul, estructura/espaciado observable en tests de páginas si aplica, contador/moneda en Acuerdos/Matches). Las imágenes en `public/` no incrementan el bundle JS.

## Riesgos / Compensaciones

- **[Cambio de textos/estructura rompe tests] →** Actualizar pruebas de presentación junto con cada ajuste y reportar qué pruebas/textos cambiaron; ejecutar `npm test` completo.
- **[Formato de montos en frase de compensación proveniente del backend] →** Preferir componer la frase con valores numéricos del acuerdo ya formateados en cliente; si algún monto solo existe como texto, aplicar normalización/formateo cuidadoso sin alterar el significado ni inventar cifras.
- **[Contraste AA en estados de barra azul] →** Verificar combinaciones (blanco sobre #1F4E79, #1F4E79 sobre blanco en hover del botón, subrayado/fondo hover 12%) y ajustar opacidades/tokens dentro del tema si algún estado no cumple.
- **[Crecimiento de bundle JS > 5 kB gzip] →** Mantener imágenes fuera del bundle (`public/`), evitar helpers pesados y validar con build/auditoría de bundle.
- **[Fallback SVG y accesibilidad] →** SVG de respaldo marcado decorativo (`aria-hidden`) y la imagen real con `alt` significativo; el `alt` permanece asociado al contenido de la slide incluso si se usa respaldo visual.

## Preguntas abiertas

- Ninguna que bloquee la planificación: las asignaciones de imagen/alt, breakpoints, colores y restricciones están definidos en la solicitud. La forma exacta de garantizar moneda formateada dentro de la frase `resultado` se resolverá en implementación usando los campos numéricos disponibles del acuerdo, sin tocar backend.
