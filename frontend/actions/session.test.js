import { describe, it, expect, vi, beforeEach } from "vitest";
import configureStore from "../store/store";
import * as LikeUtil from "../util/like_util";
import { acknowledgeExpiry, expireSession, login, logout, signup } from "./session";

vi.mock("../util/session", () => ({
  logIn: vi.fn(() => Promise.resolve({ id: 1, email: "demo@user.com" })),
  signUp: vi.fn(() => Promise.resolve({ id: 2, email: "new@user.com" })),
  logOut: vi.fn(() => Promise.resolve({})),
}));
vi.mock("../util/like_util", () => ({
  fetchLikes: vi.fn(() => Promise.resolve({ 4: { id: 4, event_id: 7, user_id: 1 } })),
}));

describe("session actions", () => {
  beforeEach(() => vi.clearAllMocks());

  it("loads the user's saved events once after logging in", async () => {
    const store = configureStore();

    await store.dispatch(login({ email: "demo@user.com", password: "x" }));

    expect(LikeUtil.fetchLikes).toHaveBeenCalledTimes(1);
    expect(store.getState().entities.likes[4]).toBeTruthy();
  });

  it("loads saved events after signing up", async () => {
    const store = configureStore();

    await store.dispatch(signup({ email: "new@user.com" }));

    expect(LikeUtil.fetchLikes).toHaveBeenCalledTimes(1);
  });

  it("forgets saved events on logout", async () => {
    const store = configureStore({ session: { currentUser: { id: 1 } }, entities: { users: {}, events: {}, likes: { 4: { id: 4 } } } });

    await store.dispatch(logout());

    expect(store.getState().entities.likes).toEqual({});
    expect(store.getState().session.currentUser).toBeNull();
  });

  it("still logs the browser out when the server says the session is already gone", async () => {
    const SessionUtil = await import("../util/session");
    SessionUtil.logOut.mockImplementationOnce(() => Promise.reject({ status: 404 }));
    const store = configureStore({ session: { currentUser: { id: 1 } }, entities: { users: {}, events: {}, likes: { 4: { id: 4 } } } });

    await store.dispatch(logout());

    expect(store.getState().session.currentUser).toBeNull();
    expect(store.getState().entities.likes).toEqual({});
  });

  it("remembers that the session ended on its own, so login can say so", () => {
    const store = configureStore({ session: { currentUser: { id: 1, email: "demo@user.com" } } });

    store.dispatch(expireSession());

    expect(store.getState().session).toEqual({ currentUser: null, expired: true });
  });

  it("doesn't call a normal logout an expired session", async () => {
    const store = configureStore({ session: { currentUser: { id: 1, email: "demo@user.com" } } });

    await store.dispatch(logout());

    expect(store.getState().session.expired).toBeFalsy();
  });

  it("forgets the logged-in user's record when the session expires", async () => {
    const store = configureStore();
    await store.dispatch(login({ email: "demo@user.com", password: "x" }));
    store.dispatch(expireSession());
    expect(store.getState().entities.users).toEqual({});
  });

  it("shows the session-ended notice once, not on every later visit to Log in", () => {
    const store = configureStore();
    store.dispatch(expireSession());
    expect(store.getState().session.expired).toBe(true);
    store.dispatch(acknowledgeExpiry());
    expect(store.getState().session.expired).toBeFalsy();
  });
});
