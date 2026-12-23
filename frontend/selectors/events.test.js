import { describe, it, expect } from "vitest";
import { selectEventsByStart } from "./events";

describe("selectEventsByStart", () => {
  it("orders events by start time, not by id", () => {
    const state = { entities: { events: {
      1: { id: 1, starts_at: "2027-03-01T00:00:00Z" },
      2: { id: 2, starts_at: "2027-01-01T00:00:00Z" },
      3: { id: 3, starts_at: "2027-02-01T00:00:00Z" },
    } } };

    expect(selectEventsByStart(state).map((e) => e.id)).toEqual([2, 3, 1]);
  });

  it("returns the same list while the events haven't changed, so components don't re-render", () => {
    const state = { entities: { events: { 1: { id: 1, starts_at: "2027-01-02" } } } };
    expect(selectEventsByStart(state)).toBe(selectEventsByStart({ ...state }));
  });
});
