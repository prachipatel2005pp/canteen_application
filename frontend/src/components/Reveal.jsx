import { Box } from "@mui/material";

/**
 * Fades and lifts its children in. `index` staggers a grid or list so items
 * arrive in sequence instead of all at once.
 */
export default function Reveal({
  children,
  index = 0,
  step = 45,
  maxDelay = 420,
  sx
}) {
  const delay = Math.min(index * step, maxDelay);

  return (
    <Box
      className="animate-fade-up"
      sx={{ animationDelay: `${delay}ms`, ...sx }}
    >
      {children}
    </Box>
  );
}
