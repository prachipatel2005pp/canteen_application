import { Box, CardContent, Typography } from "@mui/material";
import SpotlightCard from "./SpotlightCard";
import useCountUp from "../utils/useCountUp";

/**
 * Stat tile. Pass `countTo` (a number) plus an optional `format` to have the
 * figure roll up, or `value` for anything already formatted.
 */
export default function StatCard({
  label,
  value,
  countTo,
  format,
  hint,
  icon: Icon,
  tone = "primary",
  index = 0
}) {

  const animated = useCountUp(countTo ?? 0);

  const shown =
    countTo === undefined
      ? value
      : format
        ? format(animated)
        : Math.round(animated).toLocaleString("en-IN");

  return (
    <SpotlightCard
      className="animate-fade-up"
      glow={{ size: 260 }}
      hover="lift"
      sx={{
        animationDelay: `${index * 70}ms`,
        "&:hover .stat-icon": { transform: "scale(1.1) rotate(-6deg)" }
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 2
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="overline"
              color="text.secondary"
              display="block"
            >
              {label}
            </Typography>

            <Typography
              variant="h4"
              sx={{
                mt: 0.5,
                lineHeight: 1.15,
                fontVariantNumeric: "tabular-nums"
              }}
            >
              {shown}
            </Typography>

            {hint && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 0.75, display: "block" }}
              >
                {hint}
              </Typography>
            )}
          </Box>

          {Icon && (
            <Box
              className="stat-icon"
              sx={{
                flexShrink: 0,
                width: 44,
                height: 44,
                borderRadius: 2.5,
                display: "grid",
                placeItems: "center",
                bgcolor: (t) => `${t.palette[tone].main}1C`,
                color: `${tone}.main`,
                transition: "transform .3s cubic-bezier(.34,1.56,.64,1)"
              }}
            >
              <Icon sx={{ fontSize: 22 }} />
            </Box>
          )}
        </Box>
      </CardContent>
    </SpotlightCard>
  );
}
