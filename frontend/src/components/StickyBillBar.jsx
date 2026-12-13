import { Box, Button, Typography } from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCartOutlined";

import { useCart } from "../context/CartContext";
import { money } from "../utils/format";
import useCountUp from "../utils/useCountUp";

/**
 * Phone checkout bar. On a small screen the cart icon lives in the top bar,
 * far from where the thumb is, so once there is something in the bill this
 * slides up over the bottom of the screen the way an ordering app should.
 * Hidden from `md` up, where the top-bar cart is already in easy reach.
 */
export default function StickyBillBar({ onOpen }) {

  const { totalItems, totalAmount } = useCart();
  const animated = useCountUp(totalAmount);

  if (totalItems === 0) return null;

  return (
    <Box
      className="animate-slide-up"
      role="region"
      aria-label="Bill summary"
      sx={{
        display: { xs: "flex", md: "none" },
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (t) => t.zIndex.appBar,
        alignItems: "center",
        gap: 1.5,
        px: 2,
        py: 1.5,
        borderTop: 1,
        borderColor: "rgba(16,185,129,0.35)",
        bgcolor: "rgba(8,13,24,0.94)",
        backdropFilter: "blur(12px)",
        boxShadow: "0 -10px 30px -12px rgba(0,0,0,0.8)"
      }}
    >
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography variant="caption" color="text.secondary" display="block">
          {totalItems} item{totalItems === 1 ? "" : "s"} in your bill
        </Typography>
        <Typography
          variant="h6"
          color="primary.light"
          sx={{ lineHeight: 1.2, fontVariantNumeric: "tabular-nums" }}
        >
          {money(animated)}
        </Typography>
      </Box>

      <Button
        variant="contained"
        startIcon={<ShoppingCartIcon sx={{ fontSize: 19 }} />}
        onClick={onOpen}
        sx={{ flexShrink: 0 }}
      >
        View bill
      </Button>
    </Box>
  );
}
