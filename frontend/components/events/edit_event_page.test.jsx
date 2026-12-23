import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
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
    render(<EditEventPage event={event} currentUser={host} fetchEvent={vi.fn()} match={{ params: { eventId: "23" } }}
      history={{ push: vi.fn() }} errors={[]} />);

    expect(screen.getByPlaceholderText("Event Title").value).toBe("Lakefront Jazz Picnic");
  });

  it("tells someone who isn't the host that they can't edit it, instead of showing the form", () => {
    render(<MemoryRouter><EditEventPage event={event} currentUser={{ id: 99 }} fetchEvent={vi.fn()} match={{ params: { eventId: "23" } }} /></MemoryRouter>);

    expect(screen.getByText("Only the host can edit this event.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to the event" }).getAttribute("href")).toBe("/events/23");
    expect(screen.queryByPlaceholderText("Event Title")).toBeNull();
  });

  it("explains that demo events can't be edited", () => {
    render(<MemoryRouter><EditEventPage event={{ ...event, seeded: true }} currentUser={host} fetchEvent={vi.fn()} match={{ params: { eventId: "23" } }} /></MemoryRouter>);

    expect(screen.getByText(/demo event/i)).toBeTruthy();
    expect(screen.queryByPlaceholderText("Event Title")).toBeNull();
  });
});
