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
});
