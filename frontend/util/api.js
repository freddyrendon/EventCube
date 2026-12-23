let onUnauthorized = null;

// Called on any 401 (e.g. the shared demo account logged in elsewhere), so the app can
// forget the stale session in one place instead of in every caller.
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// The one way the frontend talks to the Rails API.
// Resolves with the parsed JSON (null for 204). Rejects with
// { status, responseJSON } so error handlers can read the server's messages.
export async function apiFetch(path, { method = "GET", body } = {}) {
  const headers = { Accept: "application/json" };
  const options = { method, headers, credentials: "same-origin" };

  if (method !== "GET") {
    const token = document.querySelector('meta[name="csrf-token"]')?.content;
    if (token) headers["X-CSRF-Token"] = token;
  }

  if (body instanceof FormData) {
    options.body = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  const response = await fetch(path, options);
  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (response.status === 401 && onUnauthorized) onUnauthorized();
  if (!response.ok) throw { status: response.status, responseJSON: data };
  return data;
}
