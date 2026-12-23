import React from "react";

let nextKey = 0;
const newKey = () => `new-${(nextKey += 1)}`;

// Editable rows: { key, id?, name, price (dollars, as typed), quantity, salesEnd (local, optional), _destroy? }
export const newTicketTypeRows = () => [{ key: newKey(), name: "General Admission", price: "0", quantity: "100", salesEnd: "" }];

export const ticketTypeRowsFrom = (event) =>
  (event.ticket_types || []).map((type) => ({
    key: String(type.id), id: type.id, name: type.name,
    price: (type.price_cents / 100).toFixed(type.price_cents % 100 === 0 ? 0 : 2), quantity: String(type.quantity),
    salesEnd: type.sales_end_at_local || "",
  }));

const toCents = (price) => {
  const trimmed = String(price).trim();
  return /^\d+(\.\d{1,2})?$/.test(trimmed) ? String(Math.round(parseFloat(trimmed) * 100)) : trimmed;
};

// Adds the rows to the event form as Rails nested attributes.
export function appendTicketTypes(formData, rows) {
  rows.forEach((row, i) => {
    const field = (name) => `event[ticket_types_attributes][${i}][${name}]`;
    if (row.id) formData.append(field("id"), String(row.id));
    if (row._destroy) {
      formData.append(field("_destroy"), "1");
      return;
    }
    formData.append(field("name"), row.name);
    formData.append(field("price_cents"), toCents(row.price));
    formData.append(field("quantity"), row.quantity);
    formData.append(field("sales_end_at_local"), row.salesEnd || "");
  });
}

export default function TicketTypeFields({ rows, onChange }) {
  const update = (key, changes) => onChange(rows.map((row) => (row.key === key ? { ...row, ...changes } : row)));
  const remove = (row) => onChange(row.id ? rows.map((r) => (r.key === row.key ? { ...r, _destroy: true } : r)) : rows.filter((r) => r.key !== row.key));
  const visible = rows.filter((row) => !row._destroy);

  return (
    <fieldset className="ticket-type-fields">
      <legend>Tickets</legend>
      <p className="field-hint">Use 0 for free tickets. Sales end at the start of the event unless you pick an earlier time. Checkout is a demo, so no one is charged.</p>
      {visible.map((row, i) => (
        <div key={row.key} className="ticket-type-row">
          <label>
            <span>Ticket name</span>
            <input aria-label={`Ticket name ${i + 1}`} value={row.name} onChange={(e) => update(row.key, { name: e.target.value })} />
          </label>
          <label>
            <span>Price (USD)</span>
            <input aria-label={`Price (USD) ${i + 1}`} inputMode="decimal" value={row.price} onChange={(e) => update(row.key, { price: e.target.value })} />
          </label>
          <label>
            <span>Quantity</span>
            <input aria-label={`Quantity ${i + 1}`} type="number" min="1" value={row.quantity} onChange={(e) => update(row.key, { quantity: e.target.value })} />
          </label>
          <label>
            <span>Sales end (optional)</span>
            <input aria-label={`Sales end ${i + 1}`} type="datetime-local" value={row.salesEnd || ""} onChange={(e) => update(row.key, { salesEnd: e.target.value })} />
          </label>
          <button type="button" className="ticket-type-remove" aria-label={`Remove ${row.name || `ticket type ${i + 1}`}`} onClick={() => remove(row)}>Remove</button>
        </div>
      ))}
      <button type="button" className="ticket-type-add" onClick={() => onChange([...rows, { key: newKey(), name: "", price: "0", quantity: "50" }])}>
        Add a ticket type
      </button>
    </fieldset>
  );
}
