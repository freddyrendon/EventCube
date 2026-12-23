import { describe, it, expect, vi } from "vitest";
import configureStore from "../store/store";
import * as EventUtil from "../util/event_util";
import { browseEvents } from "./browse_slice";

vi.mock("../util/event_util", () => ({ fetchEvents: vi.fn() }));

const page = (ids, extra = {}) => ({
  events: ids.map((id) => ({ id, event_title: `Event ${id}` })),
  page: 1, total_pages: 3, total_count: 30, cities: ["Austin"], ...extra,
});

describe("browse slice", () => {
  it("keeps the result order, paging info and cities, and stores the events", async () => {
    EventUtil.fetchEvents.mockResolvedValueOnce(page([3, 1, 2], { page: 2 }));
    const store = configureStore();

    await store.dispatch(browseEvents({ page: 2 }));

    const { browse, entities } = store.getState();
    expect(browse).toMatchObject({ ids: [3, 1, 2], page: 2, totalPages: 3, totalCount: 30, cities: ["Austin"], status: "loaded" });
    expect(entities.events[3].event_title).toBe("Event 3");
  });

  it("ignores a slow older response that arrives after a newer one", async () => {
    let finishOld;
    EventUtil.fetchEvents
      .mockImplementationOnce(() => new Promise((resolve) => { finishOld = () => resolve(page([1])); }))
      .mockResolvedValueOnce(page([2]));
    const store = configureStore();

    const old = store.dispatch(browseEvents({ q: "j" }));
    await store.dispatch(browseEvents({ q: "jazz" }));
    finishOld();
    await old;

    expect(store.getState().browse.ids).toEqual([2]);
  });

  it("records a failure", async () => {
    EventUtil.fetchEvents.mockRejectedValueOnce({ status: 500 });
    const store = configureStore();

    await store.dispatch(browseEvents({}));

    expect(store.getState().browse.status).toBe("failed");
  });
});
