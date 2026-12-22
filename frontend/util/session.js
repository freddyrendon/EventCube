import { apiFetch } from "./api";

export const logIn = (user) => apiFetch("/api/session", { method: "POST", body: { user } });

export const signUp = (user) => apiFetch("/api/users", { method: "POST", body: { user } });

export const logOut = () => apiFetch("/api/session", { method: "DELETE" });
