import {
  Alert,
  AlertTitle,
  Button,
  Stack,
  Typography,
} from "@mui/material";
import {
  Component,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";

interface Props {
  children: ReactNode;
  /** Valor que, al cambiar, reinicia la barrera (por ejemplo, `pathname`). */
  reinicio?: unknown;
  /** La barrera global añade una recarga completa como último recurso. */
  global?: boolean;
}

interface State {
  error: Error | null;
}

/**
 * Captura errores de renderizado y muestra una recuperación sin trazas.
 * React no ofrece barreras funcionales: esta clase es la única opción.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("Error de renderizado", error, info.componentStack);
    }
  }

  componentDidUpdate(previo: Props) {
    if (previo.reinicio !== this.props.reinicio && this.state.error) {
      this.setState({ error: null });
    }
  }

  private reintentar = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <Alert severity="error" role="alert">
        <AlertTitle>Algo salió mal</AlertTitle>
        <Stack spacing={2}>
          <Typography>
            No se pudo mostrar esta sección. Puedes reintentar o volver al
            inicio.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button variant="contained" color="error" onClick={this.reintentar}>
              Reintentar
            </Button>
            <Button component={RouterLink} to="/" color="inherit">
              Volver al inicio
            </Button>
            {this.props.global ? (
              <Button color="inherit" onClick={() => window.location.reload()}>
                Recargar la aplicación
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Alert>
    );
  }
}

/**
 * Barrera ligada a la ruta actual: navegar a otra página reinicia el error.
 * Debe montarse dentro del router para leer `pathname`.
 */
export function LimiteErrores({
  children,
  global = false,
}: {
  children: ReactNode;
  global?: boolean;
}) {
  const ubicacion = useLocation();
  return (
    <ErrorBoundary reinicio={ubicacion.pathname} global={global}>
      {children}
    </ErrorBoundary>
  );
}
