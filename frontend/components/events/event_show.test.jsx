import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EventShow from "./event_show";

vi.mock("../likes/likes_container", () => ({ default: () => null }));

const event = {
  id: 7,
  host_id: 1,
  host: { id: 1, first_name: "Demo" },
  event_title: "Rooftop Jazz",
  event_body: "Live jazz on the roof",
  venue_name: "The Roof",
  city: "Brooklyn",
  time_zone: "America/New_York",
  starts_at: "2027-01-17T00:00:00Z",
  ends_at: "2027-01-17T03:00:00Z",
  photoUrl: null,
};

function renderShow(currentUser, overrides = {}) {
  return render(
    <MemoryRouter>
      <EventShow
        event={event}
        currentUser={currentUser}
        fetchEvent={vi.fn()}
        deleteEvent={vi.fn(() => Promise.resolve())}
        match={{ params: { eventId: "7" } }}
        history={{ push: vi.fn() }}
        {...overrides}
      />
    </MemoryRouter>
  );
}

describe("EventShow", () => {
  it("shows Edit and Delete to the host", () => {
    renderShow({ id: 1, email: "demo@user.com" });

    expect(screen.queryByText(/Edit Event/)).not.toBeNull();
    expect(screen.queryByText(/Delete Event/)).not.toBeNull();
  });

  it("hides Edit and Delete from other users", () => {
    renderShow({ id: 2, email: "olivia@example.com" });

    expect(screen.queryByText(/Edit Event/)).toBeNull();
    expect(screen.queryByText(/Delete Event/)).toBeNull();
  });

  it("hides Edit and Delete when logged out", () => {
    renderShow(null);

    expect(screen.queryByText(/Edit Event/)).toBeNull();
  });

  it("fetches the new event when the URL's event id changes", () => {
    const fetchEvent = vi.fn();
    const { rerender } = renderShow(null, { fetchEvent });

    rerender(
      <MemoryRouter>
        <EventShow event={undefined} currentUser={null} fetchEvent={fetchEvent}
          match={{ params: { eventId: "8" } }} history={{ push: vi.fn() }} />
      </MemoryRouter>
    );

    expect(fetchEvent).toHaveBeenLastCalledWith("8");
  });

  it("shows the schedule in the event's time zone", () => {
    renderShow(null);

    expect(screen.queryByText(/Sat, Jan 16 · 7:00 – 10:00 PM EST/)).not.toBeNull();
  });

  it("tells the host a demo event can't be changed instead of showing Edit/Delete", () => {
    render(
      <MemoryRouter>
        <EventShow event={{ ...event, seeded: true }} currentUser={{ id: 1 }} fetchEvent={vi.fn()}
          match={{ params: { eventId: "7" } }} history={{ push: vi.fn() }} />
      </MemoryRouter>
    );

    expect(screen.queryByText(/Edit Event/)).toBeNull();
    expect(screen.queryByText(/Delete Event/)).toBeNull();
    expect(screen.getByText(/demo event/i)).not.toBeNull();
  });
});
