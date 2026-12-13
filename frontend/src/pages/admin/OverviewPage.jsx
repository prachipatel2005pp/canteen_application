import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  LinearProgress,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme
} from "@mui/material";
import FastfoodIcon from "@mui/icons-material/Fastfood";
import ReceiptIcon from "@mui/icons-material/ReceiptLong";
import SavingsIcon from "@mui/icons-material/Savings";
import ScheduleIcon from "@mui/icons-material/Schedule";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

import PageHeader from "../../components/PageHeader";
import ErrorNotice from "../../components/ErrorNotice";
import StatCard from "../../components/StatCard";
import SpotlightCard from "../../components/SpotlightCard";
import StatusChip from "../../components/StatusChip";
import EmptyState from "../../components/EmptyState";
import { apiError } from "../../services/api";
import { fetchFoodItems } from "../../services/food";
import { fetchOrders } from "../../services/orders";
import { itemSummary, money, timeAgo } from "../../utils/format";

export default function OverviewPage() {

  const navigate = useNavigate();

  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down("md"));

  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [foodData, orderData] = await Promise.all([
          fetchFoodItems(),
          fetchOrders()
        ]);

        if (!active) return;

        setItems(foodData);
        setOrders(orderData);
        setError("");
      } catch (err) {
        if (active) setError(apiError(err, "Could not load the dashboard"));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const revenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total_amount, 0);

  const pending = orders.filter((o) => o.status === "Pending").length;
  const unavailable = items.filter((i) => !i.available).length;

  const byCategory = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});

  const recent = orders.slice(0, 5);

  if (loading) {
    return (
      <Box>
        <PageHeader title="Overview" subtitle="Loading canteen activity..." />

        <Box
          sx={{
            display: "grid",
            gap: 2.5,
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(4, 1fr)"
            }
          }}
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent>
                <Skeleton width="50%" />
                <Skeleton width="35%" height={40} />
              </CardContent>
            </Card>
          ))}
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Overview"
        subtitle="Canteen activity at a glance."
      />

      {error && (
        <ErrorNotice message={error} onRetry={() => window.location.reload()} />
      )}

      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)"
          },
          mb: 3
        }}
      >
        <StatCard
          index={0}
          label="Menu items"
          countTo={items.length}
          hint={
            unavailable
              ? `${unavailable} marked unavailable`
              : "All items available"
          }
          icon={FastfoodIcon}
        />

        <StatCard
          index={1}
          label="Total orders"
          countTo={orders.length}
          hint="All time"
          tone="secondary"
          icon={ReceiptIcon}
        />

        <StatCard
          index={2}
          label="Revenue"
          countTo={revenue}
          format={money}
          hint="Cancelled orders excluded"
          tone="success"
          icon={SavingsIcon}
        />

        <StatCard
          index={3}
          label="Pending"
          countTo={pending}
          hint={pending ? "Needs attention" : "Nothing waiting"}
          tone="warning"
          icon={ScheduleIcon}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: { xs: "1fr", lg: "1.6fr 1fr" },
          alignItems: "start"
        }}
      >
        {/* recent orders */}
        <SpotlightCard glow={{ size: 460 }}>
          <Box
            sx={{
              px: 2.5,
              py: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2
            }}
          >
            <Typography variant="subtitle1" fontWeight={700}>
              Recent orders
            </Typography>

            <Button
              size="small"
              color="inherit"
              endIcon={<ChevronRightIcon />}
              onClick={() => navigate("/admin/orders")}
              sx={{ color: "text.secondary" }}
            >
              View all
            </Button>
          </Box>

          <Divider />

          {recent.length === 0 ? (
            <EmptyState
              dense
              icon={ReceiptIcon}
              title="No orders yet"
              description="Orders placed by staff will appear here."
            />
          ) : compact ? (
            <Stack divider={<Divider />}>
              {recent.map((order) => (
                <Box
                  key={order.id}
                  sx={{
                    p: 2,
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 1.5
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {order.name || order.user_id}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                    >
                      {timeAgo(order.order_date)}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.disabled"
                      sx={{
                        display: "block",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}
                    >
                      {itemSummary(order.items)}
                    </Typography>
                  </Box>

                  <Box sx={{ textAlign: "right", flexShrink: 0 }}>
                    <Typography variant="body2" fontWeight={700}>
                      {money(order.total_amount)}
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <StatusChip status={order.status} />
                    </Box>
                  </Box>
                </Box>
              ))}
            </Stack>
          ) : (
            <Box sx={{ overflowX: "auto" }}>
              <Table size="small" sx={{ minWidth: 520 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell>Items</TableCell>
                    <TableCell align="right">Total</TableCell>
                    <TableCell align="center">Status</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {recent.map((order) => (
                    <TableRow key={order.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {order.name || order.user_id}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {timeAgo(order.order_date)}
                        </Typography>
                      </TableCell>

                      <TableCell
                        sx={{
                          maxWidth: 240,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          color: "text.secondary"
                        }}
                      >
                        {itemSummary(order.items)}
                      </TableCell>

                      <TableCell align="right">
                        {money(order.total_amount)}
                      </TableCell>

                      <TableCell align="center">
                        <StatusChip status={order.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </SpotlightCard>

        {/* category mix */}
        <SpotlightCard glow={{ size: 380 }}>
          <Box sx={{ px: 2.5, py: 2 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              Menu by category
            </Typography>
          </Box>

          <Divider />

          <CardContent sx={{ p: 2.5 }}>
            {items.length === 0 ? (
              <EmptyState
                dense
                icon={FastfoodIcon}
                title="No items yet"
                description="Add your first food item to get started."
                action={
                  <Button
                    variant="contained"
                    onClick={() => navigate("/admin/items")}
                  >
                    Manage items
                  </Button>
                }
              />
            ) : (
              <Stack spacing={2.25}>
                {Object.entries(byCategory)
                  .sort((a, b) => b[1] - a[1])
                  .map(([name, count]) => (
                    <Box
                      key={name}
                      sx={{
                        p: 1,
                        mx: -1,
                        borderRadius: 2,
                        transition: "background-color .2s",
                        "&:hover": { bgcolor: "rgba(148,163,184,0.06)" },
                        "&:hover .cat-count": {
                          bgcolor: "rgba(16,185,129,0.22)",
                          color: "primary.light"
                        },
                        "&:hover .cat-bar .MuiLinearProgress-bar": {
                          filter: "brightness(1.25)"
                        }
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 0.75
                        }}
                      >
                        <Typography variant="body2">{name}</Typography>
                        <Chip
                          size="small"
                          className="cat-count"
                          label={count}
                          sx={{
                            bgcolor: "rgba(148,163,184,0.12)",
                            transition: "background-color .2s, color .2s"
                          }}
                        />
                      </Box>

                      <LinearProgress
                        variant="determinate"
                        className="cat-bar"
                        value={(count / items.length) * 100}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          "& .MuiLinearProgress-bar": {
                            transition: "filter .2s, transform .4s"
                          }
                        }}
                      />
                    </Box>
                  ))}
              </Stack>
            )}
          </CardContent>
        </SpotlightCard>
      </Box>
    </Box>
  );
}
