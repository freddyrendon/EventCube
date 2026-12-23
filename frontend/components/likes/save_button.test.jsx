import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import configureStore from "../../store/store";
import * as LikeUtil from "../../util/like_util";
import SaveButton from "./save_button";

vi.mock("../../util/like_util", () => ({
  fetchLikes: vi.fn(() => Promise.resolve({})),
  createLike: vi.fn(() => Promise.resolve({ id: 9, event_id: 7, user_id: 1 })),
  deleteLike: vi.fn(() => Promise.resolve({})),
}));

const renderWith = (preloadedState, props = {}) => {
  const store = configureStore(preloadedState);
  render(<Provider store={store}><SaveButton eventId={7} {...props} /></Provider>);
  return store;
};

describe("SaveButton", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the event as saved when the user's like is in the store", () => {
    renderWith({ session: { currentUser: { id: 1 } }, entities: { users: {}, events: {}, likes: { 4: { id: 4, event_id: 7, user_id: 1 } } } });

    const button = screen.getByRole("button", { name: "Unsave event" });
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(LikeUtil.fetchLikes).not.toHaveBeenCalled();
  });

  it("saves an unsaved event", async () => {
    const store = renderWith({ session: { currentUser: { id: 1 } } });

    fireEvent.click(screen.getByRole("button", { name: "Save event" }));

    expect(LikeUtil.createLike).toHaveBeenCalledWith({ event_id: 7 });
    await screen.findByRole("button", { name: "Unsave event" });
    expect(store.getState().entities.likes[9]).toBeTruthy();
  });

  it("unsaves a saved event", () => {
    renderWith({ session: { currentUser: { id: 1 } }, entities: { users: {}, events: {}, likes: { 4: { id: 4, event_id: 7, user_id: 1 } } } });

    fireEvent.click(screen.getByRole("button", { name: "Unsave event" }));

    expect(LikeUtil.deleteLike).toHaveBeenCalledWith(4);
  });

  it("asks a logged-out visitor to log in instead of saving", () => {
    const onLoginRequired = vi.fn();
    renderWith({}, { onLoginRequired });

    fireEvent.click(screen.getByRole("button", { name: "Save event" }));

    expect(onLoginRequired).toHaveBeenCalled();
    expect(LikeUtil.createLike).not.toHaveBeenCalled();
  });

  it("doesn't open the event card underneath when clicked", () => {
    const onCardClick = vi.fn();
    const store = configureStore({ session: { currentUser: { id: 1 } } });
    render(<Provider store={store}><div onClick={onCardClick}><SaveButton eventId={7} /></div></Provider>);

    fireEvent.click(screen.getByRole("button", { name: "Save event" }));

    expect(onCardClick).not.toHaveBeenCalled();
  });

  it("sends the visitor to log in when their session has expired", async () => {
    LikeUtil.createLike.mockImplementationOnce(() => Promise.reject({ status: 401, responseJSON: ["You need to log in first."] }));
    const onLoginRequired = vi.fn();
    renderWith({ session: { currentUser: { id: 1 } } }, { onLoginRequired });

    fireEvent.click(screen.getByRole("button", { name: "Save event" }));

    await vi.waitFor(() => expect(onLoginRequired).toHaveBeenCalled());
  });

  it("forgets the expired login so the login form actually shows", async () => {
    LikeUtil.createLike.mockImplementationOnce(() => Promise.reject({ status: 401, responseJSON: ["You need to log in first."] }));
    const store = renderWith({ session: { currentUser: { id: 1 } }, entities: { users: {}, events: {}, likes: { 3: { id: 3, event_id: 8, user_id: 1 } } } }, { onLoginRequired: vi.fn() });

    fireEvent.click(screen.getByRole("button", { name: "Save event" }));

    await vi.waitFor(() => expect(store.getState().session.currentUser).toBeNull());
    expect(store.getState().entities.likes).toEqual({});
  });
});
