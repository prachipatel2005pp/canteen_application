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
import { registerUser } from "../services/auth";
import { apiError } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { primaryActionSx } from "../utils/styles";

const FIELDS = [
  {
    name: "user_id",
    label: "Employee / User ID",
    helper: "Your unique canteen ID, e.g. EMP1042",
    autoComplete: "username"
  },
  { name: "name", label: "Full Name", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" }
];

export default function Register() {

  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    user_id: "",
    name: "",
    email: "",
    password: ""
  });

  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const markTouched = (name) =>
    setTouched((t) => ({ ...t, [name]: true }));

  const fieldError = (name) => {
    if (!touched[name]) return "";

    if (!form[name]) return "This field is required";

    if (name === "user_id" && form.user_id.trim().length < 3) {
      return "Use at least 3 characters";
    }

    if (name === "password" && form.password.length < 4) {
      return "Use at least 4 characters";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ user_id: true, name: true, email: true, password: true });

    const missing = Object.entries(form).filter(([, v]) => !v);

    if (missing.length) {
      setError("Please fill in every field");
      return;
    }

    if (form.password.length < 4) {
      setError("Password must be at least 4 characters");
      return;
    }

    setLoading(true);

    try {
      const data = await registerUser(form);
      login(data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(apiError(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Box sx={{ display: { xs: "block", md: "none" }, mb: 4 }}>
        <Brand size={38} stacked={false} />
      </Box>

      <Typography variant="h5">Create your account</Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, mb: 3 }}>
        Register once, then order from the canteen any day.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <Stack spacing={2.25}>
          {FIELDS.map((field) => (
            <TextField
              key={field.name}
              label={field.label}
              name={field.name}
              type={field.type || "text"}
              autoComplete={field.autoComplete}
              value={form[field.name]}
              onChange={handleChange}
              onBlur={() => markTouched(field.name)}
              error={Boolean(fieldError(field.name))}
              helperText={fieldError(field.name) || field.helper || ""}
              fullWidth
            />
          ))}

          <TextField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            onBlur={() => markTouched("password")}
            error={Boolean(fieldError("password"))}
            helperText={fieldError("password") || "At least 4 characters"}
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
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </Stack>
      </form>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
        Already registered?{" "}
        <Link component={RouterLink} to="/login" underline="hover">
          Sign in
        </Link>
      </Typography>
    </AuthLayout>
  );
}
