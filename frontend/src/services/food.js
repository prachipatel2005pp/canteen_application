import API from "./api";

export async function fetchFoodItems() {
  const response = await API.get("/food-items");
  return response.data;
}

export async function createFoodItem(payload) {
  const response = await API.post("/food-items", payload);
  return response.data;
}

export async function updateFoodItem(id, payload) {
  const response = await API.put(`/food-items/${id}`, payload);
  return response.data;
}

export async function deleteFoodItem(id) {
  const response = await API.delete(`/food-items/${id}`);
  return response.data;
}
