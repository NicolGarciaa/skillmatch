import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  Link,
  List,
  ListItem,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useState, type FormEvent } from "react";
import { Link as RouterLink } from "react-router-dom";

import {
  obtenerCertificaciones,
  resolverCertificacion,
  solicitarCertificacion,
} from "../api/skillmatch";
import type {
  Certificacion as CertificacionApi,
  ItemCertificacion,
  PanelCertificaciones,
} from "../api/types";
import { Aviso } from "../components/Aviso";
import { EncabezadoPagina } from "../components/EncabezadoPagina";
import { EstadoAsync } from "../components/EstadoAsync";
import { EstadoChip } from "../components/EstadoChip";
import { useMutacion } from "../hooks/useMutacion";
import { useRecurso } from "../hooks/useRecurso";
import { camposDeError } from "../utils/errores";
import { enfocarPrimerError, elementoPorId } from "../utils/foco";

const MENSAJE_EVIDENCIA = "Describe tu evidencia en 10 a 500 caracteres.";
const MENSAJE_OBSERVACION_LARGA =
  "La observación admite máximo 300 caracteres.";
const MENSAJE_OBSERVACION_CORTA =
  "Explica brevemente por qué se rechaza (mínimo 5 caracteres).";

function ItemSolicitud({
  item,
  onSolicitada,
}: {
  item: ItemCertificacion;
  onSolicitada: (mensaje: string) => void;
}) {
  const [evidencia, setEvidencia] = useState("");
  const [errorCampo, setErrorCampo] = useState<string | null>(null);
  const idEvidencia = `evidencia-${item.habilidad.id}`;
  const CAMPOS = [
    { campo: "evidencia", obtener: elementoPorId(idEvidencia) },
  ];

  const certificacion = item.certificacion;
  const puedeSolicitar =
    !certificacion || certificacion.estado === "rechazada";

  const mutacion = useMutacion(solicitarCertificacion, {
    onExito: () => {
      setEvidencia("");
      onSolicitada("Solicitud enviada. Un certificador la revisará.");
    },
    onError: (fallo) => {
      const campos = camposDeError(fallo);
      if (Object.keys(campos).length > 0) {
        enfocarPrimerError(CAMPOS, campos);
      }
    },
  });

  const errorEvidencia = errorCampo ?? mutacion.campos.evidencia ?? null;
  const errorGeneral =
    Object.keys(mutacion.campos).length === 0 ? mutacion.mensajeError : null;
  const idTitulo = `certificacion-${item.habilidad.id}-titulo`;

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (mutacion.enviando) return;

    const texto = evidencia.trim();
    if (texto.length < 10 || texto.length > 500) {
      setErrorCampo(MENSAJE_EVIDENCIA);
      enfocarPrimerError(CAMPOS, { evidencia: MENSAJE_EVIDENCIA });
      return;
    }

    setErrorCampo(null);
    await mutacion.mutar({
      habilidadId: item.habilidad.id,
      evidencia: texto,
    });
  };

  return (
    <Card component="article" aria-labelledby={idTitulo}>
      <CardContent>
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
            alignItems="center"
          >
            <Typography
              id={idTitulo}
              component="h2"
              variant="h2"
              sx={{ overflowWrap: "anywhere" }}
            >
              {item.habilidad.nombre}
            </Typography>
            <Chip size="small" label={item.habilidad.categoria} />
            {!certificacion ? (
              <Chip size="small" variant="outlined" label="Sin certificar" />
            ) : (
              <EstadoChip estado={certificacion.estado} />
            )}
          </Stack>

          {certificacion?.estado === "aprobada" ? (
            <Typography sx={{ overflowWrap: "anywhere" }}>
              Certificada por{" "}
              <strong>{certificacion.certificadorNombre ?? "un certificador"}</strong>.
              {certificacion.observacion
                ? ` Observación: ${certificacion.observacion}`
                : ""}
            </Typography>
          ) : null}

          {certificacion?.estado === "pendiente" ? (
            <Typography color="text.secondary">
              Tu solicitud está esperando la revisión de un certificador.
            </Typography>
          ) : null}

          {certificacion?.estado === "rechazada" ? (
            <Alert severity="warning">
              Observación del certificador: {certificacion.observacion}
            </Alert>
          ) : null}

          {puedeSolicitar ? (
            <form onSubmit={enviar} noValidate>
              <TextField
                id={idEvidencia}
                label="Evidencia (estudios, proyectos, enlaces)"
                value={evidencia}
                onChange={(evento) => setEvidencia(evento.target.value)}
                multiline
                minRows={3}
                error={Boolean(errorEvidencia)}
                helperText={
                  errorEvidencia ??
                  `${evidencia.length} de 500 caracteres (mínimo 10)`
                }
                disabled={mutacion.enviando}
                slotProps={{ htmlInput: { maxLength: 500 } }}
              />
              <Aviso mensaje={errorGeneral} severidad="error" />
              <Button type="submit" variant="contained" disabled={mutacion.enviando}>
                {mutacion.enviando ? "Enviando…" : "Solicitar certificación"}
              </Button>
            </form>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}

function ResolucionSolicitud({
  solicitud,
  onResuelta,
}: {
  solicitud: CertificacionApi;
  onResuelta: (mensaje: string) => void;
}) {
  const [observacion, setObservacion] = useState("");
  const [errorCampo, setErrorCampo] = useState<string | null>(null);
  const [accionEnCurso, setAccionEnCurso] = useState<
    "aprobada" | "rechazada" | null
  >(null);
  const idObservacion = `observacion-${solicitud.id}`;
  const CAMPOS = [
    { campo: "observacion", obtener: elementoPorId(idObservacion) },
  ];

  const mutacion = useMutacion(
    (accion: "aprobada" | "rechazada") =>
      resolverCertificacion(solicitud.id, {
        accion,
        observacion: observacion.trim(),
      }),
    {
      onExito: (_resultado, accion) => {
        setObservacion("");
        onResuelta(
          accion === "aprobada"
            ? "Solicitud aprobada."
            : "Solicitud rechazada.",
        );
      },
      onError: (fallo) => {
        const campos = camposDeError(fallo);
        if (Object.keys(campos).length > 0) {
          enfocarPrimerError(CAMPOS, campos);
        }
      },
    },
  );

  const errorObservacion = errorCampo ?? mutacion.campos.observacion ?? null;
  const errorGeneral =
    Object.keys(mutacion.campos).length === 0 ? mutacion.mensajeError : null;

  const resolver = async (accion: "aprobada" | "rechazada") => {
    if (accionEnCurso !== null) return;

    const texto = observacion.trim();
    if (texto.length > 300) {
      setErrorCampo(MENSAJE_OBSERVACION_LARGA);
      enfocarPrimerError(CAMPOS, { observacion: MENSAJE_OBSERVACION_LARGA });
      return;
    }
    if (accion === "rechazada" && texto.length < 5) {
      setErrorCampo(MENSAJE_OBSERVACION_CORTA);
      enfocarPrimerError(CAMPOS, { observacion: MENSAJE_OBSERVACION_CORTA });
      return;
    }

    setAccionEnCurso(accion);
    setErrorCampo(null);
    await mutacion.mutar(accion);
    setAccionEnCurso(null);
  };

  return (
    <Card component="article" aria-labelledby={`solicitud-${solicitud.id}-titulo`}>
      <CardContent>
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
            alignItems="center"
          >
            <Typography
              id={`solicitud-${solicitud.id}-titulo`}
              component="h2"
              variant="h2"
              sx={{ overflowWrap: "anywhere" }}
            >
              {solicitud.nombreHabilidad}
            </Typography>
            <Chip size="small" label={solicitud.categoria} />
            <EstadoChip estado={solicitud.estado} />
          </Stack>
          <Typography>
            <strong>{solicitud.solicitanteNombre}</strong> solicita certificar esta
            habilidad.
          </Typography>
          <Typography
            variant="body2"
            sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
          >
            Evidencia: {solicitud.evidencia}
          </Typography>

          <TextField
            id={idObservacion}
            label="Observación (obligatoria si rechazas)"
            value={observacion}
            onChange={(evento) => setObservacion(evento.target.value)}
            multiline
            minRows={2}
            error={Boolean(errorObservacion)}
            helperText={errorObservacion ?? `${observacion.length} de 300 caracteres`}
            disabled={accionEnCurso !== null}
            slotProps={{ htmlInput: { maxLength: 300 } }}
          />
          <Aviso mensaje={errorGeneral} severidad="error" />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button
              variant="contained"
              color="success"
              onClick={() => resolver("aprobada")}
              disabled={accionEnCurso !== null}
            >
              {accionEnCurso === "aprobada" ? "Aprobando…" : "Aprobar"}
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={() => resolver("rechazada")}
              disabled={accionEnCurso !== null}
            >
              {accionEnCurso === "rechazada" ? "Rechazando…" : "Rechazar"}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

function PanelUsuario({
  items,
  onSolicitada,
}: {
  items: ItemCertificacion[];
  onSolicitada: (mensaje: string) => void;
}) {
  return (
    <Stack spacing={2}>
      <Typography color="text.secondary">
        Una habilidad certificada genera más confianza. Solicita la validación de
        las habilidades que ofreces y un certificador revisará tu evidencia.
      </Typography>
      {items.length === 0 ? (
        <Card component="section" aria-labelledby="sin-habilidades-certificar">
          <CardContent>
            <Typography
              id="sin-habilidades-certificar"
              component="h2"
              variant="h2"
              gutterBottom
            >
              Sin habilidades por certificar
            </Typography>
            <Typography color="text.secondary">
              Aún no ofreces ninguna habilidad.{" "}
              <Link component={RouterLink} to="/perfil">
                Agrégala en Mi perfil
              </Link>
              .
            </Typography>
          </CardContent>
        </Card>
      ) : (
        items.map((item) => (
          <ItemSolicitud
            key={item.habilidad.id}
            item={item}
            onSolicitada={onSolicitada}
          />
        ))
      )}
    </Stack>
  );
}

function PanelCertificador({
  pendientes,
  resueltas,
  onResuelta,
}: {
  pendientes: CertificacionApi[];
  resueltas: CertificacionApi[];
  onResuelta: (mensaje: string) => void;
}) {
  return (
    <Stack spacing={3}>
      <Alert severity="info">
        Eres <strong>certificador</strong>: revisa la evidencia de cada solicitud y
        aprueba o rechaza la habilidad. No puedes resolver tus propias solicitudes.
      </Alert>

      <Card component="section" aria-labelledby="pendientes-titulo">
        <CardContent>
          <Typography
            id="pendientes-titulo"
            component="h2"
            variant="h2"
            gutterBottom
          >
            Solicitudes pendientes
          </Typography>
          {pendientes.length === 0 ? (
            <Typography color="text.secondary">
              No hay solicitudes pendientes.
            </Typography>
          ) : (
            <Stack spacing={2}>
              {pendientes.map((solicitud) => (
                <ResolucionSolicitud
                  key={solicitud.id}
                  solicitud={solicitud}
                  onResuelta={onResuelta}
                />
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Card component="section" aria-labelledby="resueltas-titulo">
        <CardContent>
          <Typography
            id="resueltas-titulo"
            component="h2"
            variant="h2"
            gutterBottom
          >
            Solicitudes que resolviste
          </Typography>
          {resueltas.length === 0 ? (
            <Typography color="text.secondary">
              Aún no has resuelto solicitudes.
            </Typography>
          ) : (
            <List>
            {resueltas.map((solicitud) => (
              <ListItem key={solicitud.id} divider alignItems="flex-start">
                <ListItemText
                  sx={{
                    minWidth: 0,
                    "& .MuiListItemText-primary": { overflowWrap: "anywhere" },
                    "& .MuiListItemText-secondary": { overflowWrap: "anywhere" },
                  }}
                  primary={
                    <Stack
                      direction="row"
                      spacing={1}
                      useFlexGap
                      flexWrap="wrap"
                      alignItems="center"
                    >
                      <Typography component="span">
                        {solicitud.solicitanteNombre} — {solicitud.nombreHabilidad}
                      </Typography>
                      <EstadoChip estado={solicitud.estado} />
                    </Stack>
                  }
                  secondary={
                    solicitud.observacion
                      ? `Observación: ${solicitud.observacion}`
                      : "Sin observación."
                  }
                />
              </ListItem>
            ))}
          </List>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}

export function Certificacion() {
  const { datos, cargandoInicial, actualizando, error, recargar } =
    useRecurso<PanelCertificaciones>(
      (senal) => obtenerCertificaciones(senal),
      [],
    );
  const [aviso, setAviso] = useState<string | null>(null);

  const actualizar = (mensaje: string) => {
    setAviso(mensaje);
    recargar();
  };

  return (
    <Stack spacing={3}>
      <Aviso mensaje={aviso} severidad="success" onCerrar={() => setAviso(null)} />

      <EstadoAsync
        datos={datos}
        cargandoInicial={cargandoInicial}
        actualizando={actualizando}
        error={error}
        recargar={recargar}
        mensajeCarga="Cargando certificaciones…"
        mensajeActualizando="Actualizando certificaciones…"
      >
        {(datos) => (
          <>
            <EncabezadoPagina
              titulo="Certificación de habilidades"
              descripcion={
                datos.role === "certificador"
                  ? "Revisa las solicitudes de la comunidad y resuelve cada caso."
                  : "Solicita la validación de las habilidades que ofreces."
              }
            />

            {datos.role === "certificador" ? (
              <PanelCertificador
                pendientes={datos.pending}
                resueltas={datos.resolved}
                onResuelta={actualizar}
              />
            ) : (
              <PanelUsuario items={datos.items} onSolicitada={actualizar} />
            )}
          </>
        )}
      </EstadoAsync>
    </Stack>
  );
}
