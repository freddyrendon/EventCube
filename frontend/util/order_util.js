import { apiFetch } from "./api";

// order: { event_id, items: [{ ticket_type_id, quantity }] }
export const createOrder = (order) => apiFetch("/api/orders", { method: "POST", body: { order } });
export const fetchOrders = () => apiFetch("/api/orders");
export const cancelOrder = (orderId) => apiFetch(`/api/orders/${orderId}/cancel`, { method: "PATCH" });
