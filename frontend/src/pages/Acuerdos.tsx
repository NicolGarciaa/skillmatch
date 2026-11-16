import HourglassEmptyOutlinedIcon from "@mui/icons-material/HourglassEmptyOutlined";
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

/** Formatea montos incrustados en la frase de compensación (p.ej. "$10000" o "$ 10000"). */
function formatearCompensacion(texto: string): string {
  return texto.replace(/\$\s?(\d[\d.]*)/g, (_m, num: string) => {
    const limpio = Number(num.replace(/\./g, ""));
    return Number.isFinite(limpio) ? formatearValor(limpio) : `$ ${num}`;
  });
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
  const resultado = formatearCompensacion(acuerdo.resultado ?? "");

  return (
    <Card
      component="article"
      aria-labelledby={idTitulo}
      sx={{ height: "100%" }}
    >
      <CardContent sx={{ height: "100%" }}>
        <Stack spacing={1.5} sx={{ height: "100%" }}>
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
              variant="h3"
              sx={{ overflowWrap: "anywhere", flex: "1 1 auto" }}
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
              gap: 1,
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
            {resultado}
          </Typography>

          <Box sx={{ mt: "auto" }}>
            {acuerdo.estado === "aceptado" ? (
              acuerdo.yaCalifique ? (
                <Chip
                  size="small"
                  color="success"
                  label="Ya calificaste este intercambio"
                />
              ) : (
                <Button
                  component={RouterLink}
                  to={`/calificar/${acuerdo.id}`}
                  variant="contained"
                >
                  Calificar a {acuerdo.otroNombre}
                </Button>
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
          </Box>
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
                <Stack
                  spacing={1}
                  alignItems="center"
                  textAlign="center"
                  sx={{ py: 2 }}
                >
                  <HourglassEmptyOutlinedIcon
                    aria-hidden="true"
                    color="action"
                    sx={{ fontSize: 40 }}
                  />
                  <Typography id="sin-acuerdos" component="h2" variant="h3">
                    Aún no tienes acuerdos
                  </Typography>
                  <Typography color="text.secondary">
                    Cuando envíes o recibas una propuesta, aparecerá aquí.
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <Box
              sx={{
                display: "grid",
                gap: 3,
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                alignItems: "stretch",
              }}
            >
              {datos.agreements.map((acuerdo) => (
                <TarjetaAcuerdo
                  key={acuerdo.id}
                  acuerdo={acuerdo}
                  respondiendo={respondiendoId === acuerdo.id}
                  onResponder={responder}
                />
              ))}
            </Box>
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
