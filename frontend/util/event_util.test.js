import { describe, it, expect, vi, beforeEach } from "vitest";
import * as api from "./api";
import { fetchEvents } from "./event_util";

vi.mock("./api", () => ({ apiFetch: vi.fn(() => Promise.resolve({})) }));

describe("fetchEvents", () => {
  beforeEach(() => vi.clearAllMocks());

  it("asks for all upcoming events with no filters", () => {
    fetchEvents();

    expect(api.apiFetch).toHaveBeenCalledWith("/api/events");
  });

  it("sends filters as a query string, skipping empty ones", () => {
    fetchEvents({ q: "jazz & blues", category: "music", city: "", date: undefined, page: 2 });

    expect(api.apiFetch).toHaveBeenCalledWith("/api/events?q=jazz+%26+blues&category=music&page=2");
  });
});
