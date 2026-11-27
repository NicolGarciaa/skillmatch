import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Snackbar,
  Stack,
  Toolbar,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Suspense, useEffect, useRef, useState } from "react";
import { Link as RouterLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { useSesion } from "../auth/SesionContexto";
import { useFocoRuta } from "../hooks/useFocoRuta";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { ANCHO_CONTENIDO } from "../theme";
import { tituloDeRuta } from "../titulosRuta";
import { Cargando } from "./Cargando";
import { LimiteErrores } from "./ErrorBoundary";
import { LogoMarca } from "./LogoMarca";
import { RegionAnuncio } from "./RegionAnuncio";

const NAVEGACION = [
  { ruta: "/perfil", etiqueta: "Mi perfil" },
  { ruta: "/matches", etiqueta: "Coincidencias" },
  { ruta: "/acuerdos", etiqueta: "Mis acuerdos" },
  { ruta: "/certificacion", etiqueta: "Certificación" },
  { ruta: "/calificaciones", etiqueta: "Calificaciones" },
];

export function Layout() {
  const theme = useTheme();
  const esMovil = useMediaQuery(theme.breakpoints.down("md"));
  const esPantallaChica = useMediaQuery(theme.breakpoints.down(600));
  const { usuario, cerrarSesion } = useSesion();
  const navegacion = useNavigate();
  const ubicacion = useLocation();
  const [aviso, setAviso] = useState<string | null>(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const principalRef = useRef<HTMLElement>(null);
  const tituloPagina = tituloDeRuta(ubicacion.pathname);

  useTituloPagina(tituloPagina);
  useFocoRuta(ubicacion.pathname, principalRef);

  useEffect(() => {
    function onUnauthorized() {
      setAviso("Tu sesión terminó. Inicia sesión de nuevo para continuar.");
      navegacion("/login", { replace: true });
    }
    window.addEventListener("skillmatch:unauthorized", onUnauthorized);
    return () => window.removeEventListener("skillmatch:unauthorized", onUnauthorized);
  }, [navegacion]);

  async function onCerrarSesion() {
    await cerrarSesion();
    setAviso(null);
    setMenuAbierto(false);
    navegacion("/");
  }

  const estiloEnlace = (ruta: string) => {
    const activo = ubicacion.pathname === ruta;
    return {
      color: "primary.contrastText",
      fontWeight: activo ? 700 : 500,
      borderBottom: "3px solid",
      borderBottomColor: activo ? "primary.contrastText" : "transparent",
      borderRadius: 1,
      px: 1,
      py: 0.5,
      minHeight: 40,
      "&:hover": {
        backgroundColor: alpha(theme.palette.common.white, 0.12),
        borderBottomColor: activo ? "primary.contrastText" : "transparent",
      },
      "&:focus-visible": {
        outline: `2px solid ${theme.palette.common.white}`,
        outlineOffset: "2px",
      },
    } as const;
  };

  const botonCerrarSesionSx = {
    color: "primary.contrastText",
    borderColor: "primary.contrastText",
    "&:hover": {
      backgroundColor: "primary.contrastText",
      color: "primary.main",
      borderColor: "primary.contrastText",
    },
    "&:focus-visible": {
      outline: `2px solid ${theme.palette.common.white}`,
      outlineOffset: "2px",
    },
  } as const;

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Button
        href="#contenido"
        sx={{
          position: "absolute",
          left: "-999px",
          top: "8px",
          zIndex: (t) => t.zIndex.tooltip,
          "&:focus": { left: "8px", backgroundColor: "background.paper" },
        }}
      >
        Saltar al contenido
      </Button>

      <AppBar position="static">
        <Toolbar
          sx={{
            gap: 1,
            minHeight: 64,
            maxWidth: ANCHO_CONTENIDO,
            width: "100%",
            mx: "auto",
            px: { xs: 2, sm: 3 },
          }}
        >
          <Typography
            component={RouterLink}
            to="/"
            aria-label="SkillMatch"
            variant="h3"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              flexGrow: esMovil ? 1 : 0,
              mr: 2,
              fontWeight: 700,
              textDecoration: "none",
              color: "primary.contrastText",
              borderRadius: 1,
              px: 0.5,
              "&:hover": { backgroundColor: alpha(theme.palette.common.white, 0.12) },
              "&:focus-visible": {
                outline: `2px solid ${theme.palette.common.white}`,
                outlineOffset: "2px",
              },
            }}
          >
            <LogoMarca
              src={
                esPantallaChica
                  ? "/img/logo/logo-icono-blanco.png"
                  : "/img/logo/logo-horizontal-blanco.png"
              }
              alt="SkillMatch"
              alto={esPantallaChica ? 36 : 40}
              cargaInmediata
            />
          </Typography>

          {usuario ? (
            esMovil ? (
              <IconButton
                aria-label="Abrir menú de navegación"
                aria-expanded={menuAbierto}
                aria-controls="menu-navegacion"
                edge="end"
                onClick={() => setMenuAbierto(true)}
                sx={{
                  color: "primary.contrastText",
                  "&:hover": { backgroundColor: alpha(theme.palette.common.white, 0.12) },
                }}
              >
                <MenuIcon aria-hidden="true" />
              </IconButton>
            ) : (
              <>
                <Stack
                  component="nav"
                  aria-label="Navegación principal"
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{ flexGrow: 1, flexWrap: "wrap" }}
                >
                  {NAVEGACION.map((item) => {
                    const activo = ubicacion.pathname === item.ruta;
                    return (
                      <Button
                        key={item.ruta}
                        component={RouterLink}
                        to={item.ruta}
                        aria-current={activo ? "page" : undefined}
                        sx={estiloEnlace(item.ruta)}
                      >
                        {item.etiqueta}
                      </Button>
                    );
                  })}
                </Stack>
                <Button
                  onClick={onCerrarSesion}
                  variant="outlined"
                  size="small"
                  sx={botonCerrarSesionSx}
                >
                  Cerrar sesión
                </Button>
              </>
            )
          ) : (
            <Stack direction="row" spacing={1} sx={{ ml: "auto" }}>
              <Button
                component={RouterLink}
                to="/login"
                variant="outlined"
                size="small"
                sx={botonCerrarSesionSx}
              >
                Iniciar sesión
              </Button>
              <Button
                component={RouterLink}
                to="/registro"
                variant="contained"
                size="small"
                sx={{
                  backgroundColor: "primary.contrastText",
                  color: "primary.main",
                  "&:hover": { backgroundColor: alpha(theme.palette.common.white, 0.9) },
                }}
              >
                Crear cuenta
              </Button>
            </Stack>
          )}
        </Toolbar>
      </AppBar>

      {usuario && esMovil ? (
        <Drawer
          id="menu-navegacion"
          anchor="right"
          open={menuAbierto}
          onClose={() => setMenuAbierto(false)}
          keepMounted
          slotProps={{ paper: { "aria-label": "Menú", role: "dialog" } }}
        >
          <Box sx={{ width: 280, p: 1 }} role="presentation">
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ px: 1, py: 0.5 }}
            >
              <Typography variant="h3">Menú</Typography>
              <IconButton
                aria-label="Cerrar menú"
                onClick={() => setMenuAbierto(false)}
              >
                <CloseIcon aria-hidden="true" />
              </IconButton>
            </Stack>
            <Divider sx={{ mb: 1 }} />
            <List component="nav" aria-label="Navegación principal móvil">
              {NAVEGACION.map((item) => (
                <ListItemButton
                  key={item.ruta}
                  component={RouterLink}
                  to={item.ruta}
                  selected={ubicacion.pathname === item.ruta}
                  aria-current={
                    ubicacion.pathname === item.ruta ? "page" : undefined
                  }
                  onClick={() => setMenuAbierto(false)}
                >
                  <ListItemText primary={item.etiqueta} />
                </ListItemButton>
              ))}
            </List>
            <Button
              onClick={onCerrarSesion}
              variant="outlined"
              color="primary"
              fullWidth
              sx={{ mt: 1 }}
            >
              Cerrar sesión
            </Button>
          </Box>
        </Drawer>
      ) : null}

      <Snackbar
        open={aviso !== null}
        autoHideDuration={8000}
        onClose={() => setAviso(null)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity="warning"
          variant="filled"
          onClose={() => setAviso(null)}
          sx={{ width: "100%" }}
        >
          {aviso}
        </Alert>
      </Snackbar>

      <RegionAnuncio mensaje={`Página actual: ${tituloPagina}`} />

      <Box
        component="main"
        id="contenido"
        ref={principalRef}
        tabIndex={-1}
        sx={{
          py: 4,
          pt: 4,
          mt: 0,
          flex: 1,
          scrollMarginTop: "1rem",
        }}
      >
        <Container
          sx={{
            maxWidth: `${ANCHO_CONTENIDO}px`,
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <LimiteErrores>
            <Suspense fallback={<Cargando mensaje="Cargando la página…" />}>
              <Outlet />
            </Suspense>
          </LimiteErrores>
        </Container>
      </Box>

      <Box
        component="footer"
        sx={{ py: 3, bgcolor: "primary.main", color: "primary.contrastText" }}
      >
        <Container sx={{ maxWidth: `${ANCHO_CONTENIDO}px` }}>
          <Stack spacing={1} alignItems="center">
            <LogoMarca
              src="/img/logo/logo-horizontal-blanco.png"
              alt=""
              alto={32}
            />
            <Typography variant="body2" align="center">
              Proyecto Integrador de Área · intercambio de habilidades entre personas.
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}