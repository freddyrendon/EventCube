import React, { useEffect, useState } from "react";
import EventCover from "./event_cover";
import Loading from "../common/loading";
import ErrorState from "../common/error_state";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faEdit, faCalendar, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import SaveButton from "../likes/save_button";
import TicketsPanel from "../tickets/tickets_panel";
import { formatEventRange } from "../../util/event_time";

export const mapUrl = (event) => {
  const place = [event.venue_name, event.address, event.city].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
};

const firstMessage = (err, fallback) => (Array.isArray(err?.responseJSON) && err.responseJSON[0]) || fallback;

function EventShow(props) {
  const eventId = props.match.params.eventId;
  const [notFound, setNotFound] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [actionError, setActionError] = useState(null);

  // A 404 means the event is gone; anything else gets a retry.
  const load = () => {
    setLoadFailed(false);
    Promise.resolve(props.fetchEvent(eventId)).catch((err) => {
      if (err && err.status === 404) setNotFound(true); else setLoadFailed(true);
    });
  };

  useEffect(() => {
    setNotFound(false);
    setActionError(null);
    load();
  }, [eventId]);

  const { event } = props;

  if (!event) {
    if (loadFailed) return <ErrorState message="This event couldn't be loaded." onRetry={load} />;
    if (!notFound) return <Loading label="Loading event" />;
    return (
      <div className="event-not-found">
        <h1>We couldn't find that event.</h1>
        <p>It may have ended or been removed.</p>
        <Link to="/events">Browse events</Link>
      </div>
    );
  }

  const isHost = !!props.currentUser && props.currentUser.id === event.host_id;
  const loginThenBack = () => props.history.push("/login", { state: { from: `/events/${event.id}` } });

  const removeEvent = () => {
    setActionError(null);
    props.deleteEvent(event.id)
      .then(() => props.history.push("/organizer"))
      .catch((err) => setActionError(firstMessage(err, "The event couldn't be deleted. Please try again.")));
  };

  const when = formatEventRange(event.starts_at, event.ends_at, event.time_zone);

  return (
    <div className="event-page">
      <div className="event-hero">
        <EventCover event={event} className="event-hero-image" />
      </div>

      <div className="event-layout">
        {/* Source order is head, sidebar, details: phones read it top to bottom; the grid
            places the sidebar beside both on wider screens. */}
        <div className="event-head">
          {event.category && (
            <Link to={`/events?category=${event.category.slug}`} className="event-category-chip">{event.category.title}</Link>
          )}
          <h1 className="basics-title">{event.event_title}</h1>
          {event.host && <p className="event-host">By {event.host.first_name}</p>}

          {isHost && event.seeded && (
            <p className="demo-event-note">
              This is a demo event, so it can't be edited or deleted. Create your own to try editing.
            </p>
          )}

          {isHost && (
            <p><Link to={`/organizer/events/${event.id}`} className="manage-link">Manage event</Link></p>
          )}

          {isHost && !event.seeded && (
            <div className="event-host-actions">
              <Link to={`/events/${event.id}/edit`} className="edit-button">
                <FontAwesomeIcon icon={faEdit} /> Edit Event
              </Link>
              <button type="button" className="delete-button" onClick={removeEvent}>
                <FontAwesomeIcon icon={faTrash} /> Delete Event
              </button>
            </div>
          )}
          {actionError && <p className="form-errors" role="alert">{actionError}</p>}
        </div>

        <aside className="event-sidebar">
          <p className="event-sidebar-when">{when}</p>
          <p className="event-sidebar-where">{event.venue_name} · {event.city}</p>
          <TicketsPanel key={event.id} event={event} />
          <div className="event-sidebar-save">
            <SaveButton eventId={event.id} onLoginRequired={loginThenBack} />
            <span>Save this event</span>
          </div>
        </aside>

        <div className="event-details">
          <section className="event-section">
            <h2>Date and time</h2>
            <p><FontAwesomeIcon icon={faCalendar} /> {when}</p>
          </section>

          <section className="event-section">
            <h2>Location</h2>
            <p className="event-venue"><FontAwesomeIcon icon={faLocationDot} /> {event.venue_name}</p>
            {event.address && <p>{event.address}</p>}
            <p>{event.city}</p>
            <a href={mapUrl(event)} target="_blank" rel="noopener noreferrer">View map</a>
          </section>

          <section className="event-section">
            <h2>About this event</h2>
            <p className="event-body">{event.event_body}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default EventShow;
