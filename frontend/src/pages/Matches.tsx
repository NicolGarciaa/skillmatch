import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import { obtenerCoincidencias } from "../api/skillmatch";
import type { Coincidencia, Coincidencias } from "../api/types";
import { useSesion } from "../auth/SesionContexto";
import { EncabezadoPagina } from "../components/EncabezadoPagina";
import { EstadoAsync } from "../components/EstadoAsync";
import { Estrellas } from "../components/Estrellas";
import {
  useFiltrosCoincidencias,
  type Orden,
} from "../hooks/useFiltrosCoincidencias";
import { useRecurso } from "../hooks/useRecurso";
import { formatearValor } from "../utils/formato";

interface FiltrosLocales {
  texto: string;
  compatibilidadMinima: number;
  reputacionMinima: number;
  valorMinimo: string;
  valorMaximo: string;
}

const FILTROS_LOCALES_POR_DEFECTO: FiltrosLocales = {
  texto: "",
  compatibilidadMinima: 0,
  reputacionMinima: 0,
  valorMinimo: "",
  valorMaximo: "",
};

function normalizarTexto(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

function aEntero(valor: string) {
  const digitos = valor.replace(/[^\d]/g, "");
  return digitos ? Number(digitos) : null;
}

function ordenar(coincidencias: Coincidencia[], orden: Orden) {
  return [...coincidencias].sort((a, b) => {
    if (orden === "valor") return b.habilidad.valor - a.habilidad.valor;
    if (orden === "nombre") {
      return a.otroNombre.localeCompare(b.otroNombre, "es");
    }
    if (orden === "reputacion") {
      const promedioA = a.reputacion?.promedio;
      const promedioB = b.reputacion?.promedio;
      if (promedioA == null && promedioB == null) return b.score - a.score;
      if (promedioA == null) return 1;
      if (promedioB == null) return -1;
      return promedioB - promedioA || b.score - a.score;
    }
    return b.score - a.score;
  });
}

function TarjetaCoincidencia({ match }: { match: Coincidencia }) {
  const idTitulo = `coincidencia-${match.habilidad.id}-${match.miBusco.id}`;

  return (
    <Card
      component="article"
      aria-labelledby={idTitulo}
      sx={{ display: "flex", flexDirection: "column" }}
    >
      <CardContent sx={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <Stack spacing={1.5} sx={{ flex: 1 }}>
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
              {match.otroNombre}
            </Typography>
            {match.reputacion ? (
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Estrellas
                  valor={match.reputacion.promedio}
                  cantidad={match.reputacion.cantidad}
                />
                <Typography
                  variant="body2"
                  color="text.secondary"
                  aria-hidden="true"
                >
                  {match.reputacion.promedio.toFixed(1)} ({match.reputacion.cantidad})
                </Typography>
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Sin calificaciones
              </Typography>
            )}
          </Stack>

          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <Chip size="small" label={match.habilidad.categoria} />
            {match.habilidad.certificada ? (
              <Chip size="small" color="success" label="Certificada" />
            ) : null}
            {match.mutuo ? (
              <Chip size="small" color="secondary" label="Match mutuo" />
            ) : null}
          </Stack>

          <Typography sx={{ overflowWrap: "anywhere" }}>
            Ofrece <strong>{match.habilidad.nombre}</strong> por{" "}
            {formatearValor(match.habilidad.valor)}.
          </Typography>
          <Typography color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
            Coincide con lo que buscas: {match.miBusco.nombre}.
          </Typography>

          <div>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="baseline"
              sx={{ mb: 0.5 }}
            >
              <Typography component="h3" variant="h3">
                Compatibilidad
              </Typography>
              <Typography variant="h3" component="p">
                {match.score}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={Math.max(0, Math.min(100, match.score))}
              aria-label={`Compatibilidad de ${match.otroNombre}`}
              sx={{ height: 10, borderRadius: 5 }}
            />
          </div>

          <div>
            <Typography component="h3" variant="h3" gutterBottom>
              Cómo se calculó
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
              {match.detalle.map((item) => (
                <Chip
                  key={`${item.factor}-${item.puntos}`}
                  size="small"
                  variant="outlined"
                  label={`${item.factor} +${item.puntos}`}
                />
              ))}
            </Stack>
          </div>

          {match.palabrasComunes.length > 0 ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ overflowWrap: "anywhere" }}
            >
              Palabras en común: {match.palabrasComunes.join(", ")}.
            </Typography>
          ) : null}

          {match.mutuo ? (
            <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
              Además, {match.otroNombre} busca: {match.mutuoInfo.join(", ")}.
            </Typography>
          ) : null}

          <div style={{ marginTop: "auto" }}>
            <Button
              component={RouterLink}
              to={`/acuerdo/${match.habilidad.id}`}
              variant="contained"
            >
              Proponer acuerdo
            </Button>
          </div>
        </Stack>
      </CardContent>
    </Card>
  );
}

