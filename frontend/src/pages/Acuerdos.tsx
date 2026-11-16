import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";

import { obtenerAcuerdos, responderAcuerdo } from "../api/skillmatch";
import type { AcuerdoResumen } from "../api/types";
import { Aviso } from "../components/Aviso";
import { DialogoConfirmacion } from "../components/DialogoConfirmacion";
import { EncabezadoPagina } from "../components/EncabezadoPagina";
import { EstadoAsync } from "../components/EstadoAsync";
import { EstadoChip } from "../components/EstadoChip";
import { useMutacion } from "../hooks/useMutacion";
import { useRecurso } from "../hooks/useRecurso";
import { mensajeDeError } from "../utils/errores";
import { formatearValor } from "../utils/formato";

interface EstadoNavegacion {
  mensaje?: string;
}

function TarjetaAcuerdo({
  acuerdo,
  respondiendo,
  onResponder,
}: {
  acuerdo: AcuerdoResumen;
  respondiendo: boolean;
  onResponder: (acuerdo: AcuerdoResumen, accion: "aceptado" | "rechazado") => void;
}) {
  const puedeResponder = !acuerdo.soyProponente && acuerdo.estado === "propuesto";
  const idTitulo = `acuerdo-${acuerdo.id}-titulo`;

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
              {acuerdo.soyProponente
                ? `Propuesta enviada a ${acuerdo.otroNombre}`
                : `Propuesta recibida de ${acuerdo.otroNombre}`}
            </Typography>
            <EstadoChip estado={acuerdo.estado} />
          </Stack>

          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            }}
          >
            <Typography sx={{ overflowWrap: "anywhere" }}>
              <strong>Tú das:</strong> {acuerdo.doyNombre} (
              {formatearValor(acuerdo.doyValor)})
            </Typography>
            <Typography sx={{ overflowWrap: "anywhere" }}>
              <strong>Tú recibes:</strong> {acuerdo.reciboNombre} (
              {formatearValor(acuerdo.reciboValor)})
            </Typography>
          </Box>

          <Typography color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
            {acuerdo.resultado}
          </Typography>

          {acuerdo.estado === "aceptado" ? (
            acuerdo.yaCalifique ? (
              <Chip
                size="small"
                color="success"
                label="Ya calificaste este intercambio"
                sx={{ alignSelf: "flex-start" }}
              />
            ) : (
              <div>
                <Button
                  component={RouterLink}
                  to={`/calificar/${acuerdo.id}`}
                  variant="contained"
                  sx={{ maxWidth: "100%", textAlign: "center" }}
                >
                  Calificar a {acuerdo.otroNombre}
                </Button>
              </div>
            )
          ) : null}

          {puedeResponder ? (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
              <Button
                variant="contained"
                color="success"
                disabled={respondiendo}
                onClick={() => onResponder(acuerdo, "aceptado")}
              >
                Aceptar
              </Button>
              <Button
                variant="outlined"
                color="error"
                disabled={respondiendo}
                onClick={() => onResponder(acuerdo, "rechazado")}
              >
                Rechazar
              </Button>
            </Stack>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}

export function Acuerdos() {
  const ubicacion = useLocation();
  const mensajeInicial =
    (ubicacion.state as EstadoNavegacion | null)?.mensaje ?? null;

  const { datos, cargandoInicial, actualizando, error, recargar } =
    useRecurso<{ agreements: AcuerdoResumen[] }>(
      (senal) => obtenerAcuerdos(senal),
      [],
    );
  const [aviso, setAviso] = useState<string | null>(mensajeInicial);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [respondiendoId, setRespondiendoId] = useState<number | null>(null);
  const [acuerdoARechazar, setAcuerdoARechazar] =
    useState<AcuerdoResumen | null>(null);

  const mutacionRespuesta = useMutacion(
    ({
      acuerdoId,
      accion,
    }: {
      acuerdoId: number;
      accion: "aceptado" | "rechazado";
    }) => responderAcuerdo(acuerdoId, accion),
    {
      onExito: (_resultado, { accion }) => {
        setAviso(
          accion === "aceptado" ? "Propuesta aceptada." : "Propuesta rechazada.",
        );
        recargar();
      },
      onError: (fallo) => {
        setErrorAccion(mensajeDeError(fallo));
        recargar();
      },
    },
  );

  const ejecutarRespuesta = async (
    acuerdo: AcuerdoResumen,
    accion: "aceptado" | "rechazado",
  ) => {
    if (respondiendoId !== null) return;
    setRespondiendoId(acuerdo.id);
    setErrorAccion(null);
    setAviso(null);
    await mutacionRespuesta.mutar({ acuerdoId: acuerdo.id, accion });
    setRespondiendoId(null);
  };

  const responder = (
    acuerdo: AcuerdoResumen,
    accion: "aceptado" | "rechazado",
  ) => {
    if (accion === "rechazado") {
      setErrorAccion(null);
      setAcuerdoARechazar(acuerdo);
      return;
    }
    void ejecutarRespuesta(acuerdo, "aceptado");
  };

  const confirmarRechazo = async () => {
    if (!acuerdoARechazar) return;
    const acuerdo = acuerdoARechazar;
    await ejecutarRespuesta(acuerdo, "rechazado");
    setAcuerdoARechazar(null);
  };

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Mis acuerdos"
        descripcion="Revisa las propuestas que enviaste o recibiste y el estado de cada intercambio."
      />
      <Aviso
        mensaje={aviso}
        severidad="success"
        onCerrar={() => setAviso(null)}
      />
      <Aviso
        mensaje={errorAccion}
        severidad="error"
        onCerrar={() => setErrorAccion(null)}
      />

      <EstadoAsync
        datos={datos}
        cargandoInicial={cargandoInicial}
        actualizando={actualizando}
        error={error}
        recargar={recargar}
        mensajeCarga="Cargando tus acuerdos…"
        mensajeActualizando="Actualizando tus acuerdos…"
      >
        {(datos) =>
          datos.agreements.length === 0 ? (
            <Card component="section" aria-labelledby="sin-acuerdos">
              <CardContent>
                <Typography
                  id="sin-acuerdos"
                  component="h2"
                  variant="h2"
                  gutterBottom
                >
                  Aún no tienes acuerdos
                </Typography>
                <Stack spacing={2} alignItems="flex-start">
                  <Typography color="text.secondary">
                    Aún no tienes acuerdos. Busca una propuesta en Coincidencias.
                  </Typography>
                  <Button component={RouterLink} to="/matches" variant="contained">
                    Ver coincidencias
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <Stack spacing={2}>
              {datos.agreements.map((acuerdo) => (
                <TarjetaAcuerdo
                  key={acuerdo.id}
                  acuerdo={acuerdo}
                  respondiendo={respondiendoId === acuerdo.id}
                  onResponder={responder}
                />
              ))}
            </Stack>
          )
        }
      </EstadoAsync>

      <DialogoConfirmacion
        abierto={acuerdoARechazar !== null}
        titulo="Rechazar propuesta"
        descripcion={
          acuerdoARechazar
            ? `Vas a rechazar la propuesta de ${acuerdoARechazar.otroNombre}. La otra persona verá el acuerdo como rechazado.`
            : ""
        }
        textoConfirmar="Rechazar propuesta"
        textoConfirmando="Rechazando…"
        confirmando={respondiendoId !== null}
        onConfirmar={confirmarRechazo}
        onCancelar={() => setAcuerdoARechazar(null)}
      />
    </Stack>
  );
}
