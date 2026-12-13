import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";

import PageHeader from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import FoodImage from "../components/FoodImage";
import ErrorNotice from "../components/ErrorNotice";
import SpotlightCard from "../components/SpotlightCard";
import { apiError } from "../services/api";
import { fetchFoodItems } from "../services/food";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { money } from "../utils/format";
import useDebounced from "../utils/useDebounced";

const ALL = "All";

export default function MenuPage() {

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);
  const [sort, setSort] = useState("name");

  const [retrying, setRetrying] = useState(false);
  const debouncedSearch = useDebounced(search, 180);

  const { lines, addItem, changeQuantity, reconcile } = useCart();
  const { notify } = useToast();

  const load = useCallback(async () => {
    const data = await fetchFoodItems();

    setItems(data);

    // An item pulled from the menu while it sat in someone's bill has to go,
    // but they should be told rather than watch it vanish.
    const dropped = reconcile(data);

    if (dropped?.length) {
      notify(
        `${dropped.join(", ")} ${
          dropped.length === 1 ? "is" : "are"
        } no longer available and was removed from your bill`,
        "warning"
      );
    }

    setError("");
  }, [reconcile, notify]);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        await load();
      } catch (err) {
        if (active) setError(apiError(err, "Could not load the menu"));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [load]);

  const handleRetry = async () => {
    setRetrying(true);

    try {
      await load();
    } catch (err) {
      setError(apiError(err, "Could not load the menu"));
    } finally {
      setRetrying(false);
    }
  };

  const categories = useMemo(() => {
    const found = [...new Set(items.map((i) => i.category).filter(Boolean))];
    return [ALL, ...found.sort()];
  }, [items]);

  const visible = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();

    const matched = items.filter((item) => {
      const matchesCategory =
        category === ALL || item.category === category;

      const matchesTerm =
        !term ||
        item.item_name.toLowerCase().includes(term) ||
        (item.description || "").toLowerCase().includes(term);

      return matchesCategory && matchesTerm;
    });

    const sorted = [...matched];

    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else sorted.sort((a, b) => a.item_name.localeCompare(b.item_name));

    return sorted;
  }, [items, debouncedSearch, category, sort]);

  const quantityOf = (id) =>
    lines.find((l) => l.item_id === id)?.quantity || 0;

  const handleAdd = (item) => {
    addItem(item);
    notify(`${item.item_name} added to your bill`);
  };

  return (
    <Box>
      <PageHeader
        title="Today's Menu"
        subtitle={
          loading
            ? "Loading the canteen menu..."
            : `${items.length} item${items.length === 1 ? "" : "s"} available`
        }
      />

      {error && (
        <ErrorNotice message={error} busy={retrying} onRetry={handleRetry} />
      )}

      {/* filters */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { md: "center" },
          justifyContent: "space-between",
          gap: 2,
          mb: 3
        }}
      >
        <Tabs
          value={categories.includes(category) ? category : ALL}
          onChange={(_, value) => setCategory(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ minHeight: 40, "& .MuiTab-root": { minHeight: 40 } }}
        >
          {categories.map((c) => (
            <Tab key={c} value={c} label={c} />
          ))}
        </Tabs>

        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            width: { xs: "100%", md: "auto" }
          }}
        >
          <TextField
            select
            size="small"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            sx={{ width: { xs: "45%", md: 150 } }}
            slotProps={{
              htmlInput: { "aria-label": "Sort the menu" }
            }}
          >
            <MenuItem value="name">A to Z</MenuItem>
            <MenuItem value="price-asc">Price: low first</MenuItem>
            <MenuItem value="price-desc">Price: high first</MenuItem>
          </TextField>

          <TextField
          size="small"
          placeholder="Search the menu"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: { xs: "55%", md: 260 } }}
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
      </Box>

      {/* grid */}
      {loading ? (
        <Box
          sx={{
            display: "grid",
            gap: 2.5,
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
              xl: "repeat(4, 1fr)"
            }
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}>
              <Skeleton variant="rectangular" height={150} />
              <CardContent>
                <Skeleton width="70%" />
                <Skeleton width="45%" />
                <Skeleton height={38} sx={{ mt: 1.5 }} />
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={items.length === 0 ? RestaurantMenuIcon : SearchOffIcon}
            title={
              items.length === 0
                ? "The menu is empty"
                : "Nothing matches that search"
            }
            description={
              items.length === 0
                ? "No food items are available right now. Please check back later."
                : "Try a different item name, or clear the filters to see everything."
            }
            action={
              items.length > 0 && (
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={() => {
                    setSearch("");
                    setCategory(ALL);
                  }}
                  sx={{ borderColor: "divider" }}
                >
                  Clear filters
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <Box
          sx={{
            display: "grid",
            gap: 2.5,
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
              xl: "repeat(4, 1fr)"
            }
          }}
        >
          {visible.map((item, i) => {
            const qty = quantityOf(item.id);

            return (
              <SpotlightCard
                key={item.id}
                className="animate-fade-up"
                glow={{ size: 280 }}
                hover="lift"
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  animationDelay: `${Math.min(i * 45, 420)}ms`,
                  // photo eases in when the card is hovered
                  "&:hover .food-photo": { transform: "scale(1.07)" },
                  "&:hover .cat-chip": { borderColor: "primary.main" }
                }}
              >
                <Box sx={{ position: "relative" }}>
                  {/* first row is above the fold — don't defer those */}
                  <FoodImage item={item} eager={i < 4} />

                  <Chip
                    size="small"
                    label={item.category}
                    className="cat-chip"
                    sx={{
                      position: "absolute",
                      top: 10,
                      left: 10,
                      bgcolor: "rgba(8,13,24,0.78)",
                      backdropFilter: "blur(4px)",
                      border: 1,
                      borderColor: "divider",
                      transition: "border-color .2s"
                    }}
                  />
                </Box>

                <CardContent
                  sx={{
                    p: 2,
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column"
                  }}
                >
                  <Typography fontWeight={700} noWrap title={item.item_name}>
                    {item.item_name}
                  </Typography>

                  {item.description && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mt: 0.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        minHeight: 40
                      }}
                    >
                      {item.description}
                    </Typography>
                  )}

                  <Box sx={{ flexGrow: 1 }} />

                  <Box
                    sx={{
                      mt: 1.75,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1
                    }}
                  >
                    <Typography variant="h6" color="primary.light">
                      {money(item.price)}
                    </Typography>

                    {qty === 0 ? (
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={() => handleAdd(item)}
                        sx={{
                          transition: "transform .18s, box-shadow .18s",
                          "&:hover": { transform: "translateY(-2px)" },
                          "&:active": { transform: "scale(.93)" }
                        }}
                      >
                        Add
                      </Button>
                    ) : (
                      <Stack
                        direction="row"
                        className="animate-pop"
                        sx={{
                          alignItems: "center",
                          border: 1,
                          borderColor: "primary.dark",
                          borderRadius: 2,
                          bgcolor: "rgba(16,185,129,0.10)",
                          "& .MuiIconButton-root": {
                            transition: "transform .15s, background-color .2s"
                          },
                          "& .MuiIconButton-root:active": {
                            transform: "scale(.85)"
                          }
                        }}
                      >
                        <IconButton
                          size="small"
                          onClick={() => changeQuantity(item.id, -1)}
                          aria-label={`Reduce ${item.item_name}`}
                        >
                          <RemoveIcon sx={{ fontSize: 17 }} />
                        </IconButton>

                        <Typography
                          key={qty}
                          className="animate-pop"
                          sx={{
                            minWidth: 24,
                            textAlign: "center",
                            fontWeight: 700,
                            color: "primary.light",
                            fontVariantNumeric: "tabular-nums"
                          }}
                        >
                          {qty}
                        </Typography>

                        <IconButton
                          size="small"
                          onClick={() => changeQuantity(item.id, 1)}
                          aria-label={`Add another ${item.item_name}`}
                        >
                          <AddIcon sx={{ fontSize: 17 }} />
                        </IconButton>
                      </Stack>
                    )}
                  </Box>
                </CardContent>
              </SpotlightCard>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
