import {
  Alert,
  Button,
  Card,
  CardContent,
  Link,
  Rating,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useRef, useState, type FormEvent } from "react";
import {
  Link as RouterLink,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";

import { calificarAcuerdo, obtenerDetalleCalificacion } from "../api/skillmatch";
import type { DetalleCalificacion } from "../api/types";
import { Aviso } from "../components/Aviso";
import { EncabezadoPagina } from "../components/EncabezadoPagina";
import { EstadoAsync } from "../components/EstadoAsync";
import { useMutacion } from "../hooks/useMutacion";
import { useRecurso } from "../hooks/useRecurso";
import { camposDeError } from "../utils/errores";
import { enfocarPrimerError, elementoPorId } from "../utils/foco";

const ETIQUETAS_PUNTUACION: Record<number, string> = {
  1: "Malo",
  2: "Regular",
  3: "Bueno",
  4: "Muy bueno",
  5: "Excelente",
};

const ID_ERROR_PUNTUACION = "calificar-puntuacion-error";

export function Calificar() {
  const parametros = useParams();
  const navegar = useNavigate();
  const acuerdoId = Number(parametros.acuerdoId);
  const acuerdoValido = Number.isInteger(acuerdoId) && acuerdoId > 0;

  const { datos, cargandoInicial, actualizando, error, recargar } =
    useRecurso<DetalleCalificacion>(
      (senal) =>
        acuerdoValido
          ? obtenerDetalleCalificacion(acuerdoId, senal)
          : Promise.reject(new Error("El acuerdo indicado no es válido.")),
      [acuerdoId, acuerdoValido],
    );

  const [puntuacion, setPuntuacion] = useState(5);
  const [comentario, setComentario] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});

  const refPuntuacion = useRef<HTMLSpanElement | null>(null);
  const obtenerPuntuacion = () => {
    const raiz = refPuntuacion.current;
    return (
      raiz?.querySelector<HTMLInputElement>('input[type="radio"]:checked') ??
      raiz?.querySelector<HTMLInputElement>('input[type="radio"]') ??
      null
    );
  };
  const ORDEN_CAMPOS = [
    { campo: "puntuacion", obtener: obtenerPuntuacion },
    { campo: "comentario", obtener: elementoPorId("calificar-comentario") },
  ];

  const mutacion = useMutacion(
    (datosCalificacion: { puntuacion: number; comentario: string }) =>
      calificarAcuerdo(acuerdoId, datosCalificacion),
    {
      onExito: () => {
        navegar("/calificaciones", {
          replace: true,
          state: { mensaje: "Gracias por tu calificación." },
        });
      },
      onError: (fallo) => {
        const campos = camposDeError(fallo);
        if (Object.keys(campos).length > 0) {
          enfocarPrimerError(ORDEN_CAMPOS, campos);
        }
      },
    },
  );

  if (!acuerdoValido) return <Navigate to="/calificaciones" replace />;

  const errorPuntuacion = errores.puntuacion ?? mutacion.campos.puntuacion;
  const errorComentario = errores.comentario ?? mutacion.campos.comentario;
  const errorGeneral =
    Object.keys(mutacion.campos).length === 0 ? mutacion.mensajeError : null;

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (mutacion.enviando) return;

    const validacion: Record<string, string> = {};
    if (puntuacion < 1 || puntuacion > 5) {
      validacion.puntuacion = "Elige una puntuación de 1 a 5.";
    }
    if (comentario.trim().length > 300) {
      validacion.comentario = "Máximo 300 caracteres.";
    }
    if (Object.keys(validacion).length > 0) {
      setErrores(validacion);
      enfocarPrimerError(ORDEN_CAMPOS, validacion);
      return;
    }

    setErrores({});
    await mutacion.mutar({
      puntuacion,
      comentario: comentario.trim(),
    });
  };

  return (
    <EstadoAsync
      datos={datos}
      cargandoInicial={cargandoInicial}
      actualizando={actualizando}
      error={error}
      recargar={recargar}
      mensajeCarga="Cargando el intercambio…"
      mensajeActualizando="Actualizando el intercambio…"
    >
      {(datos) => (
        <Stack spacing={3} sx={{ maxWidth: 720 }}>
      <Typography>
        <Link component={RouterLink} to="/calificaciones">
          ← Volver a calificaciones
        </Link>
      </Typography>

      <EncabezadoPagina
        titulo="Calificar intercambio"
        descripcion={`Intercambio con ${datos.otroNombre}. Recibiste: ${datos.recibo}.`}
      />

      <Aviso mensaje={errorGeneral} severidad="error" />

      <Card>
        <CardContent>
          <form onSubmit={enviar} noValidate>
            <Typography component="h2" variant="h2" gutterBottom>
              Puntuación
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <Rating
                ref={refPuntuacion}
                id="calificar-puntuacion"
                name="puntuacion"
                value={puntuacion}
                onChange={(_, valor) => setPuntuacion(valor ?? 1)}
                getLabelText={(valor) =>
                  `${valor} ${valor === 1 ? "estrella" : "estrellas"}`
                }
                disabled={mutacion.enviando}
                size="large"
                aria-label="Puntuación del intercambio"
                aria-describedby={
                  errorPuntuacion ? ID_ERROR_PUNTUACION : undefined
                }
              />
              <Typography>{ETIQUETAS_PUNTUACION[puntuacion]}</Typography>
            </Stack>
            {errorPuntuacion ? (
              <Typography
                id={ID_ERROR_PUNTUACION}
                variant="caption"
                color="error"
              >
                {errorPuntuacion}
              </Typography>
            ) : null}

            <TextField
              id="calificar-comentario"
              label="Comentario (opcional)"
              value={comentario}
              onChange={(evento) => setComentario(evento.target.value)}
              multiline
              minRows={4}
              placeholder="Cuenta cómo fue el intercambio"
              error={Boolean(errorComentario)}
              helperText={
                errorComentario ?? `${comentario.length} de 300 caracteres`
              }
              disabled={mutacion.enviando}
              slotProps={{ htmlInput: { maxLength: 300 } }}
            />

            <Alert severity="info" sx={{ mt: 1, mb: 2 }}>
              Tu calificación es pública para la persona con la que intercambiaste
              y alimenta su reputación.
            </Alert>

            <Button type="submit" variant="contained" disabled={mutacion.enviando}>
              {mutacion.enviando ? "Enviando…" : "Enviar calificación"}
            </Button>
          </form>
        </CardContent>
      </Card>
        </Stack>
      )}
    </EstadoAsync>
  );
}
