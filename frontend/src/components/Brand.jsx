import { Box, Typography } from "@mui/material";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";

/**
 * The product lockup: "Canteen / MANAGEMENT SYSTEM".
 * Shared by the sidebar and both auth screens so the name lives in one place.
 */
export default function Brand({ size = 36, stacked = true }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        minWidth: 0,
        "&:hover .brand-mark": {
          transform: "rotate(-8deg) scale(1.06)"
        }
      }}
    >
      <Box
        className="brand-mark"
        sx={{
          width: size,
          height: size,
          flexShrink: 0,
          borderRadius: 2,
          display: "grid",
          placeItems: "center",
          background: "linear-gradient(135deg, #10B981 0%, #047857 100%)",
          color: "#04211A",
          transition: "transform .35s cubic-bezier(.34,1.56,.64,1)"
        }}
      >
        <RestaurantMenuIcon sx={{ fontSize: size * 0.56 }} />
      </Box>

      {stacked ? (
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={800} noWrap sx={{ lineHeight: 1.15 }}>
            Canteen
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ letterSpacing: "0.06em" }}
          >
            MANAGEMENT SYSTEM
          </Typography>
        </Box>
      ) : (
        // minWidth:0 lets this shrink; without it the nowrap text sets the
        // flex item's min-content width and pushes the layout wider than 320px
        <Typography fontWeight={800} noWrap sx={{ minWidth: 0 }}>
          Canteen Management System
        </Typography>
      )}
    </Box>
  );
}
