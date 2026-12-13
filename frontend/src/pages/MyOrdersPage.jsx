import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Skeleton,
  Stack,
  Tooltip,
  Typography
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import ReceiptIcon from "@mui/icons-material/ReceiptLong";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import SavingsIcon from "@mui/icons-material/Savings";
import ScheduleIcon from "@mui/icons-material/Schedule";
import ReplayIcon from "@mui/icons-material/Replay";
import CancelIcon from "@mui/icons-material/Cancel";

import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import StatCard from "../components/StatCard";
import StatusChip from "../components/StatusChip";
import ConfirmDialog from "../components/ConfirmDialog";
import ErrorNotice from "../components/ErrorNotice";
import SpotlightCard from "../components/SpotlightCard";
import { apiError } from "../services/api";
import { cancelOrder, fetchOrders } from "../services/orders";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { TIMES, dateTime, money, timeAgo, totalUnits } from "../utils/format";

export default function MyOrdersPage() {

  const navigate = useNavigate();
  const { addItem } = useCart();
  const { notify } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      setOrders(await fetchOrders());
      setError("");
    } catch (err) {
      setError(apiError(err, "Could not load your orders"));
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  /** Drop a past order's lines back into the bill and go to the menu. */
  const handleReorder = (order) => {
    order.items.forEach((line) =>
      addItem(
        {
          id: line.item_id,
          item_name: line.item_name,
          price: line.price
        },
        line.quantity
      )
    );

    notify("Added to your bill. Review and place the order.");
    navigate("/dashboard");
  };

  const handleCancel = async () => {
    setCancelling(true);

    try {
      await cancelOrder(pendingCancel.id);
      notify(
        `Order #${pendingCancel.id.slice(-6).toUpperCase()} cancelled`,
        "info"
      );
      setPendingCancel(null);
      await load();
    } catch (err) {
      notify(apiError(err, "Could not cancel the order"), "error");
    } finally {
      setCancelling(false);
    }
  };

  const spend = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total_amount, 0);

  const pending = orders.filter((o) => o.status === "Pending").length;

  return (
    <Box>
      <PageHeader
        title="My Orders"
        subtitle="Every order you have placed, newest first."
        action={
          <Tooltip title="Refresh">
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<RefreshIcon sx={{ fontSize: 18 }} />}
              onClick={handleRefresh}
              disabled={refreshing || loading}
              sx={{ borderColor: "divider" }}
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </Button>
          </Tooltip>
        }
      />

      {error && (
        <ErrorNotice
          message={error}
          busy={refreshing}
          onRetry={handleRefresh}
        />
      )}

      {!loading && orders.length > 0 && (
        <Box
          sx={{
            display: "grid",
            gap: 2.5,
            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
            mb: 3
          }}
        >
          <StatCard
            index={0}
            label="Orders placed"
            countTo={orders.length}
            icon={ReceiptIcon}
          />
          <StatCard
            index={1}
            label="Total spend"
            countTo={spend}
            format={money}
            hint="Cancelled orders excluded"
            tone="success"
            icon={SavingsIcon}
          />
          <StatCard
            index={2}
            label="Awaiting pickup"
            countTo={pending}
            hint={pending ? "Being prepared" : "Nothing waiting"}
            tone="warning"
            icon={ScheduleIcon}
          />
        </Box>
      )}

      {loading ? (
        <Stack spacing={2}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent>
                <Skeleton width="30%" />
                <Skeleton width="60%" />
                <Skeleton width="20%" />
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : orders.length === 0 ? (
        <Card>
          <EmptyState
            icon={ReceiptIcon}
            title="No orders yet"
            description="Once you place an order from the menu it will show up here with its status."
            action={
              <Button
                variant="contained"
                startIcon={<RestaurantMenuIcon />}
                onClick={() => navigate("/dashboard")}
              >
                Browse the menu
              </Button>
            }
          />
        </Card>
      ) : (
        <Stack spacing={2}>
          {orders.map((order, i) => (
            <SpotlightCard
              key={order.id}
              className="animate-fade-up"
              glow={{ size: 420 }}
              hover="lift"
              sx={{ animationDelay: `${Math.min(i * 60, 360)}ms` }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 2,
                    flexWrap: "wrap"
                  }}
                >
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                      Order #{order.id.slice(-6).toUpperCase()}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      {dateTime(order.order_date)} · {timeAgo(order.order_date)}
                    </Typography>
                  </Box>

                  <StatusChip status={order.status} />
                </Box>

                <Divider sx={{ my: 2 }} />

                <Stack spacing={0.75}>
                  {order.items.map((line) => (
                    <Box
                      key={line.item_id + line.item_name}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 2
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {line.item_name}
                        <Box
                          component="span"
                          sx={{ color: "text.disabled", ml: 0.75 }}
                        >
                          {TIMES} {line.quantity}
                        </Box>
                      </Typography>

                      <Typography variant="body2" sx={{ whiteSpace: "nowrap" }}>
                        {money(line.price * line.quantity)}
                      </Typography>
                    </Box>
                  ))}
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    flexWrap: "wrap"
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {totalUnits(order.items)} item
                    {totalUnits(order.items) === 1 ? "" : "s"}
                  </Typography>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      flexWrap: "wrap"
                    }}
                  >
                    {order.status === "Pending" && (
                      <Button
                        size="small"
                        variant="outlined"
                        color="inherit"
                        startIcon={<CancelIcon sx={{ fontSize: 17 }} />}
                        onClick={() => setPendingCancel(order)}
                        sx={{
                          borderColor: "divider",
                          color: "text.secondary",
                          transition:
                            "transform .18s, border-color .2s, color .2s",
                          "&:hover": {
                            transform: "translateY(-2px)",
                            borderColor: "error.main",
                            color: "error.main"
                          },
                          "&:active": { transform: "scale(.95)" }
                        }}
                      >
                        Cancel
                      </Button>
                    )}

                    <Button
                      size="small"
                      variant="outlined"
                      color="inherit"
                      startIcon={<ReplayIcon sx={{ fontSize: 17 }} />}
                      onClick={() => handleReorder(order)}
                      sx={{
                        borderColor: "divider",
                        color: "text.secondary",
                        transition: "transform .18s, border-color .2s, color .2s",
                        "&:hover": {
                          transform: "translateY(-2px)",
                          borderColor: "primary.main",
                          color: "primary.light"
                        },
                        "&:active": { transform: "scale(.95)" }
                      }}
                    >
                      Reorder
                    </Button>

                    <Typography
                      variant="h6"
                      color="primary.light"
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {money(order.total_amount)}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </SpotlightCard>
          ))}
        </Stack>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel this order?"
        message={
          pendingCancel
            ? `Order #${pendingCancel.id.slice(-6).toUpperCase()} for ${money(
                pendingCancel.total_amount
              )} will be cancelled. This cannot be undone.`
            : ""
        }
        confirmLabel="Cancel order"
        confirmColor="error"
        busy={cancelling}
        onConfirm={handleCancel}
        onClose={() => setPendingCancel(null)}
      />
    </Box>
  );
}
