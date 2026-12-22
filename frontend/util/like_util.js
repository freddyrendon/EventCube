import { apiFetch } from "./api";

export const fetchLikes = () => apiFetch("/api/likes");

export const fetchLike = (likeId) => apiFetch(`/api/likes/${likeId}`);

export const createLike = (like) => apiFetch("/api/likes", { method: "POST", body: { like } });

export const deleteLike = (likeId) => apiFetch(`/api/likes/${likeId}`, { method: "DELETE" });
