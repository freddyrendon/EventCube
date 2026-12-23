import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ScheduleVenueFields from "./schedule_venue_fields";

const values = {
  starts_at_local: "2027-01-16T19:00",
  ends_at_local: "2027-01-16T22:00",
  time_zone: "America/Chicago",
  venue_name: "The Roof",
  address: "5 Pier Rd",
  city: "Brooklyn",
};

describe("ScheduleVenueFields", () => {
  it("shows the current values", () => {
    render(<ScheduleVenueFields values={values} onChange={() => {}} />);

    expect(screen.getByLabelText("Starts").value).toBe("2027-01-16T19:00");
    expect(screen.getByLabelText("Ends").value).toBe("2027-01-16T22:00");
    expect(screen.getByLabelText("Time zone").value).toBe("America/Chicago");
    expect(screen.getByLabelText("Venue name").value).toBe("The Roof");
    expect(screen.getByLabelText("Address").value).toBe("5 Pier Rd");
    expect(screen.getByLabelText("City").value).toBe("Brooklyn");
  });

  it("reports changes by field name", () => {
    const onChange = vi.fn();
    render(<ScheduleVenueFields values={values} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("City"), { target: { value: "Austin" } });

    expect(onChange).toHaveBeenCalledWith("city", "Austin");
  });
});
