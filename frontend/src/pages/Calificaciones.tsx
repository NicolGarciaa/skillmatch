import {
  Box,
  Button,
  Card,
  CardContent,
  Link,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";

import { obtenerCalificaciones } from "../api/skillmatch";
import type { Calificacion, ResumenCalificaciones } from "../api/types";
import { Aviso } from "../components/Aviso";
import { EncabezadoPagina } from "../components/EncabezadoPagina";
import { EstadoAsync } from "../components/EstadoAsync";
import { Estrellas } from "../components/Estrellas";
import { useRecurso } from "../hooks/useRecurso";

function ListaCalificaciones({
  titulo,
  calificaciones,
  vacio,
  nombreDe,
}: {
  titulo: string;
  calificaciones: Calificacion[];
  vacio: string;
  nombreDe: (calificacion: Calificacion) => string;
}) {
  const idTitulo = `lista-${titulo.replace(/\s/g, "-")}`;

  return (
    <Card component="section" aria-labelledby={idTitulo} sx={{ height: "100%" }}>
      <CardContent sx={{ height: "100%" }}>
        <Stack spacing={2} sx={{ height: "100%" }}>
          <Typography id={idTitulo} component="h2" variant="h2">
            {titulo}
          </Typography>
          {calificaciones.length === 0 ? (
            <Typography color="text.secondary">{vacio}</Typography>
          ) : (
            <List disablePadding>
              {calificaciones.map((calificacion) => (
                <ListItem key={calificacion.id} divider alignItems="flex-start">
                  <ListItemText
                    primary={
                      <Stack
                        direction="row"
                        spacing={1}
                        useFlexGap
                        flexWrap="wrap"
                        alignItems="center"
                      >
                        <Estrellas valor={calificacion.puntuacion} />
                        <Typography component="span">
                          {nombreDe(calificacion)}
                        </Typography>
                      </Stack>
                    }
                    secondary={
                      calificacion.comentario
                        ? `“${calificacion.comentario}”`
                        : "Sin comentario."
                    }
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

interface EstadoNavegacion {
  mensaje?: string;
}

export function Calificaciones() {
  const ubicacion = useLocation();
  const mensajeInicial =
    (ubicacion.state as EstadoNavegacion | null)?.mensaje ?? null;
  const [aviso, setAviso] = useState<string | null>(mensajeInicial);
  const { datos, cargandoInicial, actualizando, error, recargar } =
    useRecurso<ResumenCalificaciones>(
      (senal) => obtenerCalificaciones(senal),
      [],
    );

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Calificaciones y comentarios"
        descripcion="Tu reputación se construye con las calificaciones de los acuerdos aceptados."
      />

      <Aviso
        mensaje={aviso}
        severidad="success"
        onCerrar={() => setAviso(null)}
      />

      <EstadoAsync
        datos={datos}
        cargandoInicial={cargandoInicial}
        actualizando={actualizando}
        error={error}
        recargar={recargar}
        mensajeCarga="Cargando calificaciones…"
        mensajeActualizando="Actualizando calificaciones…"
      >
        {(datos) => (
          <Box
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              alignItems: "stretch",
            }}
          >
            <Card
              component="section"
              aria-labelledby="reputacion-calificaciones"
              sx={{ gridColumn: "1 / -1", height: "100%" }}
            >
              <CardContent sx={{ height: "100%" }}>
                <Stack spacing={2} sx={{ height: "100%" }}>
                  <Typography
                    id="reputacion-calificaciones"
                    component="h2"
                    variant="h2"
                  >
                    Tu reputación
                  </Typography>
                  {datos.reputacion ? (
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Estrellas valor={datos.reputacion.promedio} />
                      <Typography variant="h3" component="p" aria-hidden="true">
                        {datos.reputacion.promedio.toFixed(1)}
                      </Typography>
                      <Typography color="text.secondary">
                        ({datos.reputacion.cantidad}{" "}
                        {datos.reputacion.cantidad === 1
                          ? "calificación"
                          : "calificaciones"}
                        )
                      </Typography>
                    </Stack>
                  ) : (
                    <Typography color="text.secondary">
                      Aún no tienes calificaciones. Aparecen cuando un acuerdo es
                      aceptado y la otra persona te califica.
                    </Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>

            <Card
              component="section"
              aria-labelledby="intercambios-por-calificar"
              sx={{ gridColumn: "1 / -1", height: "100%" }}
            >
              <CardContent sx={{ height: "100%" }}>
                <Stack spacing={2} sx={{ height: "100%" }}>
                  <Typography
                    id="intercambios-por-calificar"
                    component="h2"
                    variant="h2"
                  >
                    Intercambios por calificar
                  </Typography>
                  {datos.pendientes.length === 0 ? (
                    <Typography color="text.secondary">
                      No tienes intercambios pendientes por calificar.
                    </Typography>
                  ) : (
                    <List disablePadding>
                      {datos.pendientes.map((pendiente) => (
                        <ListItem
                          key={pendiente.acuerdoId}
                          secondaryAction={
                            <Button
                              component={RouterLink}
                              to={`/calificar/${pendiente.acuerdoId}`}
                              variant="contained"
                              size="small"
                            >
                              Calificar
                            </Button>
                          }
                        >
                          <ListItemText
                            primary={`Intercambio con ${pendiente.otroNombre}`}
                            secondary={`Recibiste: ${pendiente.reciboNombre}`}
                            sx={{ pr: 12 }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                  <Typography variant="body2" color="text.secondary">
                    Los intercambios aparecen aquí cuando un acuerdo es aceptado.{" "}
                    <Link component={RouterLink} to="/acuerdos">
                      Revisar mis acuerdos
                    </Link>
                    .
                  </Typography>
                </Stack>
              </CardContent>
            </Card>

            <ListaCalificaciones
              titulo="Calificaciones que recibiste"
              calificaciones={datos.recibidas}
              vacio="Aún no has recibido calificaciones."
              nombreDe={(calificacion) =>
                `De ${calificacion.deNombre ?? "otra persona"}`
              }
            />

            <ListaCalificaciones
              titulo="Calificaciones que hiciste"
              calificaciones={datos.hechas}
              vacio="Aún no has calificado a nadie."
              nombreDe={(calificacion) =>
                `Para ${calificacion.paraNombre ?? "otra persona"}`
              }
            />
          </Box>
        )}
      </EstadoAsync>
    </Stack>
  );
}
