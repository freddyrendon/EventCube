import { describe, it, expect, beforeEach, vi } from "vitest";
import { apiFetch, setUnauthorizedHandler } from "./api";

function mockResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  };
}

describe("apiFetch", () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="csrf-token" content="token-123">';
    global.fetch = vi.fn(() => Promise.resolve(mockResponse(200, { ok: true })));
  });

  it("sends the CSRF token on POST", async () => {
    await apiFetch("/api/likes", { method: "POST", body: { like: { event_id: 1 } } });

    const [, options] = fetch.mock.calls[0];
    expect(options.headers["X-CSRF-Token"]).toBe("token-123");
  });

  it("does not set Content-Type for FormData", async () => {
    const form = new FormData();
    form.append("event[event_title]", "Party");

    await apiFetch("/api/events", { method: "POST", body: form });

    const [, options] = fetch.mock.calls[0];
    expect(options.body).toBe(form);
    expect(options.headers["Content-Type"]).toBeUndefined();
  });

  it("JSON-encodes a plain object body", async () => {
    const body = { user: { email: "demo@user.com" } };

    await apiFetch("/api/session", { method: "POST", body });

    const [, options] = fetch.mock.calls[0];
    expect(options.headers["Content-Type"]).toBe("application/json");
    expect(options.body).toBe(JSON.stringify(body));
  });

  it("rejects with status and responseJSON on an error response", async () => {
    fetch.mockResolvedValueOnce(mockResponse(422, ["Title can't be blank"]));

    await expect(apiFetch("/api/events", { method: "POST", body: {} })).rejects.toEqual({
      status: 422,
      responseJSON: ["Title can't be blank"],
    });
  });

  it("resolves null for a 204 response", async () => {
    fetch.mockResolvedValueOnce({ ok: true, status: 204, json: () => Promise.reject(new Error("no body")) });

    await expect(apiFetch("/api/likes/1", { method: "DELETE" })).resolves.toBeNull();
  });

  it("tells the app when the server says the session is gone, and still rejects", async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    fetch.mockResolvedValueOnce(mockResponse(401, ["You need to log in first."]));

    await expect(apiFetch("/api/orders", { method: "POST", body: {} })).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    setUnauthorizedHandler(null);
  });

  it("doesn't treat other errors as a lost session", async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    fetch.mockResolvedValueOnce(mockResponse(422, ["Nope"]));

    await expect(apiFetch("/api/events", { method: "POST", body: {} })).rejects.toMatchObject({ status: 422 });
    expect(onUnauthorized).not.toHaveBeenCalled();
    setUnauthorizedHandler(null);
  });
});
