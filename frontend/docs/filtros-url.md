# Filtros de coincidencias en la URL

Los filtros de la pantalla de coincidencias viven en la barra de direcciones para que una vista se pueda compartir, recargar y restaurar con atrás/adelante. El backend y sus reglas de negocio no cambian: la URL solo describe la misma consulta que antes se guardaba en estado local.

## Parámetros

| Parámetro | Valores | Efecto |
| --- | --- | --- |
| `categoria` | Una de las categorías de la sesión, por ejemplo `Diseño` | Envía `categoria` a `GET /api/v1/matches` |
| `solo_mutuo` | `1` o `true` | Envía `solo_mutuo=1` a la API |
| `solo_certificadas` | `1` o `true` | Envía `solo_certificadas=1` a la API |
| `orden` | `valor` o `nombre` | Ordena en el cliente; `compatibilidad` es el valor por defecto |

Los valores por defecto se omiten. `/matches` sin parámetros equivale a `categoria` vacía, ambos filtros apagados y orden por compatibilidad.

Ejemplo: `/matches?categoria=Dise%C3%B1o&solo_mutuo=1&orden=valor`.

## Comportamiento

- **Escribir:** cada cambio del usuario empuja una entrada de historial (`push`), de modo que atrás y adelante restauran la selección y vuelven a consultar la API con los filtros de esa entrada.
- **Leer:** al montar, la URL es la fuente de verdad. La vista abre con la categoría, los filtros y el orden ya aplicados, sin un parpadeo de estado vacío.
- **Normalizar:** un `orden` no admitido vuelve a `compatibilidad` y una categoría que no existe en el catálogo se descarta. La barra se corrige con `replace`, así que la normalización no agrega historial ni deja un enlace roto para compartir.
- **Arranque en frío:** la categoría solo se valida cuando la sesión ya trajo el catálogo (`categories` de `GET /api/v1/session`). Mientras la lista está vacía, el valor se conserva: un enlace válido compartido nunca se pierde por una carrera con la carga de la sesión.
- **Enlaces escritos a mano:** se aceptan también `mutuo` y `certificadas` como alias de los nombres de la API; al leerse se reescriben a `solo_mutuo` y `solo_certificadas`.
- **Orden:** no viaja a la API porque el endpoint no tiene ese parámetro; se aplica en el cliente sobre la respuesta, igual que antes.

## Implementación

`frontend/src/hooks/useFiltrosCoincidencias.ts` encapsula lectura, validación y escritura sobre `useSearchParams`. `Matches.tsx` consume el hook y sigue llamando a `obtenerCoincidencias` con la misma forma de objeto, así que la firma de la API no cambió.

Funciones internas:

| Función | Responsabilidad |
| --- | --- |
| `leer` | Convierte los parámetros en el estado tipado, tolerando alias y valores ausentes |
| `normalizar` | Descarta categorías fuera del catálogo y órdenes desconocidos |
| `escribir` | Copia los parámetros ajenos, elimina las claves de filtros y agrega solo las no predeterminadas |

## Verificación

| Comprobación | Prueba |
| --- | --- |
| Un enlace con categoría, filtros y orden abre la misma vista | `pages/Matches.test.tsx` → "restaura desde la URL la categoría, los filtros y el orden" |
| Cada cambio escribe la URL y atrás restaura el estado anterior | `pages/Matches.test.tsx` → "escribe los filtros en la URL y restaura el estado al volver atrás" |
| Los valores por defecto no aparecen y "Limpiar filtros" vacía la URL | `pages/Matches.test.tsx` → "omite los valores por defecto en la URL" |
| Los alias `mutuo` y `certificadas` se aceptan y se reescriben | `pages/Matches.test.tsx` → "acepta los alias mutuo y certificadas y los reescribe al nombre canónico" |
| Un orden inválido se normaliza sin perder la categoría | `pages/Matches.test.tsx` → "normaliza un orden desconocido sin perder la categoría válida" |
| Una categoría desconocida se descarta y conserva el resto | `pages/Matches.test.tsx` → "descarta una categoría desconocida y conserva el resto de filtros" |

Las pruebas usan `MemoryRouter` con una ruta inicial y un componente auxiliar que imprime `useLocation().search`, de modo que se comprueba la URL real que vería el navegador.

## Limitaciones

- El hook no distingue entre una categoría inexistente y una que aún no cargó mientras `categories` esté vacío: en ese caso hace una primera consulta con el valor recibido. Cuando el catálogo llega, se descarta y la URL se corrige.
- El orden se aplica solo sobre las coincidencias ya cargadas; no hay paginación en el cliente ni en la API.
- El cliente usa `BrowserRouter`, así que un enlace compartido apunta a `/matches?...`. Recargar esa ruta directo funciona porque el backend entrega `index.html` para las rutas humanas; si el `dist` se publica en otro servidor estático, ese servidor debe replicar el mismo respaldo.
