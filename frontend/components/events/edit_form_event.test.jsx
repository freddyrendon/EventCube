import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EditEvent from "./edit_form_event";

vi.mock("../../util/category_util", () => ({ fetchCategories: () => Promise.resolve([]) }));

const event = {
  id: 7,
  host_id: 1,
  category_id: 3,
  event_title: "Rooftop Jazz",
  event_body: "Live jazz on the roof",
  location: "Brooklyn, NY",
  event_start_date: "2027-01-15",
  event_start_time: "19:00",
  photoUrl: null,
  ticket_types: [{ id: 4, name: "VIP", price_cents: 6000, quantity: 20 }],
};

describe("EditEvent", () => {
  it("pre-fills the title field with the event's title", () => {
    render(
      <MemoryRouter>
        <EditEvent event={event} updateEvent={vi.fn()} history={{ push: vi.fn() }} />
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText("Event Title").value).toBe("Rooftop Jazz");
  });

  it("shows the event's ticket types and sends edits with their ids", async () => {
    const updateEvent = vi.fn(() => Promise.resolve({ type: "RECEIVE_EVENT", event: { id: 7 } }));
    const { container } = render(
      <MemoryRouter>
        <EditEvent event={event} updateEvent={updateEvent} history={{ push: vi.fn() }} />
      </MemoryRouter>
    );

    expect(screen.getByLabelText("Ticket name 1").value).toBe("VIP");
    expect(screen.getByLabelText("Price (USD) 1").value).toBe("60");
    fireEvent.change(screen.getByLabelText("Quantity 1"), { target: { value: "30" } });
    fireEvent.submit(container.querySelector("form"));

    await waitFor(() => expect(updateEvent).toHaveBeenCalled());
    const formData = updateEvent.mock.calls[0][0];
    expect(formData.get("event[ticket_types_attributes][0][id]")).toBe("4");
    expect(formData.get("event[ticket_types_attributes][0][quantity]")).toBe("30");
  });
});
