import { useState } from "react";
import {
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Tooltip,
  Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import CloseIcon from "@mui/icons-material/Close";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCartOutlined";
import ReceiptIcon from "@mui/icons-material/ReceiptLong";

import EmptyState from "./EmptyState";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { apiError } from "../services/api";
import { placeOrder } from "../services/orders";
import { money } from "../utils/format";
import useCountUp from "../utils/useCountUp";

export default function CartDrawer({ open, onClose, onOrderPlaced }) {

  const {
    lines,
    changeQuantity,
    removeItem,
    clearCart,
    totalAmount,
    totalItems
  } = useCart();

  const { notify } = useToast();
  const [placing, setPlacing] = useState(false);

  const animatedTotal = useCountUp(totalAmount);

  const handlePlaceOrder = async () => {
    setPlacing(true);

    try {
      const order = await placeOrder(lines);
      clearCart();
      notify(`Order placed · ${money(order.total_amount)}`, "success");
      onClose();
      onOrderPlaced?.(order);
    } catch (err) {
      notify(apiError(err, "Could not place the order"), "error");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100%", sm: 400 },
            borderLeft: 1,
            borderColor: "divider"
          }
        }
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>

        {/* header */}
        <Box
          sx={{
            px: 2.5,
            py: 2,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            borderBottom: 1,
            borderColor: "divider"
          }}
        >
          <ReceiptIcon color="primary" />

          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              Your Bill
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {totalItems === 0
                ? "No items yet"
                : `${totalItems} item${totalItems > 1 ? "s" : ""}`}
            </Typography>
          </Box>

          <IconButton onClick={onClose} size="small" aria-label="Close bill">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* lines */}
        <Box sx={{ flexGrow: 1, overflowY: "auto", px: 2.5 }}>
          {lines.length === 0 ? (
            <EmptyState
              icon={ShoppingCartIcon}
              title="Your bill is empty"
              description="Browse the menu and press Add on anything you would like to order."
            />
          ) : (
            <Stack divider={<Divider />} sx={{ py: 1 }}>
              {lines.map((line, i) => (
                <Box
                  key={line.item_id}
                  className="animate-fade-up"
                  sx={{ py: 1.75, animationDelay: `${i * 50}ms` }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 1
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography fontWeight={600} noWrap>
                        {line.item_name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {money(line.price)} each
                      </Typography>
                    </Box>

                    <Typography fontWeight={700} sx={{ whiteSpace: "nowrap" }}>
                      {money(line.price * line.quantity)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      mt: 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 2
                      }}
                    >
                      <IconButton
                        size="small"
                        onClick={() => changeQuantity(line.item_id, -1)}
                        aria-label={`Reduce ${line.item_name}`}
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>

                      <Typography
                        key={line.quantity}
                        className="animate-pop"
                        sx={{
                          minWidth: 28,
                          textAlign: "center",
                          fontWeight: 700,
                          fontVariantNumeric: "tabular-nums"
                        }}
                      >
                        {line.quantity}
                      </Typography>

                      <IconButton
                        size="small"
                        onClick={() => changeQuantity(line.item_id, 1)}
                        aria-label={`Add another ${line.item_name}`}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    <Box sx={{ flexGrow: 1 }} />

                    <Tooltip title="Remove from bill">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeItem(line.item_id)}
                        aria-label={`Remove ${line.item_name}`}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              ))}
            </Stack>
          )}
        </Box>

        {/* footer */}
        {lines.length > 0 && (
          <Box
            sx={{
              px: 2.5,
              py: 2.5,
              borderTop: 1,
              borderColor: "divider",
              bgcolor: "rgba(148,163,184,0.04)"
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                mb: 2
              }}
            >
              <Typography variant="subtitle2" color="text.secondary">
                Total Amount
              </Typography>

              <Typography
                variant="h5"
                color="primary.light"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                {money(animatedTotal)}
              </Typography>
            </Box>

            <Stack spacing={1}>
              <Button
                fullWidth
                size="large"
                variant="contained"
                disabled={placing}
                onClick={handlePlaceOrder}
              >
                {placing ? "Placing order..." : "Place Order"}
              </Button>

              <Button
                fullWidth
                color="inherit"
                onClick={clearCart}
                disabled={placing}
              >
                Clear bill
              </Button>
            </Stack>
          </Box>
        )}
      </Box>
    </Drawer>
  );
}
