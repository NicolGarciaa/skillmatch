import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  InputLabel,
  LinearProgress,
  Link,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState, type FormEvent } from "react";
import {
  Link as RouterLink,
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import { ApiError } from "../api/client";
import { obtenerOpcionesAcuerdo, proponerAcuerdo } from "../api/skillmatch";
import type { OpcionesAcuerdo } from "../api/types";
import { Aviso } from "../components/Aviso";
import { Cargando } from "../components/Cargando";
import { EncabezadoPagina } from "../components/EncabezadoPagina";
import { ErrorRecuperable } from "../components/ErrorRecuperable";
import { Estrellas } from "../components/Estrellas";
import { useRecurso } from "../hooks/useRecurso";
import { mensajeDeError } from "../utils/errores";
import { formatearValor } from "../utils/formato";

export function NuevoAcuerdo() {
  const parametrosRuta = useParams();
  const [parametrosConsulta] = useSearchParams();
  const navegar = useNavigate();

  const habilidadId = Number(parametrosRuta.habilidadId);
  const habilidadValida = Number.isInteger(habilidadId) && habilidadId > 0;

  const [miHabilidadId, setMiHabilidadId] = useState<number | undefined>(() => {
    const valor = Number(parametrosConsulta.get("mi"));
    return Number.isInteger(valor) && valor > 0 ? valor : undefined;
  });
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

  const { datos, cargando, error, recargar } = useRecurso<OpcionesAcuerdo>(
    () =>
      habilidadValida
        ? obtenerOpcionesAcuerdo(habilidadId, miHabilidadId)
        : Promise.reject(
            new ApiError("La habilidad indicada no es válida.", 404, "no_encontrada"),
          ),
    [habilidadId, habilidadValida, miHabilidadId],
  );

  useEffect(() => {
    if (
      datos &&
      !datos.seleccion &&
      miHabilidadId === undefined &&
      datos.misHabilidades.length > 0
    ) {
      setMiHabilidadId(datos.misHabilidades[0].id);
    }
  }, [datos, miHabilidadId]);

  if (!habilidadValida) return <Navigate to="/matches" replace />;
  if (cargando && !datos) return <Cargando mensaje="Preparando la propuesta…" />;
  if (error && !datos) return <ErrorRecuperable mensaje={error} onReintentar={recargar} />;
  if (!datos) return null;

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!datos.seleccion || enviando) return;
    setEnviando(true);
    setErrorEnvio(null);
    try {
      await proponerAcuerdo({
        habilidadId: datos.oferta.id,
        miHabilidadId: datos.seleccion.miHabilidad.id,
      });
      navegar("/acuerdos", {
        replace: true,
        state: { mensaje: "Propuesta enviada." },
      });
    } catch (fallo) {
      setErrorEnvio(mensajeDeError(fallo));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Typography>
        <Link component={RouterLink} to="/matches">
          ← Volver a coincidencias
        </Link>
      </Typography>

      <EncabezadoPagina
        titulo="Proponer acuerdo"
        descripcion="Elige qué habilidad ofreces a cambio y revisa el cálculo antes de enviar la propuesta."
      />

      {cargando ? <LinearProgress aria-label="Actualizando cálculo" /> : null}
      <Aviso mensaje={errorEnvio} severidad="error" onCerrar={() => setErrorEnvio(null)} />

      <Card component="section" aria-labelledby="oferta-titulo">
        <CardContent>
          <Typography id="oferta-titulo" component="h2" variant="h2" gutterBottom>
            Recibes
          </Typography>
          <Stack spacing={1}>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              flexWrap="wrap"
              alignItems="center"
            >
              <Typography variant="h3" component="p">
                {datos.oferta.nombre}
              </Typography>
              <Chip size="small" label={datos.oferta.categoria} />
              {datos.oferta.certificada ? (
                <Chip size="small" color="success" label="Certificada" />
              ) : null}
            </Stack>
            <Typography>
              De <strong>{datos.oferta.usuarioNombre}</strong> por{" "}
              {formatearValor(datos.oferta.valor)}.
            </Typography>
            {datos.reputacion ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <Estrellas
                  valor={datos.reputacion.promedio}
                  cantidad={datos.reputacion.cantidad}
                />
                <Typography
                  variant="body2"
                  color="text.secondary"
                  aria-hidden="true"
                >
                  {datos.reputacion.promedio.toFixed(1)} (
                  {datos.reputacion.cantidad} calificaciones)
                </Typography>
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Esta persona aún no tiene calificaciones.
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>

      {datos.misHabilidades.length === 0 ? (
        <Alert severity="info">
          Para proponer un acuerdo necesitas tener al menos una habilidad que
          ofreces. Agrégala en{" "}
          <Link component={RouterLink} to="/perfil">
            Mi perfil
          </Link>
          .
        </Alert>
      ) : (
        <form onSubmit={enviar} noValidate>
          <Card component="section" aria-labelledby="seleccion-titulo">
            <CardContent>
              <Typography
                id="seleccion-titulo"
                component="h2"
                variant="h2"
                gutterBottom
              >
                ¿Qué ofreces tú a cambio?
              </Typography>
              <FormControl fullWidth margin="normal">
                <InputLabel id="mi-habilidad-label">Tu habilidad</InputLabel>
                <Select
                  labelId="mi-habilidad-label"
                  id="mi-habilidad"
                  label="Tu habilidad"
                  value={miHabilidadId ?? ""}
                  onChange={(evento) => {
                    setErrorEnvio(null);
                    setMiHabilidadId(Number(evento.target.value));
                  }}
                  disabled={enviando}
                >
                  {datos.misHabilidades.map((habilidad) => (
                    <MenuItem key={habilidad.id} value={habilidad.id}>
                      [{habilidad.categoria}] {habilidad.nombre} —{" "}
                      {formatearValor(habilidad.valor)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </CardContent>
          </Card>

          {datos.seleccion ? (
            <Card component="section" aria-labelledby="calculo-titulo">
              <CardContent>
                <Typography
                  id="calculo-titulo"
                  component="h2"
                  variant="h2"
                  gutterBottom
                >
                  Cálculo del acuerdo
                </Typography>
                <Stack spacing={1}>
                  <Typography>
                    Tú ofreces: <strong>{datos.seleccion.miHabilidad.nombre}</strong> —{" "}
                    {formatearValor(datos.seleccion.miHabilidad.valor)}
                  </Typography>
                  <Typography>
                    Tú recibes: <strong>{datos.oferta.nombre}</strong> —{" "}
                    {formatearValor(datos.oferta.valor)}
                  </Typography>
                  <Typography>
                    Diferencia:{" "}
                    <strong>{formatearValor(Math.abs(datos.seleccion.diferencia))}</strong>
                  </Typography>
                  <Alert severity="info">{datos.seleccion.resultado}</Alert>
                  <div>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={enviando}
                    >
                      {enviando ? "Enviando propuesta…" : "Enviar propuesta"}
                    </Button>
                  </div>
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <Typography color="text.secondary">
              Selecciona una de tus habilidades para ver el cálculo.
            </Typography>
          )}
        </form>
      )}
    </Stack>
  );
}