/**
 * Marcador de la cuadrícula de coincidencias mientras llega la respuesta:
 * reserva la forma de las tarjetas para que la pantalla no quede en blanco.
 */
function EsqueletoCoincidencias() {
  return (
    <Box
      aria-hidden="true"
      data-testid="esqueleto-coincidencias"
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: {
          xs: "1fr",
          sm: "1fr 1fr",
          lg: "repeat(3, 1fr)",
        },
      }}
    >
      {[0, 1, 2].map((indice) => (
        <Card key={indice}>
          <CardContent>
            <Stack spacing={1.5}>
              <Skeleton variant="text" width="55%" height={36} />
              <Skeleton variant="rounded" width="45%" height={24} />
              <Skeleton variant="text" width="85%" />
              <Skeleton variant="text" width="70%" />
              <Skeleton variant="rounded" height={10} />
              <Skeleton variant="rounded" width={160} height={36} />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export function Matches() {
  const { categorias } = useSesion();
  const { filtros, actualizar, limpiar, hayFiltros } =
    useFiltrosCoincidencias(categorias);
  const { categoria, soloMutuo, soloCertificadas, orden } = filtros;

  const [filtrosLocales, setFiltrosLocales] = useState<FiltrosLocales>(
    FILTROS_LOCALES_POR_DEFECTO,
  );
  const {
    texto,
    compatibilidadMinima,
    reputacionMinima,
    valorMinimo,
    valorMaximo,
  } = filtrosLocales;
  const actualizarLocal = (cambios: Partial<FiltrosLocales>) =>
    setFiltrosLocales((actuales) => ({ ...actuales, ...cambios }));
  const hayFiltrosLocales = Boolean(
    texto ||
      compatibilidadMinima ||
      reputacionMinima ||
      valorMinimo ||
      valorMaximo,
  );
  const limpiarTodo = () => {
    limpiar();
    setFiltrosLocales(FILTROS_LOCALES_POR_DEFECTO);
  };

  const { datos, cargandoInicial, actualizando, error, recargar } =
    useRecurso<Coincidencias>(
      (senal) =>
        obtenerCoincidencias(
          { categoria, soloMutuo, soloCertificadas },
          senal,
        ),
      [categoria, soloMutuo, soloCertificadas],
    );

  const textoBuscado = normalizarTexto(texto.trim());
  const minimoValor = aEntero(valorMinimo);
  const maximoValor = aEntero(valorMaximo);
  const coincidencias = useMemo(
    () =>
      ordenar(
        (datos?.matches ?? []).filter((match) => {
          if (
            textoBuscado &&
            !normalizarTexto(
              `${match.otroNombre} ${match.habilidad.nombre}`,
            ).includes(textoBuscado)
          ) {
            return false;
          }
          if (match.score < compatibilidadMinima) return false;
          if (
            reputacionMinima > 0 &&
            (!match.reputacion ||
              match.reputacion.promedio < reputacionMinima)
          ) {
            return false;
          }
          if (minimoValor !== null && match.habilidad.valor < minimoValor) {
            return false;
          }
          if (maximoValor !== null && match.habilidad.valor > maximoValor) {
            return false;
          }
          return true;
        }),
        orden,
      ),
    [
      datos,
      textoBuscado,
      compatibilidadMinima,
      reputacionMinima,
      minimoValor,
      maximoValor,
      orden,
    ],
  );

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Coincidencias"
        descripcion="Personas que ofrecen algo de la misma categoría que lo que tú buscas, ordenadas por compatibilidad."
      />

      <EstadoAsync
        datos={datos}
        cargandoInicial={cargandoInicial}
        actualizando={actualizando}
        error={error}
        recargar={recargar}
        mensajeCarga="Buscando coincidencias…"
        mensajeActualizando="Actualizando coincidencias…"
        esqueleto={<EsqueletoCoincidencias />}
      >
        {(datos) => (
          <>
            {!datos.tieneBusco ? (
              <Card component="section" aria-labelledby="sin-busqueda">
                <CardContent>
                  <Typography
                    id="sin-busqueda"
                    component="h2"
                    variant="h2"
                    gutterBottom
                  >
                    Falta una búsqueda
                  </Typography>
                  <Stack spacing={2} alignItems="flex-start">
                    <Typography color="text.secondary">
                      Primero agrega al menos una habilidad que buscas para
                      calcular coincidencias.
                    </Typography>
                    <Button
                      component={RouterLink}
                      to="/perfil"
                      variant="contained"
                    >
                      Ir a Mi perfil
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card component="section" aria-labelledby="filtros-titulo">
                  <CardContent>
                    <Typography
                      id="filtros-titulo"
                      component="h2"
                      variant="h2"
                      gutterBottom
                    >
                      Filtros
                    </Typography>
                    <Stack
                      direction={{ xs: "column", md: "row" }}
                      spacing={2}
                      useFlexGap
                      flexWrap="wrap"
                      alignItems={{ md: "center" }}
                    >
                      <FormControl sx={{ minWidth: 220 }} margin="normal">
                        <InputLabel id="matches-categoria-label">
                          Categoría
                        </InputLabel>
                        <Select
                          labelId="matches-categoria-label"
                          id="matches-categoria"
                          label="Categoría"
                          value={categoria}
                          onChange={(evento) =>
                            actualizar({ categoria: evento.target.value })
                          }
                        >
                          <MenuItem value="">Todas</MenuItem>
                          {categorias.map((opcion) => (
                            <MenuItem key={opcion} value={opcion}>
                              {opcion}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <TextField
                        id="matches-buscar"
                        name="buscar"
                        label="Buscar"
                        value={texto}
                        onChange={(evento) =>
                          actualizarLocal({ texto: evento.target.value })
                        }
                        autoComplete="off"
                        slotProps={{ htmlInput: { spellCheck: false } }}
                        sx={{ minWidth: 220 }}
                      />

                      <FormControl sx={{ minWidth: 200 }} margin="normal">
                        <InputLabel id="matches-compatibilidad-label">
                          Compatibilidad mínima
                        </InputLabel>
                        <Select
                          labelId="matches-compatibilidad-label"
                          id="matches-compatibilidad"
                          name="compatibilidadMinima"
                          label="Compatibilidad mínima"
                          value={compatibilidadMinima}
                          onChange={(evento) =>
                            actualizarLocal({
                              compatibilidadMinima: Number(evento.target.value),
                            })
                          }
                        >
                          <MenuItem value={0}>0 %</MenuItem>
                          <MenuItem value={25}>25 %</MenuItem>
                          <MenuItem value={50}>50 %</MenuItem>
                          <MenuItem value={75}>75 %</MenuItem>
                        </Select>
                      </FormControl>

                      <FormControl sx={{ minWidth: 200 }} margin="normal">
                        <InputLabel id="matches-calificacion-label">
                          Calificación mínima
                        </InputLabel>
                        <Select
                          labelId="matches-calificacion-label"
                          id="matches-calificacion"
                          name="reputacionMinima"
                          label="Calificación mínima"
                          value={reputacionMinima}
                          onChange={(evento) =>
                            actualizarLocal({
                              reputacionMinima: Number(evento.target.value),
                            })
                          }
                        >
                          <MenuItem value={0}>Cualquiera</MenuItem>
                          <MenuItem value={3}>3+</MenuItem>
                          <MenuItem value={4}>4+</MenuItem>
                        </Select>
                      </FormControl>

                      <TextField
                        id="matches-valor-minimo"
                        name="valorMinimo"
                        label="Valor mínimo (COP)"
                        value={valorMinimo}
                        onChange={(evento) =>
                          actualizarLocal({ valorMinimo: evento.target.value })
                        }
                        autoComplete="off"
                        slotProps={{ htmlInput: { inputMode: "numeric" } }}
                        sx={{ minWidth: 200 }}
                      />
                      <TextField
                        id="matches-valor-maximo"
                        name="valorMaximo"
                        label="Valor máximo (COP)"
                        value={valorMaximo}
                        onChange={(evento) =>
                          actualizarLocal({ valorMaximo: evento.target.value })
                        }
                        autoComplete="off"
                        slotProps={{ htmlInput: { inputMode: "numeric" } }}
                        sx={{ minWidth: 200 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        Importes en COP, por ejemplo {formatearValor(40_000)}.
                      </Typography>

                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={soloMutuo}
                            onChange={(evento) =>
                              actualizar({ soloMutuo: evento.target.checked })
                            }
                          />
                        }
                        label="Solo match mutuo"
                      />
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={soloCertificadas}
                            onChange={(evento) =>
                              actualizar({
                                soloCertificadas: evento.target.checked,
                              })
                            }
                          />
                        }
                        label="Solo certificadas"
                      />

                      <FormControl sx={{ minWidth: 220 }} margin="normal">
                        <InputLabel id="matches-orden-label">
                          Ordenar por
                        </InputLabel>
                        <Select
                          labelId="matches-orden-label"
                          id="matches-orden"
                          label="Ordenar por"
                          value={orden}
                          onChange={(evento) =>
                            actualizar({ orden: evento.target.value as Orden })
                          }
                        >
                          <MenuItem value="compatibilidad">
                            Mayor compatibilidad
                          </MenuItem>
                          <MenuItem value="valor">Mayor valor</MenuItem>
                          <MenuItem value="nombre">Nombre</MenuItem>
                          <MenuItem value="reputacion">
                            Mejor reputación
                          </MenuItem>
                        </Select>
                      </FormControl>

                      {hayFiltros || hayFiltrosLocales ? (
                        <Button onClick={limpiarTodo}>Limpiar filtros</Button>
                      ) : null}
                    </Stack>
                  </CardContent>
                </Card>

                <Typography component="p" color="text.secondary" sx={{ mt: 2 }}>
                  {coincidencias.length} coincidencias encontradas
                </Typography>

                {coincidencias.length === 0 ? (
                  <Card component="section" aria-labelledby="sin-coincidencias">
                    <CardContent>
                      <Typography
                        id="sin-coincidencias"
                        component="h2"
                        variant="h2"
                        gutterBottom
                      >
                        {hayFiltros || hayFiltrosLocales
                          ? "No hay coincidencias con estos filtros"
                          : "Aún no hay coincidencias"}
                      </Typography>
                      <Stack spacing={2} alignItems="flex-start">
                        {hayFiltros || hayFiltrosLocales ? (
                          <FilterAltOffIcon
                            aria-hidden="true"
                            color="action"
                            sx={{ fontSize: 48 }}
                          />
                        ) : null}
                        <Typography color="text.secondary">
                          {hayFiltros || hayFiltrosLocales
                            ? "Prueba con otros criterios o limpia los filtros."
                            : "Por ahora nadie ofrece algo que coincida con lo que buscas. Vuelve a revisar más tarde."}
                        </Typography>
                        {hayFiltros || hayFiltrosLocales ? (
                          <Button onClick={limpiarTodo} variant="outlined">
                            Limpiar filtros
                          </Button>
                        ) : (
                          <Button
                            component={RouterLink}
                            to="/perfil"
                            variant="outlined"
                          >
                            Revisar mi perfil
                          </Button>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                ) : (
                  <Box
                    sx={{
                      display: "grid",
                      gap: 3,
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "1fr 1fr",
                        lg: "repeat(3, 1fr)",
                      },
                      alignItems: "stretch",
                    }}
                  >
                    {coincidencias.map((match) => (
                      <TarjetaCoincidencia
                        key={`${match.habilidad.id}-${match.miBusco.id}`}
                        match={match}
                      />
                    ))}
                  </Box>
                )}
              </>
            )}
          </>
        )}
      </EstadoAsync>
    </Stack>
  );
}
