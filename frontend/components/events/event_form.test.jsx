import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import EventForm from "./event_form";

vi.mock("../../util/category_util", () => ({ fetchCategories: () => Promise.resolve([{ id: 3, title: "Music" }]) }));

const saved = {
  id: 7, category_id: 3, event_title: "Rooftop Jazz", event_body: "Live jazz", time_zone: "America/New_York",
  starts_at_local: "2027-01-15T19:00", ends_at_local: "2027-01-15T22:00", venue_name: "Roof", address: "", city: "Brooklyn",
  photoUrl: "https://example.com/jazz.jpg",
  ticket_types: [{ id: 4, name: "VIP", price_cents: 6000, quantity: 20, sales_end_at_local: "2027-01-14T23:00" }],
};

const submitted = async (onSubmit, container) => {
  fireEvent.submit(container.querySelector("form"));
  await waitFor(() => expect(onSubmit).toHaveBeenCalled());
  return onSubmit.mock.calls[0][0];
};

describe("EventForm", () => {
  it("labels every field, grouped into sections", () => {
    render(<EventForm initialEvent={saved} onSubmit={vi.fn()} submitLabel="Save changes" errors={[]} />);

    ["Title", "Description", "Category", "Starts", "Ends", "Time zone", "Venue name", "City", "Photo"].forEach((label) =>
      expect(screen.getByLabelText(label)).toBeTruthy());
    ["Basics", "When and where", "Tickets", "Photo"].forEach((name) => expect(screen.getByRole("group", { name })).toBeTruthy());
    expect(screen.getByRole("button", { name: "Save changes" })).toBeTruthy();
  });

  it("round-trips a ticket's sales end", async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    const { container } = render(<EventForm initialEvent={saved} onSubmit={onSubmit} submitLabel="Save" errors={[]} />);

    expect(screen.getByLabelText("Sales end 1").value).toBe("2027-01-14T23:00");
    fireEvent.change(screen.getByLabelText("Sales end 1"), { target: { value: "2027-01-13T12:00" } });
    const formData = await submitted(onSubmit, container);

    expect(formData.get("event[ticket_types_attributes][0][sales_end_at_local]")).toBe("2027-01-13T12:00");
  });

  it("keeps the current photo unless a new one is chosen", async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    const { container } = render(<EventForm initialEvent={saved} onSubmit={onSubmit} submitLabel="Save" errors={[]} />);

    expect(screen.getByRole("img", { name: "Current photo" }).getAttribute("src")).toBe("https://example.com/jazz.jpg");
    const formData = await submitted(onSubmit, container);

    expect(formData.has("event[photo]")).toBe(false);
  });

  it("drops an earlier photo when a later pick is refused", async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    const { container } = render(<EventForm initialEvent={{ ...saved, photoUrl: null }} onSubmit={onSubmit} submitLabel="Save" errors={[]} />);
    const input = screen.getByLabelText("Photo");

    fireEvent.change(input, { target: { files: [new File(["x"], "ok.png", { type: "image/png" })] } });
    fireEvent.change(input, { target: { files: [new File(["x"], "doc.pdf", { type: "application/pdf" })] } });
    expect(screen.getByText("Photo must be a JPEG, PNG, WebP or GIF image")).toBeTruthy();
    const formData = await submitted(onSubmit, container);

    expect(formData.has("event[photo]")).toBe(false);
  });

  it("sends every field the old forms sent", async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    const { container } = render(<EventForm initialEvent={saved} onSubmit={onSubmit} submitLabel="Save" errors={[]} />);
    const formData = await submitted(onSubmit, container);

    expect(Object.fromEntries([...formData.entries()].filter(([k]) => !k.includes("ticket_types")))).toEqual({
      "event[category_id]": "3", "event[event_title]": "Rooftop Jazz", "event[event_body]": "Live jazz",
      "event[time_zone]": "America/New_York", "event[starts_at_local]": "2027-01-15T19:00", "event[ends_at_local]": "2027-01-15T22:00",
      "event[venue_name]": "Roof", "event[address]": "", "event[city]": "Brooklyn",
    });
  });

  it("tells the visitor when saving fails outright, and lets them try again", async () => {
    const onSubmit = vi.fn(() => Promise.reject(new Error("offline")));
    const { container } = render(<EventForm initialEvent={saved} onSubmit={onSubmit} submitLabel="Save" errors={[]} />);
    fireEvent.submit(container.querySelector("form"));
    expect(await screen.findByText("Your event couldn't be saved. Please try again.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Save" }).disabled).toBe(false);
  });
});
