import { Alert, AlertTitle, Button } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";

/**
 * A failed load should offer a way out, not just state the problem.
 */
export default function ErrorNotice({ message, onRetry, busy = false, sx }) {
  return (
    <Alert
      severity="error"
      sx={{ mb: 3, ...sx }}
      action={
        onRetry && (
          <Button
            color="inherit"
            size="small"
            startIcon={<RefreshIcon sx={{ fontSize: 17 }} />}
            onClick={onRetry}
            disabled={busy}
          >
            {busy ? "Retrying..." : "Retry"}
          </Button>
        )
      }
    >
      <AlertTitle sx={{ mb: 0.25, fontWeight: 700 }}>
        Could not load
      </AlertTitle>
      {message}
    </Alert>
  );
}
