import React, { useEffect, useState } from "react";
import Loading from "../common/loading";
import ErrorState from "../common/error_state";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchEvents } from "../../actions/event_action";
import { selectEventsByStart } from "../../selectors/events";
import { formatEventDate, formatEventTime } from "../../util/event_time";
import SaveButton from "./save_button";

// The logged-in user's saved (hearted) events.
export default function SavedEvents() {
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.session.currentUser?.id);
  const likes = useSelector((state) => state.entities.likes);
  const events = useSelector(selectEventsByStart);

  const [status, setStatus] = useState("loading");
  const load = () => {
    setStatus("loading");
    Promise.resolve(dispatch(fetchEvents({ saved: 1 }))).then(() => setStatus("loaded"), () => setStatus("failed"));
  };
  useEffect(load, []);

  const savedIds = new Set(Object.values(likes).filter((l) => l.user_id === userId).map((l) => l.event_id));
  const saved = events.filter((event) => savedIds.has(event.id));

  return (
    <div className="saved-events">
      <h1>Saved events</h1>
      {status === "loading" && <Loading label="Loading saved events" />}
      {status === "failed" && <ErrorState message="Your saved events couldn't be loaded." onRetry={load} />}
      {status !== "loaded" ? null : saved.length === 0 ? (
        <p>Nothing saved yet. Tap the heart on any event to keep it here. <Link to="/events">Browse events</Link></p>
      ) : (
        <ul>
          {saved.map((event) => (
            <li key={event.id} className="saved-event">
              <Link to={`/events/${event.id}`}>{event.event_title}</Link>
              <span> · {formatEventDate(event.starts_at, event.time_zone)} · {formatEventTime(event.starts_at, event.time_zone)} · {event.city}</span>
              <SaveButton eventId={event.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
