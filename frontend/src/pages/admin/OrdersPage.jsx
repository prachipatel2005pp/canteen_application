import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import RefreshIcon from "@mui/icons-material/Refresh";
import ReceiptIcon from "@mui/icons-material/ReceiptLong";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";

import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";
import SpotlightCard from "../../components/SpotlightCard";
import StatusChip from "../../components/StatusChip";
import ConfirmDialog from "../../components/ConfirmDialog";
import ErrorNotice from "../../components/ErrorNotice";
import { apiError } from "../../services/api";
import {
  deleteOrder,
  fetchOrders,
  updateOrderStatus
} from "../../services/orders";
import { useToast } from "../../context/ToastContext";
import { dateTime, itemSummary, money, totalUnits } from "../../utils/format";
import useDebounced from "../../utils/useDebounced";

const STATUSES = ["Pending", "Completed", "Cancelled"];
const ALL = "All";

export default function OrdersPage() {

  const { notify } = useToast();

  const theme = useTheme();
  // below `md` a six-column table can't be read without sideways scrolling
  const compact = useMediaQuery(theme.breakpoints.down("md"));

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [updatingId, setUpdatingId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const debouncedSearch = useDebounced(search, 180);

  const reload = async () => {
    setOrders(await fetchOrders());
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const data = await fetchOrders();
        if (!active) return;
        setOrders(data);
        setError("");
      } catch (err) {
        if (active) setError(apiError(err, "Could not load orders"));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await reload();
    } catch (err) {
      notify(apiError(err, "Could not refresh"), "error");
    } finally {
      setRefreshing(false);
    }
  };

  const counts = useMemo(() => {
    const base = { [ALL]: orders.length };

    STATUSES.forEach((s) => {
      base[s] = orders.filter((o) => o.status === s).length;
    });

    return base;
  }, [orders]);

  const visible = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === ALL || order.status === statusFilter;

      const matchesTerm =
        !term ||
        (order.name || "").toLowerCase().includes(term) ||
        (order.user_id || "").toLowerCase().includes(term) ||
        itemSummary(order.items).toLowerCase().includes(term);

      return matchesStatus && matchesTerm;
    });
  }, [orders, debouncedSearch, statusFilter]);

  // Never leave the user stranded on a page that no longer exists.
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, statusFilter]);

  const paged = useMemo(
    () => visible.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [visible, page, rowsPerPage]
  );

  const handleDelete = async () => {
    setDeleting(true);

    try {
      await deleteOrder(pendingDelete.id);
      notify(
        `Order #${pendingDelete.id.slice(-6).toUpperCase()} deleted`,
        "info"
      );
      setPendingDelete(null);
      await reload();
    } catch (err) {
      notify(apiError(err, "Could not delete the order"), "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (order, status) => {
    setUpdatingId(order.id);

    try {
      await updateOrderStatus(order.id, status);
      notify(
        `Order #${order.id.slice(-6).toUpperCase()} marked ${status}`,
        status === "Cancelled" ? "warning" : "success"
      );
      await reload();
    } catch (err) {
      notify(apiError(err, "Could not update the order"), "error");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Orders"
        subtitle="Every order placed in the canteen, newest first."
        action={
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
        }
      />

      {error && (
        <ErrorNotice
          message={error}
          busy={refreshing}
          onRetry={handleRefresh}
        />
      )}

      <SpotlightCard glow={{ size: 520 }}>
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap"
          }}
        >
          <Tabs
            value={statusFilter}
            onChange={(_, value) => setStatusFilter(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ minHeight: 40, "& .MuiTab-root": { minHeight: 40 } }}
          >
            {[ALL, ...STATUSES].map((s) => (
              <Tab key={s} value={s} label={`${s} (${counts[s] ?? 0})`} />
            ))}
          </Tabs>

          <TextField
            size="small"
            placeholder="Search user or item"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: { xs: "100%", sm: 280 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 19 }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                    >
                      <CloseIcon sx={{ fontSize: 17 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null
              }
            }}
          />
        </Box>

        {loading ? (
          <Box sx={{ p: 2 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} height={56} />
            ))}
          </Box>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={ReceiptIcon}
            title={
              orders.length === 0 ? "No orders yet" : "No matching orders"
            }
            description={
              orders.length === 0
                ? "Orders placed by staff from the menu will appear here."
                : "Try a different search term or status filter."
            }
            action={
              orders.length > 0 && (
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter(ALL);
                  }}
                  sx={{ borderColor: "divider" }}
                >
                  Clear filters
                </Button>
              )
            }
          />
        ) : compact ? (
          /* Phones get stacked cards — a six-column table would mean scrolling
             sideways to read a single order. */
          <Stack divider={<Divider />}>
            {paged.map((order, i) => (
              <Box
                key={order.id}
                className="animate-fade-up"
                sx={{ p: 2, animationDelay: `${Math.min(i * 28, 300)}ms` }}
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
                    <Typography variant="body2" fontWeight={700}>
                      #{order.id.slice(-6).toUpperCase()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {dateTime(order.order_date)}
                    </Typography>
                  </Box>

                  <Typography fontWeight={700} sx={{ whiteSpace: "nowrap" }}>
                    {money(order.total_amount)}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    mt: 1.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25
                  }}
                >
                  <Avatar
                    sx={{
                      width: 30,
                      height: 30,
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      bgcolor: "rgba(129,140,248,0.18)",
                      color: "secondary.main"
                    }}
                  >
                    {(order.name || order.user_id || "?").charAt(0).toUpperCase()}
                  </Avatar>

                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {order.name || order.user_id}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      noWrap
                      display="block"
                    >
                      {order.user_id}
                    </Typography>
                  </Box>
                </Box>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1.25 }}
                >
                  {itemSummary(order.items)}
                </Typography>
                <Typography variant="caption" color="text.disabled">
                  {totalUnits(order.items)} unit
                  {totalUnits(order.items) === 1 ? "" : "s"}
                </Typography>

                <Box
                  sx={{
                    mt: 1.75,
                    display: "flex",
                    alignItems: "center",
                    gap: 1
                  }}
                >
                  <TextField
                    select
                    size="small"
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={(e) => handleStatusChange(order, e.target.value)}
                    sx={{
                      flexGrow: 1,
                      "& .MuiOutlinedInput-root": { bgcolor: "transparent" },
                      "& fieldset": { borderColor: "divider" }
                    }}
                    slotProps={{
                      select: {
                        renderValue: (value) => <StatusChip status={value} />,
                        "aria-label": `Change status of order ${order.id.slice(-6)}`
                      }
                    }}
                  >
                    {STATUSES.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </TextField>

                  <Tooltip title="Delete this order record">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setPendingDelete(order)}
                      aria-label={`Delete order ${order.id.slice(-6)}`}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            ))}
          </Stack>
        ) : (
          <Box sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Order</TableCell>
                  <TableCell>User</TableCell>
                  <TableCell>Items</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {paged.map((order, i) => (
                  <TableRow
                    key={order.id}
                    hover
                    className="animate-fade-up"
                    sx={{ animationDelay: `${Math.min(i * 28, 300)}ms` }}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight={700}>
                        #{order.id.slice(-6).toUpperCase()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {dateTime(order.order_date)}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5
                        }}
                      >
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            bgcolor: "rgba(129,140,248,0.18)",
                            color: "secondary.main"
                          }}
                        >
                          {(order.name || order.user_id || "?")
                            .charAt(0)
                            .toUpperCase()}
                        </Avatar>

                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {order.name || order.user_id}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            noWrap
                            display="block"
                          >
                            {order.user_id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ maxWidth: 280 }}>
                      <Tooltip title={itemSummary(order.items)}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {itemSummary(order.items)}
                        </Typography>
                      </Tooltip>

                      <Typography variant="caption" color="text.disabled">
                        {totalUnits(order.items)} unit
                        {totalUnits(order.items) === 1 ? "" : "s"}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography fontWeight={700}>
                        {money(order.total_amount)}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      {/* one control: the chip itself opens the status menu */}
                      <TextField
                        select
                        size="small"
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(order, e.target.value)
                        }
                        sx={{
                          minWidth: 148,
                          "& .MuiOutlinedInput-root": {
                            bgcolor: "transparent"
                          },
                          "& fieldset": { borderColor: "divider" }
                        }}
                        slotProps={{
                          select: {
                            renderValue: (value) => (
                              <StatusChip status={value} />
                            ),
                            "aria-label": `Change status of order ${order.id.slice(-6)}`
                          }
                        }}
                      >
                        {STATUSES.map((s) => (
                          <MenuItem key={s} value={s}>
                            {s}
                          </MenuItem>
                        ))}
                      </TextField>
                    </TableCell>

                    <TableCell align="right">
                      <Tooltip title="Delete this order record">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setPendingDelete(order)}
                          aria-label={`Delete order ${order.id.slice(-6)}`}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}

        {!loading && visible.length > 0 && (
          <TablePagination
            component="div"
            count={visible.length}
            page={page}
            onPageChange={(_, next) => setPage(next)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 25, 50]}
            sx={{ borderTop: 1, borderColor: "divider" }}
          />
        )}
      </SpotlightCard>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this order?"
        message={
          pendingDelete
            ? `Order #${pendingDelete.id.slice(-6).toUpperCase()} by ${
                pendingDelete.name || pendingDelete.user_id
              } will be removed permanently. To keep the record instead, set its status to Cancelled.`
            : ""
        }
        confirmLabel="Delete"
        confirmColor="error"
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setPendingDelete(null)}
      />
    </Box>
  );
}
