import {
  Box,
  Button,
  Card,
  CardContent,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useState, type FormEvent } from "react";
import {
  Link as RouterLink,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { useSesion } from "../auth/SesionContexto";
import { Aviso } from "../components/Aviso";
import { Cargando } from "../components/Cargando";
import { EncabezadoPagina } from "../components/EncabezadoPagina";
import { LogoMarca } from "../components/LogoMarca";
import { PanelIdentidad } from "../components/PanelIdentidad";
import {
  camposDeError,
  mensajeDeError,
} from "../utils/errores";
import { enfocarPrimerError, elementoPorId } from "../utils/foco";
import { destinoSeguro } from "../utils/navegacion";

interface EstadoNavegacion {
  mensaje?: string;
}

const ORDEN_CAMPOS = [
  { campo: "correo", obtener: elementoPorId("login-correo") },
  { campo: "password", obtener: elementoPorId("login-password") },
] as const;

export function Login() {
  const { usuario, cargando, iniciarSesion } = useSesion();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [parametros] = useSearchParams();

  const destino = destinoSeguro(parametros.get("next")) ?? "/perfil";
  const mensajeRegistro = (ubicacion.state as EstadoNavegacion | null)?.mensaje ?? null;

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (cargando) return <Cargando mensaje="Comprobando tu sesión…" />;
  if (usuario) return <Navigate to={destino} replace />;

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (enviando) return;

    const validacion: Record<string, string> = {};
    if (!correo.trim()) validacion.correo = "Escribe tu correo.";
    if (!password) validacion.password = "Escribe tu contraseña.";
    if (Object.keys(validacion).length > 0) {
      setErrores(validacion);
      setErrorGeneral(null);
      enfocarPrimerError(ORDEN_CAMPOS, validacion);
      return;
    }

    setEnviando(true);
    setErrores({});
    setErrorGeneral(null);
    try {
      await iniciarSesion(correo.trim(), password);
      navegar(destino, { replace: true });
    } catch (fallo) {
      const campos = { ...camposDeError(fallo) };
      delete campos.credenciales;
      setErrores(campos);
      setErrorGeneral(
        Object.keys(campos).length === 0 ? mensajeDeError(fallo) : null,
      );
      enfocarPrimerError(ORDEN_CAMPOS, campos);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Box
      sx={{
        display: "grid",
        gap: { xs: 3, md: 5 },
        alignItems: "stretch",
        gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
      }}
    >
      <PanelIdentidad />
      <Stack spacing={2} sx={{ maxWidth: 560, width: "100%" }}>
        <Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              width: "100%",
              maxWidth: { xs: 240, sm: 280 },
              mx: "auto",
              mb: 3,
            }}
          >
            <LogoMarca
              src="/img/logo/logo-completo.png"
              alt="SkillMatch"
              anchoMaximo={280}
              tonoRespaldo="texto"
            />
          </Box>
          <EncabezadoPagina
            titulo="Iniciar sesión"
            descripcion="Entra para revisar tus coincidencias, acuerdos y certificaciones."
          />
        </Box>
        <Aviso mensaje={mensajeRegistro} severidad="success" />
        <Aviso mensaje={errorGeneral} severidad="error" />
        <Card>
          <CardContent>
            <form onSubmit={enviar} noValidate>
              <TextField
                id="login-correo"
                label="Correo"
                type="email"
                value={correo}
                onChange={(evento) => setCorreo(evento.target.value)}
                autoComplete="email"
                slotProps={{
                  htmlInput: { inputMode: "email", spellCheck: false },
                }}
                required
                error={Boolean(errores.correo)}
                helperText={errores.correo}
                disabled={enviando}
              />
              <TextField
                id="login-password"
                label="Contraseña"
                type="password"
                value={password}
                onChange={(evento) => setPassword(evento.target.value)}
                autoComplete="current-password"
                required
                error={Boolean(errores.password)}
                helperText={errores.password}
                disabled={enviando}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={enviando}
                sx={{ mt: 1 }}
              >
                {enviando ? "Entrando…" : "Entrar"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <Typography>
          ¿No tienes cuenta?{" "}
          <Link component={RouterLink} to="/registro">
            Regístrate
          </Link>
          .
        </Typography>
      </Stack>
    </Box>
  );
}
