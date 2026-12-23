import { describe, it, expect } from "vitest";
import eventsReducer from "./events_reducer";
import { RECEIVE_EVENTS } from "../actions/event_action";

describe("eventsReducer", () => {
  it("stores a page of events by id, keeping events already loaded", () => {
    const state = { 1: { id: 1, event_title: "Kept" } };

    const next = eventsReducer(state, { type: RECEIVE_EVENTS, events: [{ id: 2, event_title: "New" }], meta: {} });

    expect(Object.keys(next)).toEqual(["1", "2"]);
    expect(next[2].event_title).toBe("New");
  });
});
