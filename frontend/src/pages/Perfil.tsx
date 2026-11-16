import DeleteIcon from "@mui/icons-material/Delete";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useRef, useState, type FormEvent } from "react";

import {
  agregarHabilidad,
  actualizarPerfil,
  eliminarHabilidad,
  obtenerPerfil,
} from "../api/skillmatch";
import type { Habilidad, Perfil as PerfilApi } from "../api/types";
import { useSesion } from "../auth/SesionContexto";
import { Aviso } from "../components/Aviso";
import { DialogoConfirmacion } from "../components/DialogoConfirmacion";
import { EncabezadoPagina } from "../components/EncabezadoPagina";
import { EstadoAsync } from "../components/EstadoAsync";
import { Estrellas } from "../components/Estrellas";
import { useMutacion } from "../hooks/useMutacion";
import { useRecurso } from "../hooks/useRecurso";
import {
  camposDeError,
  mensajeDeError,
} from "../utils/errores";
import { formatearValor } from "../utils/formato";
import { enfocarPrimerError, elementoPorId } from "../utils/foco";

type Severidad = "success" | "error";

const ORDEN_NOMBRE = [
  { campo: "nombre", obtener: elementoPorId("perfil-nombre") },
] as const;

const ORDEN_HABILIDAD = [
  { campo: "categoria", obtener: elementoPorId("perfil-categoria-control") },
  { campo: "nombre", obtener: elementoPorId("perfil-habilidad") },
  { campo: "valor", obtener: elementoPorId("perfil-valor") },
] as const;

