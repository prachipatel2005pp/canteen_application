import axios from "axios";

export const TOKEN_KEY = "token";
export const USER_KEY = "user";

export const API_BASE = "http://127.0.0.1:8000";

const API = axios.create({
  baseURL: API_BASE,
  timeout: 10000
});

/**
 * Turn a stored image path into a loadable URL.
 *
 * Seeded photos are served by the API as `/static/food/<slug>.webp`, with a
 * small `-thumb` variant for list rows. An admin can also paste a full external
 * URL, which is passed through untouched.
 */
export function imageUrl(src, { thumb = false } = {}) {
  if (!src) return "";

  if (/^(https?:)?\/\//i.test(src) || src.startsWith("data:")) {
    return src;
  }

  const path = thumb ? src.replace(/(\.[a-z0-9]+)$/i, "-thumb$1") : src;

  return API_BASE + (path.startsWith("/") ? path : `/${path}`);
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Attach the bearer token to every outgoing request.
API.interceptors.request.use((config) => {
  const token = getAuthToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// An expired or missing token sends the user back to login.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);

      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export function apiError(error, fallback = "Something went wrong") {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg).join(", ");
  }

  return detail || error.message || fallback;
}

export default API;
