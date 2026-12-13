import { Suspense, lazy, useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation
} from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import AppShell from "./components/AppShell";

// Split each screen into its own chunk so the first paint only ships what the
// login page needs; the rest arrives while the user is signing in.
const MenuPage = lazy(() => import("./pages/MenuPage"));
const MyOrdersPage = lazy(() => import("./pages/MyOrdersPage"));
const OverviewPage = lazy(() => import("./pages/admin/OverviewPage"));
const FoodItemsPage = lazy(() => import("./pages/admin/FoodItemsPage"));
const OrdersPage = lazy(() => import("./pages/admin/OrdersPage"));

function ChunkFallback() {
  return (
    <Box sx={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
      <CircularProgress size={28} />
    </Box>
  );
}

/** Long lists shouldn't keep their scroll position across a navigation. */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

function Shielded({ role, children }) {
  return (
    <ProtectedRoute role={role}>
      <AppShell>
        <Suspense fallback={<ChunkFallback />}>{children}</Suspense>
      </AppShell>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* user */}
        <Route
          path="/dashboard"
          element={
            <Shielded role="user">
              <MenuPage />
            </Shielded>
          }
        />

        <Route
          path="/orders"
          element={
            <Shielded role="user">
              <MyOrdersPage />
            </Shielded>
          }
        />

        {/* admin */}
        <Route
          path="/admin"
          element={
            <Shielded role="admin">
              <OverviewPage />
            </Shielded>
          }
        />

        <Route
          path="/admin/items"
          element={
            <Shielded role="admin">
              <FoodItemsPage />
            </Shielded>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <Shielded role="admin">
              <OrdersPage />
            </Shielded>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
