import { describe, it, expect } from "vitest";
import eventErrorsReducer from "./event_errors_reducer";
import { RECEIVE_EVENT, RECEIVE_EVENT_ERRORS, REMOVE_EVENT_ERRORS } from "../actions/event_action";

describe("eventErrorsReducer", () => {
  it("stores the server's messages", () => {
    const state = eventErrorsReducer([], { type: RECEIVE_EVENT_ERRORS, errors: ["Ends at must be after the start"] });

    expect(state).toEqual(["Ends at must be after the start"]);
  });

  it("clears them after a successful save or an explicit clear", () => {
    expect(eventErrorsReducer(["x"], { type: RECEIVE_EVENT, event: { id: 1 } })).toEqual([]);
    expect(eventErrorsReducer(["x"], { type: REMOVE_EVENT_ERRORS })).toEqual([]);
  });
});
