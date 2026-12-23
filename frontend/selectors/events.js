import { createSelector } from "@reduxjs/toolkit";

// Events in the store are keyed by id; lists should read in start-time order.
// Memoized, so the same events give the same array and components don't re-render.
export const selectEventsByStart = createSelector(
  [(state) => state.entities.events],
  (events) => Object.values(events).sort((a, b) => (a.starts_at < b.starts_at ? -1 : a.starts_at > b.starts_at ? 1 : 0))
);
