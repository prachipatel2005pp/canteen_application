import { createContext, useCallback, useContext, useState } from "react";
import { Alert, Snackbar, useMediaQuery, useTheme } from "@mui/material";

const ToastContext = createContext(null);

export default function ToastProvider({ children }) {

  const [toast, setToast] = useState(null);

  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down("md"));

  const notify = useCallback((message, severity = "success") => {
    setToast({ message, severity, key: Date.now() });
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}

      <Snackbar
        key={toast?.key}
        open={Boolean(toast)}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        // On phones the bottom edge belongs to the sticky bill bar — a toast
        // there sits on top of the "View bill" button and swallows taps, so
        // notifications come down from the top instead.
        anchorOrigin={
          compact
            ? { vertical: "top", horizontal: "center" }
            : { vertical: "bottom", horizontal: "right" }
        }
        sx={{
          // clear the app bar on mobile
          ...(compact ? { top: { xs: 76 } } : null)
        }}
      >
        {toast ? (
          <Alert
            severity={toast.severity}
            variant="filled"
            onClose={() => setToast(null)}
            sx={{ minWidth: 260, boxShadow: 6 }}
          >
            {toast.message}
          </Alert>
        ) : null}
      </Snackbar>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
