import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createOrder } from "../../util/order_util";
import { fetchEvent } from "../../actions/event_action";
import { formatPrice } from "../../util/money";

export const MAX_TICKETS = 10;
const FEW_LEFT = 10;

// Ticket picker and demo checkout for one event.
export default function TicketsPanel({ event }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loggedIn = useSelector((state) => Boolean(state.session.currentUser?.id));
  const [counts, setCounts] = useState({});
  const [error, setError] = useState(null);
  const [placing, setPlacing] = useState(false);

  const types = event.ticket_types || [];
  if (new Date(event.ends_at) < new Date()) {
    return <div className="tickets-panel"><p className="tickets-note">This event has ended.</p></div>;
  }
  if (types.length === 0) {
    return <div className="tickets-panel"><p className="tickets-note">No tickets are available for this event.</p></div>;
  }

  const totalTickets = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const totalCents = types.reduce((sum, type) => sum + (counts[type.id] || 0) * type.price_cents, 0);
  const change = (type, delta) => {
    setError(null);
    setCounts((current) => ({ ...current, [type.id]: Math.max(0, (current[type.id] || 0) + delta) }));
  };

  const checkout = () => {
    if (!loggedIn) {
      navigate("/login", { state: { from: `/events/${event.id}` } });
      return;
    }
    const items = types.filter((type) => counts[type.id] > 0).map((type) => ({ ticket_type_id: type.id, quantity: counts[type.id] }));
    setPlacing(true);
    createOrder({ event_id: event.id, items })
      .then((order) => navigate("/tickets", { state: { placedOrder: order.code } }))
      .catch((err) => {
        setError((Array.isArray(err?.responseJSON) && err.responseJSON[0]) || "Your order couldn't be placed. Please try again.");
        dispatch(fetchEvent(event.id)).catch(() => {}); // refresh what's left
      })
      .finally(() => setPlacing(false));
  };

  return (
    <div className="tickets-panel">
      <h2 className="tickets-heading">Tickets</h2>
      <ul className="ticket-types">
        {types.map((type) => {
          const count = counts[type.id] || 0;
          const soldOut = type.remaining === 0;
          const status = !type.on_sale ? "Sales ended" : soldOut ? "Sold out" : null;
          const canAdd = count < type.remaining && totalTickets < MAX_TICKETS;
          return (
            <li key={type.id} className="ticket-type">
              <div className="ticket-type-info">
                <p className="ticket-type-name">{type.name}</p>
                <p className="ticket-type-price">{formatPrice(type.price_cents)}</p>
                {!status && type.remaining <= FEW_LEFT && <p className="ticket-type-left">Only {type.remaining} left</p>}
              </div>
              {status ? (
                <span className="ticket-type-status">{status}</span>
              ) : (
                <div className="ticket-stepper">
                  <button type="button" aria-label={`Remove one ${type.name}`} disabled={count === 0} onClick={() => change(type, -1)}>−</button>
                  <span aria-label={`${type.name} quantity`} aria-live="polite">{count}</span>
                  <button type="button" aria-label={`Add one ${type.name}`} disabled={!canAdd} onClick={() => change(type, 1)}>+</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {totalTickets > 0 && <p className="tickets-total">Total: {formatPrice(totalCents)}</p>}
      {totalCents > 0 && <p className="tickets-demo-note">Demo checkout — no card is charged.</p>}
      {totalTickets >= MAX_TICKETS && <p className="tickets-note">Up to {MAX_TICKETS} tickets per order.</p>}
      {error && <p className="form-errors" role="alert">{error}</p>}

      <button type="button" className="tickets-checkout" disabled={totalTickets === 0 || placing} onClick={checkout}>
        {placing ? "Placing order…" : "Get tickets"}
      </button>
    </div>
  );
}
