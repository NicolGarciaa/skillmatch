import { Alert, AlertTitle, Button, Stack } from "@mui/material";

export function ErrorRecuperable({
  mensaje,
  onReintentar,
  titulo = "No se pudo completar la operación",
}: {
  mensaje: string;
  onReintentar?: () => void;
  titulo?: string;
}) {
  return (
    <Alert
      severity="error"
      action={
        onReintentar ? (
          <Button color="inherit" size="small" onClick={onReintentar}>
            Reintentar
          </Button>
        ) : undefined
      }
    >
      <AlertTitle>{titulo}</AlertTitle>
      <Stack spacing={0.5}>
        <span>{mensaje}</span>
      </Stack>
    </Alert>
  );
}
