import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

import AuthLayout from "../components/AuthLayout";
import Brand from "../components/Brand";
import { loginUser } from "../services/auth";
import { apiError } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { primaryActionSx } from "../utils/styles";

export default function Login() {

  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const fieldError = (name) => {
    if (!touched[name] || form[name]) return "";
    return "This field is required";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });

    if (!form.email || !form.password) {
      setError("Please enter your email and password");
      return;
    }

    setLoading(true);

    try {
      const data = await loginUser(form);
      login(data);

      navigate(
        data.user.role === "admin" ? "/admin" : "/dashboard",
        { replace: true }
      );
    } catch (err) {
      setError(apiError(err, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      {/* compact brand for small screens */}
      <Box sx={{ display: { xs: "block", md: "none" }, mb: 4 }}>
        <Brand size={38} stacked={false} />
      </Box>

      <Typography variant="h5">Welcome back</Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, mb: 3 }}>
        Sign in to browse the menu and place your order.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <Stack spacing={2.25}>
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            error={Boolean(fieldError("email"))}
            helperText={fieldError("email")}
            fullWidth
          />

          <TextField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            error={Boolean(fieldError("password"))}
            helperText={fieldError("password")}
            fullWidth
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((s) => !s)}
                      edge="end"
                      size="small"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <VisibilityOffIcon fontSize="small" />
                      ) : (
                        <VisibilityIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                )
              }
            }}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            sx={primaryActionSx()}
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </Stack>
      </form>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
        New here?{" "}
        <Link component={RouterLink} to="/register" underline="hover">
          Create an account
        </Link>
      </Typography>
    </AuthLayout>
  );
}