function ListaHabilidades({
  titulo,
  habilidades,
  vacio,
  eliminandoId,
  onEliminar,
}: {
  titulo: string;
  habilidades: Habilidad[];
  vacio: string;
  eliminandoId: number | null;
  onEliminar: (habilidad: Habilidad) => void;
}) {
  return (
    <Card component="section" aria-labelledby={`titulo-${titulo.replace(/\s/g, "-")}`}>
      <CardContent>
        <Typography
          id={`titulo-${titulo.replace(/\s/g, "-")}`}
          component="h2"
          variant="h2"
          gutterBottom
        >
          {titulo}
        </Typography>
        {habilidades.length === 0 ? (
          <Typography color="text.secondary">{vacio}</Typography>
        ) : (
          <List disablePadding>
            {habilidades.map((habilidad) => (
              <ListItem
                key={habilidad.id}
                divider
                alignItems="flex-start"
                sx={{ flexWrap: "wrap", rowGap: 1 }}
              >
                <ListItemText
                  sx={{
                    flex: "1 1 240px",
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
                      <span style={{ overflowWrap: "anywhere" }}>
                        {habilidad.nombre}
                      </span>
                      <Chip size="small" label={habilidad.categoria} />
                      {habilidad.certificada ? (
                        <Chip size="small" color="success" label="Certificada" />
                      ) : null}
                    </Stack>
                  }
                  secondary={`Valor de referencia: ${formatearValor(habilidad.valor)}`}
                />
                <Button
                  color="error"
                  size="small"
                  startIcon={<DeleteIcon />}
                  onClick={() => onEliminar(habilidad)}
                  disabled={eliminandoId === habilidad.id}
                  aria-label={`Eliminar ${habilidad.nombre}`}
                  sx={{ ml: "auto" }}
                >
                  {eliminandoId === habilidad.id ? "Eliminando…" : "Eliminar"}
                </Button>
              </ListItem>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
}

export function Perfil() {
  const { categorias, refrescar: refrescarSesion } = useSesion();
  const { datos, cargandoInicial, actualizando, error, recargar } =
    useRecurso<PerfilApi>((senal) => obtenerPerfil(senal), []);

  const [nombre, setNombre] = useState("");
  const [nombreErrores, setNombreErrores] = useState<Record<string, string>>({});
  const nombreInicializado = useRef(false);

  const [tipo, setTipo] = useState<"ofrezco" | "busco">("ofrezco");
  const [categoria, setCategoria] = useState(categorias[0] ?? "");
  const [nombreHabilidad, setNombreHabilidad] = useState("");
  const [valor, setValor] = useState("0");
  const [habilidadErrores, setHabilidadErrores] = useState<Record<string, string>>({});

  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [habilidadAEliminar, setHabilidadAEliminar] = useState<Habilidad | null>(
    null,
  );
  const [aviso, setAviso] = useState<{ texto: string; severidad: Severidad } | null>(
    null,
  );

  const mutacionNombre = useMutacion(
    (nombreNuevo: string) => actualizarPerfil(nombreNuevo),
    {
      onExito: async (resultado) => {
        setNombre(resultado.user.nombre);
        await refrescarSesion();
        recargar();
        setAviso({ texto: "Perfil actualizado.", severidad: "success" });
      },
      onError: (fallo) => {
        const campos = camposDeError(fallo);
        if (Object.keys(campos).length === 0) {
          setAviso({ texto: mensajeDeError(fallo), severidad: "error" });
          return;
        }
        enfocarPrimerError(ORDEN_NOMBRE, campos);
      },
    },
  );

  const mutacionHabilidad = useMutacion(agregarHabilidad, {
    onExito: () => {
      setNombreHabilidad("");
      setValor("0");
      recargar();
      setAviso({ texto: "Habilidad agregada.", severidad: "success" });
    },
    onError: (fallo) => {
      const campos = camposDeError(fallo);
      if (Object.keys(campos).length === 0) {
        setAviso({ texto: mensajeDeError(fallo), severidad: "error" });
        return;
      }
      enfocarPrimerError(ORDEN_HABILIDAD, campos);
    },
  });

  const mutacionEliminar = useMutacion(
    (habilidadId: number) => eliminarHabilidad(habilidadId),
    {
      onExito: () => {
        recargar();
        setAviso({ texto: "Habilidad eliminada.", severidad: "success" });
      },
      onError: (fallo) => {
        setAviso({ texto: mensajeDeError(fallo), severidad: "error" });
      },
    },
  );

  useEffect(() => {
    if (datos && !nombreInicializado.current) {
      setNombre(datos.user.nombre);
      nombreInicializado.current = true;
    }
  }, [datos]);

  useEffect(() => {
    if (!categoria && categorias.length > 0) {
      setCategoria(categorias[0]);
    }
  }, [categoria, categorias]);

  const guardarNombre = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (mutacionNombre.enviando) return;

    setAviso(null);
    if (!nombre.trim()) {
      setNombreErrores({ nombre: "El nombre es obligatorio." });
      enfocarPrimerError(ORDEN_NOMBRE, {
        nombre: "El nombre es obligatorio.",
      });
      return;
    }

    setNombreErrores({});
    await mutacionNombre.mutar(nombre.trim());
  };

  const guardarHabilidad = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (mutacionHabilidad.enviando) return;

    const validacion: Record<string, string> = {};
    const valorNumero = Number(valor);
    if (!categoria) validacion.categoria = "Elige una categoría.";
    if (!nombreHabilidad.trim()) validacion.nombre = "Escribe el nombre de la habilidad.";
    if (nombreHabilidad.trim().length > 80) {
      validacion.nombre = "Usa máximo 80 caracteres.";
    }
    if (!Number.isInteger(valorNumero) || valorNumero < 0 || valorNumero > 100_000_000) {
      validacion.valor = "Debe ser un entero entre 0 y 100000000.";
    }
    if (Object.keys(validacion).length > 0) {
      setHabilidadErrores(validacion);
      enfocarPrimerError(ORDEN_HABILIDAD, validacion);
      return;
    }

    setHabilidadErrores({});
    setAviso(null);
    await mutacionHabilidad.mutar({
      tipo,
      categoria,
      nombre: nombreHabilidad.trim(),
      valor: valorNumero,
    });
  };

  const borrarHabilidad = async (habilidad: Habilidad) => {
    if (eliminandoId !== null) return;
    setEliminandoId(habilidad.id);
    setAviso(null);
    await mutacionEliminar.mutar(habilidad.id);
    setEliminandoId(null);
  };

  const confirmarEliminar = async () => {
    if (!habilidadAEliminar) return;
    const habilidad = habilidadAEliminar;
    await borrarHabilidad(habilidad);
    setHabilidadAEliminar(null);
  };

  const errorNombre =
    nombreErrores.nombre ?? mutacionNombre.campos.nombre;
  const errorHabilidadNombre =
    habilidadErrores.nombre ?? mutacionHabilidad.campos.nombre;
  const errorHabilidadCategoria =
    habilidadErrores.categoria ?? mutacionHabilidad.campos.categoria;
  const errorHabilidadValor =
    habilidadErrores.valor ?? mutacionHabilidad.campos.valor;

  return (
    <EstadoAsync
      datos={datos}
      cargandoInicial={cargandoInicial}
      actualizando={actualizando}
      error={error}
      recargar={recargar}
      mensajeCarga="Cargando tu perfil…"
      mensajeActualizando="Actualizando tu perfil…"
    >
      {(datos) => {
        const reputacion = datos.reputacion;

        return (
          <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Mi perfil"
        descripcion={`${datos.user.nombre} · ${datos.user.correo}`}
        acciones={
          <Chip
            label={`Rol: ${datos.user.rol}`}
            color={datos.user.rol === "certificador" ? "secondary" : "default"}
            variant="outlined"
          />
        }
      />

      <Aviso
        mensaje={aviso?.texto ?? null}
        severidad={aviso?.severidad ?? "success"}
        onCerrar={() => setAviso(null)}
      />

      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
        }}
      >
        <Card component="section" aria-labelledby="reputacion-titulo">
          <CardContent>
            <Typography id="reputacion-titulo" component="h2" variant="h2" gutterBottom>
              Reputación
            </Typography>
            {reputacion ? (
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Estrellas valor={reputacion.promedio} />
                <Typography variant="h3" component="p" aria-hidden="true">
                  {reputacion.promedio.toFixed(1)}
                </Typography>
                <Typography color="text.secondary">
                  ({reputacion.cantidad}{" "}
                  {reputacion.cantidad === 1 ? "calificación" : "calificaciones"})
                </Typography>
              </Stack>
            ) : (
              <Typography color="text.secondary">
                Aún no tienes calificaciones. Aparecerán cuando completes acuerdos.
              </Typography>
            )}
          </CardContent>
        </Card>

        <Card component="section" aria-labelledby="datos-titulo">
          <CardContent>
            <Typography id="datos-titulo" component="h2" variant="h2" gutterBottom>
              Datos de la cuenta
            </Typography>
            <form onSubmit={guardarNombre} noValidate>
              <TextField
                id="perfil-nombre"
                label="Nombre"
                type="text"
                value={nombre}
                onChange={(evento) => setNombre(evento.target.value)}
                autoComplete="name"
                required
                error={Boolean(errorNombre)}
                helperText={errorNombre}
                disabled={mutacionNombre.enviando}
                slotProps={{
                  htmlInput: { maxLength: 60, spellCheck: false },
                }}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={mutacionNombre.enviando}
                sx={{ mt: 1 }}
              >
                {mutacionNombre.enviando ? "Guardando…" : "Guardar nombre"}
              </Button>
            </form>
          </CardContent>
        </Card>

      </Box>

      <Card component="section" aria-labelledby="agregar-habilidad-titulo">
        <CardContent>
          <Typography
            id="agregar-habilidad-titulo"
            component="h2"
            variant="h2"
            gutterBottom
          >
            Agregar habilidad
          </Typography>
          <form onSubmit={guardarHabilidad} noValidate>
            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              }}
            >
              <FormControl fullWidth margin="normal">
                <InputLabel id="perfil-tipo-label">Tipo</InputLabel>
                <Select
                  labelId="perfil-tipo-label"
                  id="perfil-tipo"
                  label="Tipo"
                  value={tipo}
                  onChange={(evento) =>
                    setTipo(evento.target.value as "ofrezco" | "busco")
                  }
                  disabled={mutacionHabilidad.enviando}
                >
                  <MenuItem value="ofrezco">Ofrezco</MenuItem>
                  <MenuItem value="busco">Busco</MenuItem>
                </Select>
              </FormControl>

              <FormControl
                fullWidth
                margin="normal"
                error={Boolean(errorHabilidadCategoria)}
              >
                <InputLabel id="perfil-categoria-label">Categoría</InputLabel>
                <Select
                  labelId="perfil-categoria-label"
                  id="perfil-categoria"
                  label="Categoría"
                  value={categoria}
                  onChange={(evento) => setCategoria(evento.target.value)}
                  disabled={mutacionHabilidad.enviando}
                  SelectDisplayProps={{ id: "perfil-categoria-control" }}
                  aria-describedby={
                    errorHabilidadCategoria
                      ? "perfil-categoria-error"
                      : undefined
                  }
                >
                  {categorias.map((opcion) => (
                    <MenuItem key={opcion} value={opcion}>
                      {opcion}
                    </MenuItem>
                  ))}
                </Select>
                {errorHabilidadCategoria ? (
                  <Typography
                    id="perfil-categoria-error"
                    variant="caption"
                    color="error"
                    sx={{ mt: 0.5 }}
                  >
                    {errorHabilidadCategoria}
                  </Typography>
                ) : null}
              </FormControl>
            </Box>

            <TextField
              id="perfil-habilidad"
              label="Habilidad"
              placeholder="Ej: Clases de Python"
              type="text"
              value={nombreHabilidad}
              onChange={(evento) => setNombreHabilidad(evento.target.value)}
              autoComplete="off"
              error={Boolean(errorHabilidadNombre)}
              helperText={errorHabilidadNombre}
              disabled={mutacionHabilidad.enviando}
              slotProps={{
                htmlInput: { maxLength: 80, spellCheck: false },
              }}
            />

            <TextField
              id="perfil-valor"
              label="Valor aproximado (COP)"
              type="number"
              value={valor}
              onChange={(evento) => setValor(evento.target.value)}
              autoComplete="off"
              error={Boolean(errorHabilidadValor)}
              helperText={errorHabilidadValor}
              disabled={mutacionHabilidad.enviando}
              slotProps={{
                htmlInput: {
                  min: 0,
                  max: 100000000,
                  step: 1,
                  inputMode: "numeric",
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={mutacionHabilidad.enviando}
              sx={{ mt: 1 }}
            >
              {mutacionHabilidad.enviando ? "Agregando…" : "Agregar"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Divider />

      <Stack spacing={2}>
        <ListaHabilidades
          titulo="Habilidades que ofrezco"
          habilidades={datos.ofrezco}
          vacio="Aún no has agregado habilidades que ofreces."
          eliminandoId={eliminandoId}
          onEliminar={(habilidad) => setHabilidadAEliminar(habilidad)}
        />
        <ListaHabilidades
          titulo="Habilidades que busco"
          habilidades={datos.busco}
          vacio="Aún no has agregado habilidades que buscas."
          eliminandoId={eliminandoId}
          onEliminar={(habilidad) => setHabilidadAEliminar(habilidad)}
        />
      </Stack>

      <DialogoConfirmacion
        abierto={habilidadAEliminar !== null}
        titulo="Eliminar habilidad"
        descripcion={
          habilidadAEliminar
            ? `Vas a eliminar “${habilidadAEliminar.nombre}” de tus habilidades. Esta acción no se puede deshacer.`
            : ""
        }
        textoConfirmar="Eliminar"
        textoConfirmando="Eliminando…"
        confirmando={eliminandoId !== null}
        onConfirmar={confirmarEliminar}
        onCancelar={() => setHabilidadAEliminar(null)}
      />
          </Stack>
        );
      }}
    </EstadoAsync>
  );
}
