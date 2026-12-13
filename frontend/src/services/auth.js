import API from "./api";

export async function loginUser(payload) {
  const response = await API.post("/auth/login", payload);
  return response.data;
}

export async function registerUser(payload) {
  const response = await API.post("/auth/register", payload);
  return response.data;
}

export async function fetchProfile() {
  const response = await API.get("/auth/me");
  return response.data;
}
