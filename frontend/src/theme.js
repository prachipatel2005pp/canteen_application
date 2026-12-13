import { createTheme } from "@mui/material";

// Deep slate surfaces with an emerald accent — reads as a professional
// operations tool rather than a bright consumer app.
export const BRAND = {
  bg: "#080D18",
  surface: "#111827",
  surfaceRaised: "#161F31",
  border: "rgba(148, 163, 184, 0.16)",
  borderStrong: "rgba(148, 163, 184, 0.28)",
  // soft light slate for browser-autofilled fields — a shade above the input
  // surface so it reads as filled, without the browser's blue
  autofill: "#1D2534"
};

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#10B981",
      light: "#34D399",
      dark: "#047857",
      contrastText: "#04211A"
    },
    secondary: {
      main: "#818CF8",
      contrastText: "#0B1020"
    },
    background: {
      default: BRAND.bg,
      paper: BRAND.surface
    },
    text: {
      primary: "#E8EDF7",
      secondary: "#8FA0BC",
      disabled: "#5C6B85"
    },
    divider: BRAND.border,
    success: { main: "#34D399", contrastText: "#04211A" },
    warning: { main: "#D4A72C", contrastText: "#1A1403" },
    error: { main: "#F0616D", contrastText: "#22060A" },
    info: { main: "#60A5FA", contrastText: "#04121F" },
    action: {
      hover: "rgba(148, 163, 184, 0.08)",
      selected: "rgba(16, 185, 129, 0.14)"
    }
  },

  shape: { borderRadius: 12 },

  typography: {
    fontFamily:
      "'Inter', 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif",
    h4: { fontWeight: 700, letterSpacing: "-0.02em" },
    h5: { fontWeight: 700, letterSpacing: "-0.02em" },
    h6: { fontWeight: 700, letterSpacing: "-0.01em" },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: "none" },
    overline: {
      fontWeight: 700,
      letterSpacing: "0.14em",
      fontSize: "0.68rem"
    }
  },

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: BRAND.bg,
          backgroundImage:
            "radial-gradient(1100px 600px at 12% -10%, rgba(16,185,129,0.10), transparent 60%)," +
            "radial-gradient(900px 500px at 100% 0%, rgba(129,140,248,0.09), transparent 55%)",
          backgroundAttachment: "fixed"
        },
        "*::-webkit-scrollbar": { width: 10, height: 10 },
        "*::-webkit-scrollbar-track": { background: "transparent" },
        "*::-webkit-scrollbar-thumb": {
          background: "rgba(148,163,184,0.24)",
          borderRadius: 8
        },
        "*::-webkit-scrollbar-thumb:hover": {
          background: "rgba(148,163,184,0.4)"
        }
      }
    },

    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
        outlined: { borderColor: BRAND.border }
      }
    },

    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: BRAND.surface,
          border: `1px solid ${BRAND.border}`,
          borderRadius: 16
        }
      }
    },

    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 16,
          transition:
            "background-color .2s, border-color .2s, color .2s, transform .18s",
          // Touch needs a ~44px target. Scoped to coarse pointers, so a
          // mouse-driven desktop keeps its tighter density.
          "@media (pointer: coarse)": { minHeight: 44 }
        },
        sizeSmall: {
          "@media (pointer: coarse)": { minHeight: 40 }
        },
        containedPrimary: {
          "&:hover": { backgroundColor: "#34D399" }
        }
      }
    },

    // shimmer rather than a flat pulse while data loads
    MuiSkeleton: {
      defaultProps: { animation: "wave" },
      styleOverrides: {
        root: { backgroundColor: "rgba(148,163,184,0.09)" }
      }
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(148,163,184,0.06)",
          "& fieldset": { borderColor: BRAND.border },
          "&:hover fieldset": { borderColor: BRAND.borderStrong }
        },
        input: {
          // MUI ships its own dark-mode autofill fill (#266798, a hard blue) on
          // a `.css-xxx:-webkit-autofill` selector, which outranks anything in
          // index.css. Overriding it has to happen here, at the same specificity.
          "&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active":
            {
              WebkitBoxShadow: `0 0 0 100px ${BRAND.autofill} inset`,
              WebkitTextFillColor: "#EEF2FA",
              caretColor: "#EEF2FA",
              borderRadius: "inherit"
            }
        }
      }
    },

    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
        sizeSmall: { height: 24 }
      }
    },

    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: BRAND.border },
        head: {
          color: "#8FA0BC",
          fontWeight: 700,
          fontSize: "0.74rem",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          backgroundColor: "rgba(148,163,184,0.04)"
        }
      }
    },

    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: "background-color .18s, box-shadow .18s",
          "&:last-child td": { borderBottom: 0 },
          // accent rail on the hovered row — only rows opted into `hover`
          "&.MuiTableRow-hover:hover": {
            boxShadow: "inset 3px 0 0 0 #10B981"
          }
        }
      }
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#1F2937",
          border: `1px solid ${BRAND.border}`,
          fontSize: "0.75rem"
        }
      }
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: BRAND.surface,
          border: `1px solid ${BRAND.border}`,
          backgroundImage: "none"
        }
      }
    },

    MuiDialogContent: {
      styleOverrides: {
        root: {
          // MUI zeroes padding-top on the content that follows a DialogTitle,
          // which clips the floating label of a first-row outlined input.
          // Matching that selector's specificity puts the room back.
          ".MuiDialogTitle-root + &": { paddingTop: 10 }
        }
      }
    },

    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          "@media (pointer: coarse)": { minHeight: 44 }
        }
      }
    },

    MuiIconButton: {
      styleOverrides: {
        // A full 44px on touch for small icon buttons too — they're the primary
        // action in table rows and cards, so they shouldn't be the hardest to hit.
        root: {
          "@media (pointer: coarse)": { minWidth: 44, minHeight: 44 }
        },
        sizeSmall: {
          "@media (pointer: coarse)": { minWidth: 44, minHeight: 44 }
        }
      }
    },

    // Inline text links ("Create an account") are only ~18px tall — too small
    // to tap reliably. Give them vertical room on touch only.
    MuiLink: {
      styleOverrides: {
        root: {
          "@media (pointer: coarse)": {
            display: "inline-block",
            paddingBlock: 10
          }
        }
      }
    },

    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 10 }
      }
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: { backgroundColor: "rgba(148,163,184,0.14)" }
      }
    }
  }
});

export default theme;
