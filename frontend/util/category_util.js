import { apiFetch } from "./api";

export const fetchCategories = () => apiFetch("/api/categories");
