import React, { useEffect, useState } from "react";
import Loading from "../common/loading";
import ErrorState from "../common/error_state";
import { Link } from "react-router-dom";
import { fetchMyEvents } from "../../util/organizer_util";
import { formatEventDate, formatEventTime } from "../../util/event_time";
import { formatMoney } from "../../util/money";

export function SoldBar({ sold, capacity }) {
  const percent = capacity > 0 ? Math.round((sold / capacity) * 100) : 0;
  return (
    <div className="sold-bar" role="progressbar" aria-label="Tickets sold" aria-valuemin={0} aria-valuemax={Math.max(capacity, 1)} aria-valuenow={sold}>
      <div className="sold-bar-fill" style={{ width: `${percent}%` }} />
    </div>
  );
}

function EventRow({ event }) {
  return (
    <li className="organizer-row">
      <div className="organizer-row-main">
        <h3>
          <Link to={`/organizer/events/${event.id}`}>{event.event_title}</Link>
          {event.seeded && <span className="demo-tag">Demo</span>}
        </h3>
        <p>{formatEventDate(event.starts_at, event.time_zone)} · {formatEventTime(event.starts_at, event.time_zone)} · {event.city}</p>
      </div>
      <div className="organizer-row-stats">
        <p>{event.tickets_sold} / {event.capacity} sold</p>
        <SoldBar sold={event.tickets_sold} capacity={event.capacity} />
        <p className="organizer-revenue">{formatMoney(event.revenue_cents)} demo revenue</p>
      </div>
    </li>
  );
}

function EventSection({ title, events }) {
  if (events.length === 0) return null;
  const id = `organizer-${title.toLowerCase()}`;
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul className="organizer-list">{events.map((event) => <EventRow key={event.id} event={event} />)}</ul>
    </section>
  );
}

// The host's events with sales numbers.
export default function Dashboard() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = () => { setFailed(false); fetchMyEvents().then(setData).catch(() => setFailed(true)); };
  useEffect(load, []);

  if (failed) return <div className="organizer"><ErrorState message="Your events couldn't be loaded." onRetry={load} /></div>;
  if (!data) return <div className="organizer"><Loading label="Loading your events" /></div>;

  return (
    <div className="organizer">
      <div className="organizer-header">
        <h1>Your events</h1>
        <Link to="/events/new" className="organizer-create">Create an event</Link>
      </div>

      <section aria-labelledby="organizer-totals" className="organizer-totals">
        <h2 id="organizer-totals" className="visually-hidden">Totals</h2>
        <div><span className="stat-value">{data.totals.events}</span><span className="stat-label">Events</span></div>
        <div><span className="stat-value">{data.totals.tickets_sold}</span><span className="stat-label">Tickets sold</span></div>
        <div><span className="stat-value">{formatMoney(data.totals.revenue_cents)}</span><span className="stat-label">Demo revenue</span></div>
      </section>

      {data.totals.events === 0 ? (
        <p className="organizer-empty">You haven't created any events yet.</p>
      ) : (
        <>
          <EventSection title="Upcoming" events={data.upcoming} />
          <EventSection title="Past" events={data.past} />
        </>
      )}
    </div>
  );
}
