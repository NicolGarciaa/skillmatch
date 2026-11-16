import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { useId, type ReactNode } from "react";

/**
 * Diálogo modal para confirmar acciones destructivas o irreversibles.
 *
 * El foco inicial queda en "Cancelar" para que pulsar Enter o Espacio no
 * ejecute la acción por accidente; Escape y el clic fuera también cancelan.
 */
export function DialogoConfirmacion({
  abierto,
  titulo,
  descripcion,
  textoConfirmar,
  textoConfirmando = "Procesando…",
  colorConfirmar = "error",
  confirmando = false,
  onConfirmar,
  onCancelar,
}: {
  abierto: boolean;
  titulo: string;
  descripcion: ReactNode;
  textoConfirmar: string;
  textoConfirmando?: string;
  colorConfirmar?: "error" | "primary" | "success";
  confirmando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  const idTitulo = useId();
  const idDescripcion = useId();

  const cancelar = () => {
    if (confirmando) return;
    onCancelar();
  };

  return (
    <Dialog
      open={abierto}
      onClose={cancelar}
      aria-labelledby={idTitulo}
      aria-describedby={idDescripcion}
    >
      <DialogTitle id={idTitulo}>{titulo}</DialogTitle>
      <DialogContent>
        <DialogContentText id={idDescripcion}>{descripcion}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button autoFocus onClick={cancelar} disabled={confirmando}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          color={colorConfirmar}
          onClick={onConfirmar}
          disabled={confirmando}
        >
          {confirmando ? textoConfirmando : textoConfirmar}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
