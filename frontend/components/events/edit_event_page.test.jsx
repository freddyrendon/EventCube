import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { EditEventPage } from "./edit_form_event_container";

vi.mock("../../util/category_util", () => ({ fetchCategories: () => Promise.resolve([]) }));

const host = { id: 5 };
const event = { id: 23, host_id: 5, event_title: "Lakefront Jazz Picnic", event_body: "x", category_id: 1, time_zone: "America/Chicago" };

describe("EditEventPage", () => {
  it("loads the event when it isn't in the store yet (page reload)", () => {
    const fetchEvent = vi.fn();
    render(<EditEventPage event={undefined} fetchEvent={fetchEvent} match={{ params: { eventId: "23" } }} />);

    expect(fetchEvent).toHaveBeenCalledWith("23");
  });

  it("shows the form once the event is loaded", () => {
    render(<MemoryRouter><EditEventPage event={event} currentUser={host} fetchEvent={vi.fn()} match={{ params: { eventId: "23" } }}
      history={{ push: vi.fn() }} errors={[]} /></MemoryRouter>);

    expect(screen.getByLabelText("Title").value).toBe("Lakefront Jazz Picnic");
  });

  it("tells someone who isn't the host that they can't edit it, instead of showing the form", () => {
    render(<MemoryRouter><EditEventPage event={event} currentUser={{ id: 99 }} fetchEvent={vi.fn()} match={{ params: { eventId: "23" } }} /></MemoryRouter>);

    expect(screen.getByText("Only the host can edit this event.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to the event" }).getAttribute("href")).toBe("/events/23");
    expect(screen.queryByLabelText("Title")).toBeNull();
  });

  it("explains that demo events can't be edited", () => {
    render(<MemoryRouter><EditEventPage event={{ ...event, seeded: true }} currentUser={host} fetchEvent={vi.fn()} match={{ params: { eventId: "23" } }} /></MemoryRouter>);

    expect(screen.getByText(/demo event/i)).toBeTruthy();
    expect(screen.queryByLabelText("Title")).toBeNull();
  });

  it("shows a loading state while the event loads", () => {
    render(<EditEventPage event={undefined} fetchEvent={() => new Promise(() => {})} match={{ params: { eventId: "23" } }} />);
    expect(screen.getByRole("status")).toBeTruthy();
  });

  it("says the event wasn't found when it doesn't exist", async () => {
    render(<MemoryRouter><EditEventPage event={undefined} fetchEvent={() => Promise.reject({ status: 404 })} match={{ params: { eventId: "23" } }} /></MemoryRouter>);
    expect(await screen.findByText("We couldn't find that page")).toBeTruthy();
  });

  it("offers a retry when loading fails for another reason", async () => {
    const fetchEvent = vi.fn().mockRejectedValueOnce({ status: 500 }).mockReturnValueOnce(new Promise(() => {}));
    render(<EditEventPage event={undefined} fetchEvent={fetchEvent} match={{ params: { eventId: "23" } }} />);
    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(fetchEvent).toHaveBeenCalledTimes(2);
  });
});
