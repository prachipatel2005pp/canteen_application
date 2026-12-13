import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Dialog,
  Divider,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import FastfoodIcon from "@mui/icons-material/Fastfood";

import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";
import SpotlightCard from "../../components/SpotlightCard";
import ConfirmDialog from "../../components/ConfirmDialog";
import ErrorNotice from "../../components/ErrorNotice";
import FoodImage from "../../components/FoodImage";
import useDebounced from "../../utils/useDebounced";
import { apiError } from "../../services/api";
import {
  createFoodItem,
  deleteFoodItem,
  fetchFoodItems,
  updateFoodItem
} from "../../services/food";
import { useToast } from "../../context/ToastContext";
import { RUPEE, money } from "../../utils/format";

const CATEGORIES = ["Meals", "Snacks", "Beverages", "Desserts"];

const EMPTY_FORM = {
  item_name: "",
  price: "",
  category: "Meals",
  description: "",
  image: "",
  available: true
};

export default function FoodItemsPage() {

  const { notify } = useToast();

  const theme = useTheme();
  // below `md` a five-column table can't be read without sideways scrolling
  const compact = useMediaQuery(theme.breakpoints.down("md"));

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [orderBy, setOrderBy] = useState("item_name");
  const [order, setOrder] = useState("asc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [retrying, setRetrying] = useState(false);

  const debouncedSearch = useDebounced(search, 180);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const reload = async () => {
    setItems(await fetchFoodItems());
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const data = await fetchFoodItems();
        // A response that lands after this effect was torn down must not
        // overwrite what the current one already put on screen.
        if (!active) return;
        setItems(data);
        setError("");
      } catch (err) {
        if (active) setError(apiError(err, "Could not load food items"));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const handleRetry = async () => {
    setRetrying(true);

    try {
      await reload();
      setError("");
    } catch (err) {
      setError(apiError(err, "Could not load food items"));
    } finally {
      setRetrying(false);
    }
  };

  const visible = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();

    const matched = !term
      ? items
      : items.filter(
          (i) =>
            i.item_name.toLowerCase().includes(term) ||
            i.category.toLowerCase().includes(term)
        );

    const direction = order === "asc" ? 1 : -1;

    return [...matched].sort((a, b) => {
      if (orderBy === "price") {
        return (a.price - b.price) * direction;
      }

      if (orderBy === "available") {
        return (Number(a.available) - Number(b.available)) * direction;
      }

      return String(a[orderBy]).localeCompare(String(b[orderBy])) * direction;
    });
  }, [items, debouncedSearch, orderBy, order]);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch]);

  const paged = useMemo(
    () => visible.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [visible, page, rowsPerPage]
  );

  const handleSort = (column) => {
    if (orderBy === column) {
      setOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setOrderBy(column);
      setOrder("asc");
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setDialogOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      item_name: item.item_name,
      price: String(item.price),
      category: item.category || "Meals",
      description: item.description || "",
      image: item.image || "",
      available: item.available
    });
    setFormError("");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.item_name.trim()) {
      setFormError("Item name is required");
      return;
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Enter a price greater than zero");
      return;
    }

    setSaving(true);
    setFormError("");

    const payload = {
      item_name: form.item_name.trim(),
      price,
      category: form.category,
      description: form.description.trim(),
      image: form.image.trim(),
      available: form.available
    };

    try {
      if (editingId) {
        await updateFoodItem(editingId, payload);
        notify(`${payload.item_name} updated`);
      } else {
        await createFoodItem(payload);
        notify(`${payload.item_name} added to the menu`);
      }

      setDialogOpen(false);
      await reload();
    } catch (err) {
      setFormError(apiError(err, "Could not save the food item"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      await deleteFoodItem(pendingDelete.id);
      notify(`${pendingDelete.item_name} removed`, "info");
      setPendingDelete(null);
      await reload();
    } catch (err) {
      notify(apiError(err, "Could not delete the item"), "error");
    } finally {
      setDeleting(false);
    }
  };

  const toggleAvailability = async (item) => {
    setTogglingId(item.id);

    try {
      await updateFoodItem(item.id, { available: !item.available });
      notify(
        `${item.item_name} is now ${item.available ? "unavailable" : "available"}`,
        "info"
      );
      await reload();
    } catch (err) {
      notify(apiError(err, "Could not update availability"), "error");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Food Items"
        subtitle="Add, edit and remove what the canteen offers."
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>
            Add item
          </Button>
        }
      />

      {error && (
        <ErrorNotice message={error} busy={retrying} onRetry={handleRetry} />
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
          <TextField
            size="small"
            placeholder="Search items"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: { xs: "100%", sm: 300 } }}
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

          <Typography variant="body2" color="text.secondary">
            {visible.length} of {items.length} items
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ p: 2 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} height={56} />
            ))}
          </Box>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={FastfoodIcon}
            title={
              items.length === 0 ? "No food items yet" : "No matching items"
            }
            description={
              items.length === 0
                ? "Add your first item and it will show up on the user menu straight away."
                : "Try a different search term."
            }
            action={
              items.length === 0 ? (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={openAdd}
                >
                  Add item
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={() => setSearch("")}
                  sx={{ borderColor: "divider" }}
                >
                  Clear search
                </Button>
              )
            }
          />
        ) : compact ? (
          /* Phones get stacked cards instead of a five-column table. */
          <Stack divider={<Divider />}>
            {paged.map((item, i) => (
              <Box
                key={item.id}
                className="animate-fade-up"
                sx={{ p: 2, animationDelay: `${Math.min(i * 28, 300)}ms` }}
              >
                <Box sx={{ display: "flex", gap: 1.75 }}>
                  <Box sx={{ width: 56, flexShrink: 0 }}>
                    <FoodImage item={item} height={56} radius={2} thumb />
                  </Box>

                  <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                    <Typography fontWeight={700}>{item.item_name}</Typography>

                    <Typography variant="body2" color="text.secondary">
                      {item.category} · {money(item.price)}
                    </Typography>

                    {item.description && (
                      <Typography
                        variant="caption"
                        color="text.disabled"
                        sx={{
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          mt: 0.25
                        }}
                      >
                        {item.description}
                      </Typography>
                    )}
                  </Box>
                </Box>

                <Box
                  sx={{
                    mt: 1.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Switch
                      checked={item.available}
                      disabled={togglingId === item.id}
                      onChange={() => toggleAvailability(item)}
                      slotProps={{
                        input: {
                          "aria-label": `Availability of ${item.item_name}`
                        }
                      }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {item.available ? "Available" : "Hidden"}
                    </Typography>
                  </Box>

                  <Box>
                    <IconButton
                      size="small"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.item_name}`}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>

                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setPendingDelete(item)}
                      aria-label={`Delete ${item.item_name}`}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
            ))}
          </Stack>
        ) : (
          <Box sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow>
                  {[
                    { id: "item_name", label: "Item", align: "left" },
                    { id: "category", label: "Category", align: "left" },
                    { id: "price", label: "Price", align: "right" },
                    { id: "available", label: "Available", align: "center" }
                  ].map((col) => (
                    <TableCell
                      key={col.id}
                      align={col.align}
                      sortDirection={orderBy === col.id ? order : false}
                    >
                      <TableSortLabel
                        active={orderBy === col.id}
                        direction={orderBy === col.id ? order : "asc"}
                        onClick={() => handleSort(col.id)}
                      >
                        {col.label}
                      </TableSortLabel>
                    </TableCell>
                  ))}

                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {paged.map((item, i) => (
                  <TableRow
                    key={item.id}
                    hover
                    className="animate-fade-up"
                    sx={{
                      animationDelay: `${Math.min(i * 28, 300)}ms`,
                      "&:hover .food-photo": { transform: "scale(1.12)" }
                    }}
                  >
                    <TableCell>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.75
                        }}
                      >
                        <Box sx={{ width: 46, flexShrink: 0 }}>
                          <FoodImage item={item} height={46} radius={2} thumb />
                        </Box>

                        <Box sx={{ minWidth: 0 }}>
                          <Typography fontWeight={600} noWrap>
                            {item.item_name}
                          </Typography>

                          {item.description && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{
                                display: "block",
                                maxWidth: 320,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                              }}
                            >
                              {item.description}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {item.category}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography fontWeight={600}>
                        {money(item.price)}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Tooltip
                        title={
                          item.available
                            ? "Hide from the user menu"
                            : "Show on the user menu"
                        }
                      >
                        <Switch
                          checked={item.available}
                          disabled={togglingId === item.id}
                          onChange={() => toggleAvailability(item)}
                          slotProps={{
                            input: {
                              "aria-label": `Availability of ${item.item_name}`
                            }
                          }}
                        />
                      </Tooltip>
                    </TableCell>

                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${item.item_name}`}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setPendingDelete(item)}
                          aria-label={`Delete ${item.item_name}`}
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

      {/* add / edit */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
        // six fields in a floating dialog is cramped on a phone
        fullScreen={compact}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingId ? "Edit food item" : "Add food item"}
        </DialogTitle>

        <DialogContent>
          {formError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError}
            </Alert>
          )}

          <Stack spacing={2.25} mt={0.5}>
            <TextField
              label="Item name"
              value={form.item_name}
              onChange={(e) =>
                setForm({ ...form, item_name: e.target.value })
              }
              fullWidth
              autoFocus
            />

            <Box
              sx={{
                display: "grid",
                gap: 2.25,
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }
              }}
            >
              <TextField
                label="Price"
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box component="span" sx={{ color: "text.secondary" }}>
                          {RUPEE}
                        </Box>
                      </InputAdornment>
                    )
                  }
                }}
                fullWidth
              />

              <TextField
                select
                label="Category"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                fullWidth
              >
                {CATEGORIES.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <TextField
              label="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              multiline
              rows={2}
              helperText="Shown under the item name on the menu"
              fullWidth
            />

            <TextField
              label="Image URL"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
              helperText="Optional - a placeholder is shown when empty"
              fullWidth
            />

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                px: 2,
                py: 1.25
              }}
            >
              <Box>
                <Typography variant="body2" fontWeight={600}>
                  Available to order
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Unavailable items stay hidden from users
                </Typography>
              </Box>

              <Switch
                checked={form.available}
                onChange={(e) =>
                  setForm({ ...form, available: e.target.checked })
                }
                slotProps={{ input: { "aria-label": "Available to order" } }}
              />
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>

          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save changes" : "Add item"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete food item?"
        message={`"${pendingDelete?.item_name}" will be removed from the menu. Past orders keep their record.`}
        confirmLabel="Delete"
        confirmColor="error"
        busy={deleting}
        onConfirm={handleDelete}
        onClose={() => setPendingDelete(null)}
      />
    </Box>
  );
}
