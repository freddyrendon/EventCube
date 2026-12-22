import React from "react";
import { createRoot } from "react-dom/client";
import Root from "./components/root";
import configureStore from "./store/store";

document.addEventListener("DOMContentLoaded", () => {
  let preloadedState = {};
  if (window.currentUser) {
    preloadedState = { session: { currentUser: window.currentUser } };
    delete window.currentUser;
  }

  const store = configureStore(preloadedState);
  createRoot(document.getElementById("root")).render(<Root store={store} />);
});
