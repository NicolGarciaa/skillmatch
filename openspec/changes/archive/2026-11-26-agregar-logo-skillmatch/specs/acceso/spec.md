# Delta de especificación: acceso

## ADDED Requirements

### Requirement: Logotipo sobre el formulario de acceso

Las pantallas de inicio de sesión y de registro SHALL mostrar `logo-completo.png` centrado sobre el título del formulario, con un ancho máximo de 280 px y de 240 px en pantallas móviles, 24 px de margen inferior, texto alternativo «SkillMatch» y carga diferida.

#### Scenario: Ubicación del logotipo

- **WHEN** se abre el inicio de sesión o el registro
- **THEN** el logotipo completo aparece centrado antes del título del formulario, con 24 px de separación respecto de este

#### Scenario: Tamaño adaptable

- **WHEN** el viewport tiene 600 px o más
- **THEN** el logotipo mide como máximo 280 px de ancho
- **WHEN** el viewport es más estrecho
- **THEN** el logotipo mide como máximo 240 px de ancho

#### Scenario: Sin repetición visible de la marca

- **WHEN** se recorre una pantalla de acceso de arriba abajo
- **THEN** el nombre «SkillMatch» aparece una sola vez, en el logotipo, y no se repite en el panel lateral, en el pie ni en el encabezado del formulario

#### Scenario: Conservación del formulario

- **WHEN** se envía el formulario con o sin el logotipo visible
- **THEN** las validaciones, los mensajes y el destino posterior permanecen iguales

## MODIFIED Requirements

### Requirement: Panel de identidad del acceso

El panel de identidad de las pantallas de acceso SHALL mostrar el degradado, una descripción corta y tres beneficios cortos, SHALL ser estático y SHALL NO mostrar el nombre SkillMatch como texto.

#### Scenario: Contenido del panel

- **WHEN** el panel es visible
- **THEN** muestra el degradado de la identidad, la descripción corta y tres beneficios cortos, sin el nombre SkillMatch como texto

#### Scenario: Sin reproducción automática

- **WHEN** el panel está visible y nadie interactúa con él
- **THEN** sus beneficios no rotan, no se reproducen ni cambian solos

#### Scenario: Sin animación con movimiento reducido

- **WHEN** el sistema operativo pide movimiento reducido
- **THEN** el panel no presenta animaciones
