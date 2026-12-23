import React, { useState } from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TicketTypeFields, { appendTicketTypes, newTicketTypeRows, ticketTypeRowsFrom } from "./ticket_type_fields";

const Harness = ({ initial }) => {
  const [rows, setRows] = useState(initial);
  return <><TicketTypeFields rows={rows} onChange={setRows} /><pre data-testid="rows">{JSON.stringify(rows)}</pre></>;
};
const rows = () => JSON.parse(screen.getByTestId("rows").textContent);

describe("TicketTypeFields", () => {
  it("starts a new event with one free General Admission row", () => {
    expect(newTicketTypeRows()).toEqual([{ key: expect.any(String), name: "General Admission", price: "0", quantity: "100", salesEnd: "" }]);
  });

  it("turns an event's ticket types into editable rows with dollar prices", () => {
    expect(ticketTypeRowsFrom({ ticket_types: [{ id: 4, name: "VIP", price_cents: 6350, quantity: 20 }] }))
      .toEqual([{ key: "4", id: 4, name: "VIP", price: "63.50", quantity: "20", salesEnd: "" }]);
  });

  it("edits, adds and removes rows", () => {
    render(<Harness initial={newTicketTypeRows()} />);

    fireEvent.change(screen.getByLabelText("Ticket name 1"), { target: { value: "Early Bird" } });
    fireEvent.change(screen.getByLabelText("Price (USD) 1"), { target: { value: "12.5" } });
    fireEvent.click(screen.getByRole("button", { name: "Add a ticket type" }));
    fireEvent.change(screen.getByLabelText("Ticket name 2"), { target: { value: "VIP" } });
    fireEvent.click(screen.getByRole("button", { name: "Remove Early Bird" }));

    expect(rows().map((r) => r.name)).toEqual(["VIP"]);
  });

  it("marks saved rows for deletion instead of dropping them, and hides them", () => {
    render(<Harness initial={[{ key: "4", id: 4, name: "VIP", price: "60", quantity: "20" }, { key: "5", id: 5, name: "GA", price: "0", quantity: "50" }]} />);

    fireEvent.click(screen.getByRole("button", { name: "Remove VIP" }));

    expect(rows()[0]).toMatchObject({ id: 4, _destroy: true });
    expect(screen.queryByDisplayValue("VIP")).toBeNull();
  });
});

describe("appendTicketTypes", () => {
  it("sends rows as nested attributes with prices in cents", () => {
    const formData = new FormData();
    appendTicketTypes(formData, [
      { key: "a", name: "GA", price: "12.50", quantity: "100" },
      { key: "4", id: 4, name: "VIP", price: "60", quantity: "20", _destroy: true },
    ]);

    expect([...formData.entries()]).toEqual([
      ["event[ticket_types_attributes][0][name]", "GA"],
      ["event[ticket_types_attributes][0][price_cents]", "1250"],
      ["event[ticket_types_attributes][0][quantity]", "100"],
      ["event[ticket_types_attributes][0][sales_end_at_local]", ""],
      ["event[ticket_types_attributes][1][id]", "4"],
      ["event[ticket_types_attributes][1][_destroy]", "1"],
    ]);
  });

  it("passes a price that isn't a number through for the server to reject", () => {
    const formData = new FormData();
    appendTicketTypes(formData, [{ key: "a", name: "GA", price: "ten", quantity: "1" }]);

    expect(formData.get("event[ticket_types_attributes][0][price_cents]")).toBe("ten");
  });
});
