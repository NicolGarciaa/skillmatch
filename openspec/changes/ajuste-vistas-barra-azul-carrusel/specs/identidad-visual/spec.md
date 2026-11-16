# Delta de especificación: identidad visual (ajuste)

## Propósito

Ajustar la barra de navegación y el pie de página para que expresen de forma consistente la identidad azul de SkillMatch, con estados de interacción accesibles definidos en el tema MUI y sin colores literales en los componentes.

## Requisitos ADICIONADOS

### Requisito: Barra de navegación en azul de marca

La barra de navegación SHALL usar el color primario de marca `#1F4E79` como fondo con texto e íconos en blanco, definidos mediante el tema MUI.

#### Escenario: Presentación base de la barra

- **WHEN** una persona visualiza cualquier página con la barra de navegación
- **THEN** la barra muestra fondo azul `#1F4E79`, el nombre "SkillMatch" en blanco y negrita, y los elementos de navegación con texto blanco

#### Escenario: Ítem activo visible

- **WHEN** la ruta actual corresponde a un ítem de navegación
- **THEN** ese ítem se distingue con un subrayado blanco de 3 px sin depender solo del color

#### Escenario: Interacción al pasar el cursor o enfocar

- **WHEN** una persona pasa el cursor o enfoca un ítem de navegación
- **THEN** el ítem muestra un fondo blanco con opacidad del 12 % manteniendo contraste mínimo AA

#### Escenario: Botón de cierre de sesión

- **WHEN** se muestra el botón "Cerrar sesión" en la barra
- **THEN** presenta borde y texto blancos, y al pasar el cursor o enfocarlo muestra relleno blanco con texto `#1F4E79` con contraste mínimo AA

### Requisito: Pie de página en azul de marca

El pie de página SHALL usar fondo azul `#1F4E79` con texto legible, definido en el tema.

#### Escenario: Presentación del pie

- **WHEN** una persona llega al pie de página
- **THEN** el pie se muestra con fondo azul `#1F4E79` y contenido con contraste mínimo AA

### Requisito: Colores gobernados por el tema

Los colores de la barra y el pie SHALL provenir de tokens/estilos del tema MUI, sin valores hexadecimales, RGB o HSL escritos directamente en los componentes de presentación.

#### Escenario: Ausencia de colores literales en componentes ajustados

- **WHEN** se revisa la implementación de barra y pie tras el ajuste
- **THEN** los colores aplicados se resuelven desde el tema y no mediante literales en los componentes modificados
