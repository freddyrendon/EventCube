import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CreateEvent from "./create_form_event";
import { RECEIVE_EVENT, RECEIVE_EVENT_ERRORS } from "../../actions/event_action";

vi.mock("../../util/category_util", () => ({ fetchCategories: () => Promise.resolve([]) }));

function renderForm(props) {
  const history = { push: vi.fn() };
  const utils = render(
    <CreateEvent event={{ event_title: "", event_body: "", photoUrl: null }} errors={[]} history={history}
      clearEventErrors={vi.fn()} {...props} />
  );
  return { history, ...utils };
}

describe("CreateEvent", () => {
  it("stays on the form when the save fails", async () => {
    const createEvent = vi.fn(() => Promise.resolve({ type: RECEIVE_EVENT_ERRORS, errors: ["Ends at must be after the start"] }));
    const { history, container } = renderForm({ createEvent });

    fireEvent.submit(container.querySelector("form"));

    await waitFor(() => expect(createEvent).toHaveBeenCalled());
    expect(history.push).not.toHaveBeenCalled();
  });

  it("goes to the new event after a successful save", async () => {
    const createEvent = vi.fn(() => Promise.resolve({ type: RECEIVE_EVENT, event: { id: 42 } }));
    const { history, container } = renderForm({ createEvent });

    fireEvent.submit(container.querySelector("form"));

    await waitFor(() => expect(history.push).toHaveBeenCalledWith("/events/42"));
  });

  it("shows the server's error messages", () => {
    renderForm({ createEvent: vi.fn(), errors: ["Ends at must be after the start"] });

    expect(screen.getByRole("alert").textContent).toContain("Ends at must be after the start");
  });

  it("sends a free General Admission ticket type by default", async () => {
    const createEvent = vi.fn(() => Promise.resolve({ type: RECEIVE_EVENT, event: { id: 42 } }));
    const { container } = renderForm({ createEvent });

    fireEvent.submit(container.querySelector("form"));

    await waitFor(() => expect(createEvent).toHaveBeenCalled());
    const formData = createEvent.mock.calls[0][0];
    expect(formData.get("event[ticket_types_attributes][0][name]")).toBe("General Admission");
    expect(formData.get("event[ticket_types_attributes][0][price_cents]")).toBe("0");
  });

  it("refuses a photo that's too big before uploading it", () => {
    const { container } = renderForm({ createEvent: vi.fn() });
    const big = new File(["x"], "huge.png", { type: "image/png" });
    Object.defineProperty(big, "size", { value: 6 * 1024 * 1024 });

    fireEvent.change(container.querySelector('input[type="file"]'), { target: { files: [big] } });

    expect(screen.getByText("Photo must be 5 MB or smaller")).toBeTruthy();
    expect(screen.getByText("JPEG, PNG, WebP or GIF, up to 5 MB.")).toBeTruthy();
  });
});
