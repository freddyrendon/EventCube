import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EventShow from "./event_show";

vi.mock("../likes/save_button", () => ({ default: () => null }));
vi.mock("../tickets/tickets_panel", async () => {
  const ReactModule = await import("react");
  return { default: function FakePanel({ event }) {
    const [mountedFor] = ReactModule.useState(event.id);
    return <p>panel for {mountedFor}</p>;
  } };
});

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
  address: "5 Pier Rd",
  category: { id: 1, title: "Music", slug: "music" },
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

    expect(screen.getAllByText(/Sat, Jan 16 · 7:00 – 10:00 PM EST/).length).toBeGreaterThan(0);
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

  it("says the event wasn't found instead of showing a blank page", async () => {
    renderShow(null, { event: undefined, fetchEvent: vi.fn(() => Promise.reject({ status: 404, responseJSON: ["Event does not exist"] })) });

    expect(await screen.findByText("We couldn't find that event.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Browse events" }).getAttribute("href")).toBe("/events");
  });

  it("shows why a delete failed and stays on the page", async () => {
    const push = vi.fn();
    renderShow({ id: 1 }, {
      history: { push },
      deleteEvent: vi.fn(() => Promise.reject({ status: 422, responseJSON: ["Your session expired. Refresh the page and try again."] })),
    });

    fireEvent.click(screen.getByText(/Delete Event/));

    expect(await screen.findByText("Your session expired. Refresh the page and try again.")).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
  });

  it("gives a visitor the host, category, address and a map link", () => {
    renderShow(null);

    expect(screen.getByText("By Demo")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Music" }).getAttribute("href")).toBe("/events?category=music");
    expect(screen.getByText("5 Pier Rd")).toBeTruthy();
    expect(screen.getByRole("link", { name: "View map" }).getAttribute("href"))
      .toBe("https://www.google.com/maps/search/?api=1&query=The%20Roof%2C%205%20Pier%20Rd%2C%20Brooklyn");
  });

  it("gives each event its own tickets panel, so picks don't carry over", () => {
    const { rerender } = renderShow(null);
    expect(screen.getByText("panel for 7")).toBeTruthy();

    rerender(
      <MemoryRouter>
        <EventShow event={{ ...event, id: 8 }} currentUser={null} fetchEvent={vi.fn()} deleteEvent={vi.fn()}
          match={{ params: { eventId: "8" } }} history={{ push: vi.fn() }} />
      </MemoryRouter>
    );

    expect(screen.getByText("panel for 8")).toBeTruthy();
  });

  it("links the host to the event's dashboard", () => {
    renderShow({ id: 1 });

    expect(screen.getByRole("link", { name: "Manage event" }).getAttribute("href")).toBe("/organizer/events/7");
  });

  it("returns to the organizer dashboard after deleting", async () => {
    const push = vi.fn();
    renderShow({ id: 1 }, { history: { push } });

    fireEvent.click(screen.getByText(/Delete Event/));

    await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/organizer"));
  });

  it("offers a retry when the event couldn't be loaded, instead of calling it missing", async () => {
    const fetchEvent = vi.fn().mockRejectedValueOnce({ status: 500 }).mockResolvedValueOnce({});
    renderShow(null, { event: undefined, fetchEvent });

    expect(await screen.findByText("This event couldn't be loaded.")).toBeTruthy();
    expect(screen.queryByText("We couldn't find that event.")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(fetchEvent).toHaveBeenCalledTimes(2);
  });

  it("reads title, then tickets, then details, so phones show what the event is before its prices", () => {
    renderShow(null);
    const title = screen.getByRole("heading", { level: 1, name: "Rooftop Jazz" });
    const tickets = screen.getByText(/^panel for/);
    const about = screen.getByRole("heading", { name: "About this event" });

    expect(title.compareDocumentPosition(tickets) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(tickets.compareDocumentPosition(about) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
