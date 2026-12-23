import React from "react";
import EventCover from "./event_cover";
import { Link, useLocation, useNavigate } from "react-router-dom";
import SaveButton from "../likes/save_button";
import { formatEventDate, formatEventTime } from "../../util/event_time";

// headingLevel follows the page outline: 2 under Browse's h1, 3 inside a home page section.
export default function EventCard({ event, headingLevel = 3 }) {
  const Title = `h${headingLevel}`;
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <article className="event-card">
      <Link to={`/events/${event.id}`} className="event-card-link">
        <EventCover event={event} className="event-card-image" loading="lazy" />
        <div className="event-card-body">
          {event.category && <p className="event-card-category">{event.category.title}</p>}
          <Title className="event-card-title">{event.event_title}</Title>
          <p className="event-card-date">
            {formatEventDate(event.starts_at, event.time_zone)} · {formatEventTime(event.starts_at, event.time_zone)}
          </p>
          <p className="event-card-place">{event.venue_name} · {event.city}</p>
        </div>
      </Link>
      <div className="event-card-save">
        <SaveButton eventId={event.id}
          onLoginRequired={() => navigate("/login", { state: { from: location.pathname + location.search } })} />
      </div>
    </article>
  );
}
