import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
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
});
