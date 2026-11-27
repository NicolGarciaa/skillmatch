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
import { Link as RouterLink, Navigate, useNavigate } from "react-router-dom";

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

const CORREO_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const ORDEN_CAMPOS = [
  { campo: "nombre", obtener: elementoPorId("registro-nombre") },
  { campo: "correo", obtener: elementoPorId("registro-correo") },
  { campo: "password", obtener: elementoPorId("registro-password") },
] as const;

export function Registro() {
  const { usuario, cargando, registrarse } = useSesion();
  const navegar = useNavigate();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (cargando) return <Cargando mensaje="Comprobando tu sesión…" />;
  if (usuario) return <Navigate to="/perfil" replace />;

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (enviando) return;

    const validacion: Record<string, string> = {};
    if (!nombre.trim()) validacion.nombre = "Escribe tu nombre.";
    if (!correo.trim()) {
      validacion.correo = "Escribe tu correo.";
    } else if (!CORREO_VALIDO.test(correo.trim())) {
      validacion.correo = "Escribe un correo válido.";
    }
    if (password.length < 6) {
      validacion.password = "Usa al menos 6 caracteres.";
    }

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
      await registrarse(nombre.trim(), correo.trim(), password);
      navegar("/login", {
        replace: true,
        state: { mensaje: "Registro exitoso. Ahora inicia sesión." },
      });
    } catch (fallo) {
      const campos = camposDeError(fallo);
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
            titulo="Registro"
            descripcion="Crea tu cuenta para publicar habilidades y encontrar intercambios."
          />
        </Box>
        <Aviso mensaje={errorGeneral} severidad="error" />
        <Card>
          <CardContent>
            <form onSubmit={enviar} noValidate>
              <TextField
                id="registro-nombre"
                label="Nombre"
                type="text"
                value={nombre}
                onChange={(evento) => setNombre(evento.target.value)}
                autoComplete="name"
                slotProps={{ htmlInput: { spellCheck: false } }}
                required
                error={Boolean(errores.nombre)}
                helperText={errores.nombre}
                disabled={enviando}
              />
              <TextField
                id="registro-correo"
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
                id="registro-password"
                label="Contraseña"
                type="password"
                value={password}
                onChange={(evento) => setPassword(evento.target.value)}
                autoComplete="new-password"
                required
                error={Boolean(errores.password)}
                helperText={errores.password ?? "Mínimo 6 caracteres."}
                disabled={enviando}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={enviando}
                sx={{ mt: 1 }}
              >
                {enviando ? "Creando cuenta…" : "Registrarme"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <Typography>
          ¿Ya tienes cuenta?{" "}
          <Link component={RouterLink} to="/login">
            Inicia sesión
          </Link>
          .
        </Typography>
      </Stack>
    </Box>
  );
}
