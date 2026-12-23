import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { EditEventPage } from "./edit_form_event_container";

vi.mock("../../util/category_util", () => ({ fetchCategories: () => Promise.resolve([]) }));

const event = { id: 23, event_title: "Lakefront Jazz Picnic", event_body: "x", category_id: 1, time_zone: "America/Chicago" };

describe("EditEventPage", () => {
  it("loads the event when it isn't in the store yet (page reload)", () => {
    const fetchEvent = vi.fn();
    render(<EditEventPage event={undefined} fetchEvent={fetchEvent} match={{ params: { eventId: "23" } }} />);

    expect(fetchEvent).toHaveBeenCalledWith("23");
  });

  it("shows the form once the event is loaded", () => {
    render(<EditEventPage event={event} fetchEvent={vi.fn()} match={{ params: { eventId: "23" } }}
      history={{ push: vi.fn() }} errors={[]} />);

    expect(screen.getByPlaceholderText("Event Title").value).toBe("Lakefront Jazz Picnic");
  });
});
