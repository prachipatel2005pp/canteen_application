import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import ReceiptIcon from "@mui/icons-material/ReceiptLong";
import SpaceDashboardIcon from "@mui/icons-material/SpaceDashboard";
import FastfoodIcon from "@mui/icons-material/Fastfood";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCartOutlined";

import Brand from "./Brand";
import CartDrawer from "./CartDrawer";
import StickyBillBar from "./StickyBillBar";
import ScrollTopButton from "./ScrollTopButton";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { money } from "../utils/format";
import useCountUp from "../utils/useCountUp";

const SIDEBAR_WIDTH = 260;

const USER_NAV = [
  { to: "/dashboard", label: "Menu", icon: RestaurantMenuIcon },
  { to: "/orders", label: "My Orders", icon: ReceiptIcon }
];

const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: SpaceDashboardIcon },
  { to: "/admin/items", label: "Food Items", icon: FastfoodIcon },
  { to: "/admin/orders", label: "Orders", icon: ReceiptIcon }
];

export default function AppShell({ children }) {

  const { user, logout } = useAuth();
  const { totalItems, totalAmount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  // Bump a key whenever the bill grows so the badge replays its pop.
  const [popKey, setPopKey] = useState(0);
  const prevItems = useRef(totalItems);

  useEffect(() => {
    if (totalItems > prevItems.current) setPopKey((k) => k + 1);
    prevItems.current = totalItems;
  }, [totalItems]);

  const animatedTotal = useCountUp(totalAmount);

  const isAdmin = user?.role === "admin";
  const navItems = isAdmin ? ADMIN_NAV : USER_NAV;

  // the phone checkout bar only exists for customers with something in the bill
  const showBillBar = !isAdmin && totalItems > 0;

  const activeLabel =
    navItems.find((item) => item.to === location.pathname)?.label || "";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const sidebar = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper"
      }}
    >
      <Box sx={{ px: 2.5, height: 68, display: "flex", alignItems: "center" }}>
        <Brand />
      </Box>

      <Divider />

      <List sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ px: 1.5, display: "block", mb: 0.5 }}
        >
          {isAdmin ? "Administration" : "Ordering"}
        </Typography>

        {navItems.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;

          return (
            <ListItemButton
              key={to}
              component={NavLink}
              to={to}
              onClick={() => setMobileOpen(false)}
              // No entrance animation here: the sidebar is persistent chrome,
              // and MUI's responsive Drawer remounts on a breakpoint change,
              // which would replay the fade every time the window is resized.
              sx={{
                position: "relative",
                overflow: "hidden",
                borderRadius: 2,
                mb: 0.5,
                color: active ? "primary.light" : "text.secondary",
                bgcolor: active ? "rgba(16,185,129,0.12)" : "transparent",
                transition: "background-color .2s, color .2s, transform .2s",
                "&:hover": {
                  bgcolor: active
                    ? "rgba(16,185,129,0.18)"
                    : "rgba(148,163,184,0.08)",
                  transform: "translateX(3px)"
                },
                "&:hover .nav-icon": { transform: "scale(1.12)" },
                // sliding accent bar on the active item
                "&::before": {
                  content: '""',
                  position: "absolute",
                  left: 0,
                  top: 8,
                  bottom: 8,
                  width: 3,
                  borderRadius: 3,
                  bgcolor: "primary.main",
                  transform: active ? "scaleY(1)" : "scaleY(0)",
                  transformOrigin: "center",
                  transition: "transform .28s cubic-bezier(.22,1,.36,1)"
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>
                <Icon
                  className="nav-icon"
                  sx={{
                    fontSize: 21,
                    transition: "transform .25s cubic-bezier(.34,1.56,.64,1)"
                  }}
                />
              </ListItemIcon>

              <ListItemText
                primary={label}
                slotProps={{
                  primary: {
                    sx: {
                      fontWeight: active ? 700 : 500,
                      fontSize: "0.92rem"
                    }
                  }
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Divider />

      <Box sx={{ p: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
          <Avatar
            sx={{
              width: 38,
              height: 38,
              bgcolor: "rgba(16,185,129,0.18)",
              color: "primary.light",
              fontWeight: 700,
              fontSize: "0.95rem"
            }}
          >
            {(user?.name || user?.user_id || "?").charAt(0).toUpperCase()}
          </Avatar>

          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography fontWeight={600} fontSize="0.9rem" noWrap>
              {user?.name || user?.user_id}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              noWrap
              display="block"
            >
              {isAdmin ? "Administrator" : user?.user_id}
            </Typography>
          </Box>
        </Box>

        <Button
          fullWidth
          size="small"
          color="inherit"
          variant="outlined"
          startIcon={<LogoutIcon sx={{ fontSize: 18 }} />}
          onClick={handleLogout}
          sx={{ borderColor: "divider", color: "text.secondary" }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>

      {/* permanent sidebar on desktop */}
      <Box
        component="nav"
        sx={{
          width: { md: SIDEBAR_WIDTH },
          flexShrink: { md: 0 }
        }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              width: SIDEBAR_WIDTH,
              boxSizing: "border-box"
            }
          }}
        >
          {sidebar}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: SIDEBAR_WIDTH,
              boxSizing: "border-box",
              borderRight: 1,
              borderColor: "divider"
            }
          }}
        >
          {sidebar}
        </Drawer>
      </Box>

      {/* main column */}
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column"
        }}
      >
        <AppBar
          position="sticky"
          elevation={0}
          color="transparent"
          sx={{
            backdropFilter: "blur(10px)",
            bgcolor: "rgba(8,13,24,0.82)",
            borderBottom: 1,
            borderColor: "divider"
          }}
        >
          <Toolbar sx={{ gap: 1, minHeight: { xs: 64, md: 68 } }}>
            <IconButton
              edge="start"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              sx={{ display: { md: "none" } }}
            >
              <MenuIcon />
            </IconButton>

            <Typography
              fontWeight={700}
              sx={{ display: { xs: "none", sm: "block" } }}
            >
              {activeLabel}
            </Typography>

            <Box sx={{ flexGrow: 1 }} />

            {!isAdmin && (
              <>
                {totalItems > 0 && (
                  <Typography
                    variant="subtitle2"
                    color="primary.light"
                    className="animate-fade-up"
                    sx={{
                      display: { xs: "none", sm: "block" },
                      fontVariantNumeric: "tabular-nums"
                    }}
                  >
                    {money(animatedTotal)}
                  </Typography>
                )}

                <Tooltip title="View bill">
                  <IconButton
                    onClick={() => setCartOpen(true)}
                    aria-label="View bill"
                    sx={{
                      border: 1,
                      borderColor: "divider",
                      borderRadius: 2,
                      transition: "transform .2s, border-color .2s",
                      "&:hover": {
                        transform: "translateY(-2px)",
                        borderColor: "primary.main"
                      },
                      "&:active": { transform: "scale(.94)" },
                      // draw the eye to a bill that has something in it
                      animation:
                        totalItems > 0 ? "pulseRing 2.4s ease-out 1" : "none"
                    }}
                  >
                    <Badge
                      key={popKey}
                      badgeContent={totalItems}
                      color="primary"
                      overlap="circular"
                      slotProps={{
                        badge: {
                          className: popKey ? "animate-pop" : undefined
                        }
                      }}
                    >
                      <ShoppingCartIcon sx={{ fontSize: 21 }} />
                    </Badge>
                  </IconButton>
                </Tooltip>
              </>
            )}
          </Toolbar>
        </AppBar>

        {/* keyed on the route so each page animates in on navigation */}
        {/* No spotlight on the page itself — the glow belongs to the cards and
            panels, so empty space stays dark instead of lighting up. */}
        <Box
          component="main"
          key={location.pathname}
          className="animate-fade-up"
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3, lg: 4 },
            // leave room for the phone checkout bar so it never covers content
            pb: showBillBar ? { xs: 13, md: 4 } : { xs: 2, sm: 3, lg: 4 }
          }}
        >
          {children}
        </Box>
      </Box>

      {!isAdmin && (
        <>
          <StickyBillBar onOpen={() => setCartOpen(true)} />

          <CartDrawer
            open={cartOpen}
            onClose={() => setCartOpen(false)}
            onOrderPlaced={() => navigate("/orders")}
          />
        </>
      )}

      <ScrollTopButton offset={showBillBar} />
    </Box>
  );
}
