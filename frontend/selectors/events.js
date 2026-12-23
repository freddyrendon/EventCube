// Events in the store are keyed by id; lists should read in start-time order.
export const selectEventsByStart = (state) =>
  Object.values(state.entities.events).sort((a, b) => (a.starts_at < b.starts_at ? -1 : a.starts_at > b.starts_at ? 1 : 0));
