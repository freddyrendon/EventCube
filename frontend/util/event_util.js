import { apiFetch } from "./api";

// filters: { q, category, city, date, tz, page, saved }; empty values are left out.
export const fetchEvents = (filters = {}) => {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, value);
  });
  const qs = query.toString();
  return apiFetch(qs ? `/api/events?${qs}` : "/api/events");
};

export const fetchEvent = (eventId) => apiFetch(`/api/events/${eventId}`);

// `event` is FormData (it can carry a photo).
export const createEvent = (event) => apiFetch("/api/events", { method: "POST", body: event });

export const updateEvent = (formData, eventId) =>
  apiFetch(`/api/events/${eventId}`, { method: "PATCH", body: formData });

export const deleteEvent = (eventId) => apiFetch(`/api/events/${eventId}`, { method: "DELETE" });
