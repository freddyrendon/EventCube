import { apiFetch } from "./api";

export const fetchMyEvents = () => apiFetch("/api/organizer/events");
export const fetchMyEvent = (eventId) => apiFetch(`/api/organizer/events/${eventId}`);
