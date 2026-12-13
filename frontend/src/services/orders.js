import API from "./api";

export async function fetchOrders() {
  const response = await API.get("/orders");
  return response.data;
}

export async function placeOrder(items) {
  const response = await API.post("/orders", { items });
  return response.data;
}

export async function updateOrderStatus(id, status) {
  const response = await API.put(`/orders/${id}/status`, { status });
  return response.data;
}

export async function cancelOrder(id) {
  const response = await API.put(`/orders/${id}/cancel`);
  return response.data;
}

export async function deleteOrder(id) {
  const response = await API.delete(`/orders/${id}`);
  return response.data;
}
