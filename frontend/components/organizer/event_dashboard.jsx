import React, { useEffect, useState } from "react";
import Loading from "../common/loading";
import ErrorState from "../common/error_state";
import { Link, useParams } from "react-router-dom";
import { fetchMyEvent } from "../../util/organizer_util";
import { formatEventRange } from "../../util/event_time";
import { formatMoney, formatPrice } from "../../util/money";
import { SoldBar } from "./dashboard";

// One of my events: sales by ticket type and who's coming.
export default function EventDashboard() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [failed, setFailed] = useState(null); // null, "missing" or "error"

  const load = () => {
    setEvent(null);
    setFailed(null);
    fetchMyEvent(eventId).then(setEvent).catch((err) => setFailed(err && err.status === 404 ? "missing" : "error"));
  };
  useEffect(load, [eventId]);

  if (failed === "error") {
    return <div className="organizer"><ErrorState message="This event couldn't be loaded." onRetry={load} /></div>;
  }
  if (failed === "missing") {
    return (
      <div className="organizer">
        <h1>We couldn't find that event.</h1>
        <Link to="/organizer">Back to your events</Link>
      </div>
    );
  }
  if (!event) return <div className="organizer"><Loading label="Loading event" /></div>;

  return (
    <div className="organizer">
      <p><Link to="/organizer">← Your events</Link></p>
      <div className="organizer-header">
        <div>
          <h1>{event.event_title}</h1>
          <p>{formatEventRange(event.starts_at, event.ends_at, event.time_zone)} · {event.venue_name} · {event.city}</p>
        </div>
        <div className="organizer-actions">
          <Link to={`/events/${event.id}`}>View event page</Link>
          {!event.seeded && <Link to={`/events/${event.id}/edit`} className="organizer-create">Edit event</Link>}
        </div>
      </div>
      {event.seeded && <p className="demo-event-note">This is a demo event, so it can't be edited or deleted. Its sales are real, though: try buying a ticket as another user.</p>}

      <section className="organizer-totals" aria-label="Totals">
        <div><span className="stat-value">{event.tickets_sold} / {event.capacity}</span><span className="stat-label">Tickets sold</span><SoldBar sold={event.tickets_sold} capacity={event.capacity} /></div>
        <div><span className="stat-value">{event.orders_count}</span><span className="stat-label">Orders</span></div>
        <div><span className="stat-value">{formatMoney(event.revenue_cents)}</span><span className="stat-label">Demo revenue</span></div>
      </section>

      <h2>Sales by ticket type</h2>
      <div className="table-scroll"><table className="organizer-table" aria-label="Sales by ticket type">
        <thead><tr><th scope="col">Ticket</th><th scope="col">Price</th><th scope="col">Sold</th><th scope="col">Revenue</th></tr></thead>
        <tbody>
          {event.ticket_types.map((type) => (
            <tr key={type.id}>
              <td>{type.name}</td><td>{formatPrice(type.price_cents)}</td>
              <td>{type.sold} / {type.quantity}</td><td>{formatMoney(type.revenue_cents)}</td>
            </tr>
          ))}
        </tbody>
      </table></div>

      <h2>Attendees</h2>
      {event.attendees.length === 0 ? <p>No one has tickets yet.</p> : (
        <div className="table-scroll"><table className="organizer-table" aria-label="Attendees">
          <thead><tr><th scope="col">Name</th><th scope="col">Tickets</th><th scope="col">Order</th><th scope="col">Ordered</th></tr></thead>
          <tbody>
            {event.attendees.map((a) => (
              <tr key={a.order_code}>
                <td>{a.name}</td><td>{a.tickets}</td><td className="order-code">{a.order_code}</td>
                <td>{new Date(a.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
