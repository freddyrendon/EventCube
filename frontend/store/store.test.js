import { describe, it, expect } from "vitest";
import configureStore from "./store";

describe("configureStore", () => {
  it("builds the app state and keeps a preloaded session", () => {
    const store = configureStore({ session: { currentUser: { id: 3, email: "a@b.co" } } });
    const state = store.getState();

    expect(state.session.currentUser.id).toBe(3);
    expect(state.entities).toEqual({ users: {}, events: {}, likes: {} });
    expect(state.errors.events).toEqual([]);
  });

  it("runs thunks", async () => {
    const store = configureStore();
    const result = await store.dispatch((dispatch) => Promise.resolve(dispatch({ type: "PING" })));

    expect(result).toEqual({ type: "PING" });
  });
});
