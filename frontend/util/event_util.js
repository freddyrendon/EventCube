import { apiFetch } from "./api";

export const fetchEvents = () => apiFetch("/api/events");

export const fetchEvent = (eventId) => apiFetch(`/api/events/${eventId}`);

// `event` is FormData (it can carry a photo).
export const createEvent = (event) => apiFetch("/api/events", { method: "POST", body: event });

export const updateEvent = (formData, eventId) =>
  apiFetch(`/api/events/${eventId}`, { method: "PATCH", body: formData });

export const deleteEvent = (eventId) => apiFetch(`/api/events/${eventId}`, { method: "DELETE" });
