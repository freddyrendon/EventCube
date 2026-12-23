import Loading from "../common/loading";
import EventCover from "../events/event_cover";
import ErrorState from "../common/error_state";
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cancelOrder, fetchOrders } from "../../util/order_util";
import { formatEventRange } from "../../util/event_time";
import { formatPrice } from "../../util/money";

function OrderCard({ order, canCancel, onCancelled }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState(null);
  const [working, setWorking] = useState(false);
  const { event } = order;
  const cancelled = order.status === "cancelled";

  const cancel = () => {
    setWorking(true);
    setError(null);
    cancelOrder(order.id)
      .then((updated) => onCancelled(updated))
      .catch((err) => setError((Array.isArray(err?.responseJSON) && err.responseJSON[0]) || "The order couldn't be cancelled."))
      .finally(() => { setWorking(false); setConfirming(false); });
  };

  return (
    <li className={`order-card${cancelled ? " order-cancelled" : ""}`}>
      <EventCover event={event} className="order-image" />
      <div className="order-body">
        <h3 className="order-title"><Link to={`/events/${event.id}`}>{event.event_title}</Link></h3>
        <p className="order-when">{formatEventRange(event.starts_at, event.ends_at, event.time_zone)}</p>
        <p className="order-where">{event.venue_name} · {event.city}</p>
        <ul className="order-items">
          {order.items.map((item) => <li key={item.name}>{item.quantity} × {item.name}</li>)}
        </ul>
        <p className="order-meta">
          Order <span className="order-code">{order.code}</span> · <span>{formatPrice(order.total_cents)}</span>
          {cancelled && <> · <span className="order-status">Cancelled</span></>}
        </p>
        {error && <p className="form-errors" role="alert">{error}</p>}
        {canCancel && !cancelled && (
          confirming ? (
            <div className="order-confirm">
              <span>Cancel this order and give up the tickets?</span>
              <button type="button" className="order-cancel-yes" disabled={working} onClick={cancel}>Yes, cancel {order.code}</button>
              <button type="button" className="order-cancel-no" onClick={() => setConfirming(false)}>Keep it</button>
            </div>
          ) : (
            <button type="button" className="order-cancel" onClick={() => setConfirming(true)}>Cancel order</button>
          )
        )}
      </div>
    </li>
  );
}

// The signed-in user's orders, upcoming first.
export default function MyTickets() {
  const location = useLocation();
  const placedOrder = location.state?.placedOrder;
  const [orders, setOrders] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = () => {
    setFailed(false);
    fetchOrders().then(setOrders).catch(() => setFailed(true));
  };
  useEffect(load, []);

  const replace = (updated) => setOrders((current) => ({
    ...current, upcoming: current.upcoming.map((o) => (o.id === updated.id ? updated : o)),
  }));

  if (failed) return <div className="my-tickets"><h1>My tickets</h1><ErrorState message="Your tickets couldn't be loaded." onRetry={load} /></div>;
  if (!orders) return <div className="my-tickets"><h1>My tickets</h1><Loading label="Loading your tickets" /></div>;

  const none = orders.upcoming.length === 0 && orders.past.length === 0;

  return (
    <div className="my-tickets">
      <h1>My tickets</h1>
      {placedOrder && <p className="order-placed" role="status">You're going! Order {placedOrder} is confirmed.</p>}
      {none ? (
        <p>You don't have any tickets yet. <Link to="/events">Find events</Link></p>
      ) : (
        <>
          <section aria-labelledby="upcoming-heading">
            <h2 id="upcoming-heading">Upcoming</h2>
            {orders.upcoming.length === 0 ? <p>No upcoming events.</p> : (
              <ul className="order-list">
                {orders.upcoming.map((o) => <OrderCard key={o.id} order={o} canCancel={new Date(o.event.starts_at) > new Date()} onCancelled={replace} />)}
              </ul>
            )}
          </section>
          {orders.past.length > 0 && (
            <section aria-labelledby="past-heading">
              <h2 id="past-heading">Past</h2>
              <ul className="order-list">
                {orders.past.map((o) => <OrderCard key={o.id} order={o} canCancel={false} onCancelled={replace} />)}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
