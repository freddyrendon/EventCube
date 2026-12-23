import React from "react";
import { createRoot } from "react-dom/client";
import Root from "./components/root";
import configureStore from "./store/store";
import { fetchLikes } from "./actions/like_action";
import { legacyHashPath } from "./util/legacy_hash";
import { setUnauthorizedHandler } from "./util/api";
import { expireSession } from "./actions/session";

document.addEventListener("DOMContentLoaded", () => {
  const legacyPath = legacyHashPath(window.location.hash);
  if (legacyPath) window.history.replaceState(null, "", legacyPath);

  let preloadedState = {};
  if (window.currentUser) {
    preloadedState = { session: { currentUser: window.currentUser } };
    delete window.currentUser;
  }

  const store = configureStore(preloadedState);
  // A wrong password is also a 401; only a logged-in browser has a session to expire.
  setUnauthorizedHandler(() => {
    if (store.getState().session.currentUser) store.dispatch(expireSession());
  });
  // Saved events are loaded once per visit; hearts read them from the store.
  if (preloadedState.session) store.dispatch(fetchLikes()).catch(() => {});

  createRoot(document.getElementById("root")).render(<Root store={store} />);
});
