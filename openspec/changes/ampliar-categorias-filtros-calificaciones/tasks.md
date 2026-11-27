# Tareas

## 1. Restaurar el catálogo tras cambios de sesión

- [x] 1.1 Modificar `frontend/src/auth/SesionContexto.tsx` para que `iniciarSesion` consulte `/session` después de `/auth/login` y guarde `categories` junto con el token CSRF; verificación: una prueba de `frontend/src/auth/SesionContexto.test.tsx` comprueba que las categorías están presentes tras entrar sin recargar.
- [x] 1.2 Modificar `cerrarSesion` en el mismo archivo para refrescar `/session` y repoblar `categories` en vez de fijarlas en vacío; verificación: la prueba de sesión comprueba que una sesión anónima sigue ofreciendo el catálogo completo y que el token CSRF se actualiza.
- [x] 1.3 Cubrir el ciclo cerrar → iniciar sesión en una sola carga y comprobar el `Select` de «Categoría» de `frontend/src/pages/Perfil.tsx`; verificación: `npm --prefix frontend test -- src/auth/SesionContexto.test.tsx src/pages/Perfil.test.tsx` pasa sin menú vacío.

## 2. Ampliar el catálogo y compartirlo

- [x] 2.1 Ampliar `CATEGORIAS` en `backend/config.py` a los 16 nombres acordados, conservando los 7 actuales y sin duplicados; verificación: `backend/api/auth.py` sigue devolviendo la lista en `/session` y `/categories`, y una prueba de `tests/test_api.py` valida el orden exacto.
- [x] 2.2 Actualizar las aserciones dependientes del catálogo en `tests/test_api.py`; verificación: `.venv\Scripts\python.exe -m unittest discover -s tests` pasa con el total exacto informado.
- [x] 2.3 Igualar la fixture `CATEGORIAS` de `frontend/src/test/datos.ts` con la constante del backend; verificación: las pruebas de `Perfil.test.tsx` y `Matches.test.tsx` comparan ambos selectores y confirman el mismo orden.
- [x] 2.4 Confirmar que `Perfil.tsx` y `Matches.tsx` no definen listas locales de categorías; verificación: una búsqueda de nombres de categoría en esos archivos no encuentra listas duplicadas y las pruebas anteriores leen `useSesion().categorias`.

## 3. Filtros y orden de coincidencias

- [x] 3.1 Añadir en `Matches.tsx` los controles «Buscar», «Compatibilidad mínima», «Calificación mínima», «Valor mínimo (COP)» y «Valor máximo (COP)» dentro de la misma tarjeta de filtros, con etiquetas accesibles y apilado en móvil; verificación: `Matches.test.tsx` localiza cada control por su nombre y comprueba el CSS de apilado con `declaracionesEnAncho`.
- [x] 3.2 Implementar el pipeline local en `useMemo` que aplica primero los filtros del backend y después texto sin tildes ni mayúsculas, umbrales inclusivos de 0/25/50/75 % y 3+/4+, y rango COP inclusivo formateado con `formatearValor`, sin reconsultar ni alterar `score`; verificación: `Matches.test.tsx` cubre combinaciones simultáneas, los límites de cada umbral y el puntaje intacto.
- [x] 3.3 Hacer que «Limpiar filtros» reinicie también los controles nuevos y conserve el orden elegido; verificación: `Matches.test.tsx` comprueba que la URL mantiene `orden` y que todos los valores vuelven al inicio.
- [x] 3.4 Ampliar `ORDENES` en `frontend/src/hooks/useFiltrosCoincidencias.ts` con `reputacion`, renombrar «Mejor compatibilidad» a «Mayor compatibilidad» y añadir «Mejor reputación», ubicando las coincidencias sin calificación al final; verificación: las pruebas de `Matches.test.tsx` validan las cuatro opciones y el orden descendente sin valores inventados.
- [x] 3.5 Actualizar contador y estado vacío para usar «N coincidencias encontradas», ícono decorativo, «No hay coincidencias con estos filtros» y «Limpiar filtros», conservando el mensaje anterior cuando no hay filtros; verificación: `Matches.test.tsx` ajusta los textos antiguos y comprueba ambos estados.
- [x] 3.6 Ejecutar las pruebas enfocadas de Coincidencias; verificación: `npm --prefix frontend test -- src/pages/Matches.test.tsx` pasa.

## 4. Distribución de Calificaciones

- [x] 4.1 Sustituir en `frontend/src/pages/Calificaciones.tsx` el fragmento y las rejillas anidadas por un único contenedor MUI con `gap: 3`, una columna en móvil y dos desde `md` (900 px), con «Calificaciones que recibiste» y «Calificaciones que hiciste» formando esa pareja de columnas; verificación: `Calificar.test.tsx` comprueba un solo contenedor y las declaraciones de `grid-template-columns` con `declaracionesBase` y `declaracionesEnAncho`.
- [x] 4.2 Ajustar cada tarjeta a un `Stack` interno con `spacing={2}` (16 px) y retirar `gutterBottom` y márgenes sueltos que alteren la separación; verificación: la prueba de estilos confirma 16 px entre título y contenido y ausencia de márgenes adicionales.
- [x] 4.3 Ampliar `frontend/src/pages/Calificar.test.tsx` para verificar las cuatro regiones dentro del contenedor único; verificación: `npm --prefix frontend test -- src/pages/Calificar.test.tsx` pasa.

## 5. Verificación final e informe

- [x] 5.1 Ejecutar `npm --prefix frontend test` y anotar el total exacto de la línea `Tests`; verificación: todas las pruebas pasan y el total queda registrado para el informe.
- [x] 5.2 Ejecutar `.venv\Scripts\python.exe -m unittest discover -s tests` y anotar el total exacto de `Ran N tests`; verificación: todas las pruebas pasan y el total queda registrado para el informe.
- [x] 5.3 Actualizar `METRICAS` en `frontend/src/pages/Inicio.tsx` y la aserción de `frontend/src/pages/Inicio.test.tsx` con los totales de 5.1 y 5.2; verificación: `npm --prefix frontend test -- src/pages/Inicio.test.tsx` pasa y la comprobación de lenguaje sigue activa.
- [x] 5.4 Ejecutar `npm --prefix frontend run build` y sumar los bytes gzip de `frontend/dist/assets/*.js`; verificación: la compilación termina sin errores y el total no supera 219383 bytes, con el valor final informado.
- [x] 5.5 Revisar el diff para confirmar que solo cambia la constante del backend y sus pruebas, que no hay dependencias nuevas ni colores literales, y que no se tocan rutas `/api/v1`, autenticación, validaciones ajenas ni base de datos; verificación: `git diff --stat` y la revisión de `frontend/package.json` muestran ese alcance.
