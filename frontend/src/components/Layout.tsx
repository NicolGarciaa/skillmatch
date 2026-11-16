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
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Suspense, useEffect, useRef, useState } from "react";
import { Link as RouterLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { useSesion } from "../auth/SesionContexto";
import { useFocoRuta } from "../hooks/useFocoRuta";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { tituloDeRuta } from "../titulosRuta";
import { Cargando } from "./Cargando";
import { LimiteErrores } from "./ErrorBoundary";
import { RegionAnuncio } from "./RegionAnuncio";

const NAVEGACION = [
  { ruta: "/perfil", etiqueta: "Mi perfil" },
  { ruta: "/matches", etiqueta: "Coincidencias" },
  { ruta: "/acuerdos", etiqueta: "Mis acuerdos" },
  { ruta: "/certificacion", etiqueta: "Certificación" },
  { ruta: "/calificaciones", etiqueta: "Calificaciones" },
];

const NAVEGACION_ANONIMA = [
  { ruta: "/registro", etiqueta: "Registro" },
  { ruta: "/login", etiqueta: "Iniciar sesión" },
];

export function Layout() {
  const {
    usuario,
    cerrarSesion,
    mensajeSesion,
    limpiarMensajeSesion,
  } = useSesion();
  const tema = useTheme();
  const esMovil = useMediaQuery(tema.breakpoints.down("lg"));
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [errorSalida, setErrorSalida] = useState<string | null>(null);
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const refContenido = useRef<HTMLElement | null>(null);
  const tituloPagina = tituloDeRuta(ubicacion.pathname);

  useTituloPagina(tituloPagina);
  useFocoRuta(ubicacion.pathname, refContenido);

  useEffect(() => {
    setMenuAbierto(false);
  }, [ubicacion.pathname]);

  const enlaces = usuario ? NAVEGACION : NAVEGACION_ANONIMA;

  const salir = async () => {
    try {
      await cerrarSesion();
      navegar("/");
    } catch {
      setErrorSalida("No se pudo cerrar la sesión. Inténtalo de nuevo.");
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Box
        component="a"
        href="#contenido"
        sx={(t) => ({
          position: "absolute",
          left: -9999,
          top: 8,
          zIndex: t.zIndex.tooltip + 1,
          bgcolor: "background.paper",
          color: "primary.main",
          px: 2,
          py: 1,
          border: 1,
          borderColor: "primary.main",
          borderRadius: 1,
          boxShadow: 2,
          display: "inline-flex",
          alignItems: "center",
          minHeight: 44,
          "&:focus": { left: 16 },
        })}
      >
        Saltar al contenido
      </Box>

      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "background.paper",
          color: "text.primary",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2 }}>
            <Typography
              component={RouterLink}
              to="/"
              variant="h6"
              sx={{
                color: "primary.main",
                textDecoration: "none",
                fontWeight: 800,
                letterSpacing: 0.5,
                display: "inline-flex",
                alignItems: "center",
                minHeight: 44,
                flexGrow: { xs: 1, lg: 0 },
              }}
            >
              SkillMatch
            </Typography>

            {esMovil ? (
              <IconButton
                aria-label="Abrir menú de navegación"
                onClick={() => setMenuAbierto(true)}
                sx={{ minWidth: 44, minHeight: 44 }}
              >
                <MenuIcon />
              </IconButton>
            ) : (
              <Stack
                component="nav"
                aria-label="Navegación principal"
                direction="row"
                spacing={0.5}
                sx={{ flexGrow: 1, flexWrap: "wrap" }}
              >
                {enlaces.map((enlace) => {
                  const activo = ubicacion.pathname === enlace.ruta;
                  return (
                    <Button
                      key={enlace.ruta}
                      component={RouterLink}
                      to={enlace.ruta}
                      aria-current={activo ? "page" : undefined}
                      sx={{
                        color: activo ? "primary.main" : "text.primary",
                        fontWeight: activo ? 700 : 600,
                        borderBottom: "3px solid",
                        borderColor: activo ? "primary.main" : "transparent",
                        borderRadius: 1,
                      }}
                    >
                      {enlace.etiqueta}
                    </Button>
                  );
                })}
              </Stack>
            )}

            {usuario && !esMovil ? (
              <Button
                variant="outlined"
                onClick={salir}
                sx={{ borderColor: "primary.main", color: "primary.main" }}
              >
                Cerrar sesión ({usuario.nombre})
              </Button>
            ) : null}
          </Toolbar>
        </Container>
      </AppBar>

      {mensajeSesion ? (
        <Container maxWidth="lg">
          <Alert
            severity="warning"
            onClose={limpiarMensajeSesion}
            sx={{ mt: 2 }}
            role="status"
          >
            {mensajeSesion}
          </Alert>
        </Container>
      ) : null}

      <Drawer
        anchor="right"
        open={menuAbierto}
        onClose={() => setMenuAbierto(false)}
        slotProps={{ paper: { "aria-labelledby": "menu-movil-titulo" } }}
      >
        <Box sx={{ width: 300 }} role="presentation">
          <Toolbar sx={{ justifyContent: "space-between" }}>
            <Typography
              id="menu-movil-titulo"
              variant="h6"
              component="h2"
            >
              Menú
            </Typography>
            <IconButton
              aria-label="Cerrar menú"
              onClick={() => setMenuAbierto(false)}
              sx={{ minWidth: 44, minHeight: 44 }}
            >
              <CloseIcon />
            </IconButton>
          </Toolbar>
          <Divider />
          <List component="nav" aria-label="Navegación principal móvil">
            {enlaces.map((enlace) => (
              <ListItemButton
                key={enlace.ruta}
                component={RouterLink}
                to={enlace.ruta}
                selected={ubicacion.pathname === enlace.ruta}
                aria-current={
                  ubicacion.pathname === enlace.ruta ? "page" : undefined
                }
                onClick={() => setMenuAbierto(false)}
              >
                <ListItemText primary={enlace.etiqueta} />
              </ListItemButton>
            ))}
            {usuario ? (
              <>
                <Divider />
                <ListItemButton onClick={salir}>
                  <ListItemText primary={`Cerrar sesión (${usuario.nombre})`} />
                </ListItemButton>
              </>
            ) : null}
          </List>
        </Box>
      </Drawer>

      <Box
        component="main"
        id="contenido"
        ref={refContenido}
        tabIndex={-1}
        sx={{ flexGrow: 1, py: { xs: 3, md: 5 } }}
      >
        <Container maxWidth="lg">
          <RegionAnuncio mensaje={`Página actual: ${tituloPagina}`} />
          <LimiteErrores>
            <Suspense fallback={<Cargando mensaje="Cargando la página…" />}>
              <Outlet />
            </Suspense>
          </LimiteErrores>
        </Container>
      </Box>

      <Box component="footer" sx={{ bgcolor: "primary.main", color: "primary.contrastText", py: 2 }}>
        <Container maxWidth="lg">
          <Typography variant="body2">
            SkillMatch · Proyecto Integrador de Área · UNINPAHU
          </Typography>
        </Container>
      </Box>

      <Snackbar
        open={Boolean(errorSalida)}
        autoHideDuration={6000}
        onClose={() => setErrorSalida(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" onClose={() => setErrorSalida(null)}>
          {errorSalida}
        </Alert>
      </Snackbar>
    </Box>
  );
}
