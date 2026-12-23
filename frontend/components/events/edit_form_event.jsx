import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import EventForm from "./event_form";
import { RECEIVE_EVENT } from "../../actions/event_action";

export default function EditEvent({ event, updateEvent, errors, history, clearEventErrors }) {
  useEffect(() => { window.scrollTo?.(0, 0); return () => clearEventErrors && clearEventErrors(); }, []);

  const save = (formData) => updateEvent(formData, event.id).then((action) => {
    if (action && action.type === RECEIVE_EVENT) history.push(`/events/${event.id}`);
  });

  return (
    <div className="event-form-page">
      <p><Link to={`/events/${event.id}`}>← Back to the event</Link></p>
      <h1>Edit event</h1>
      <EventForm initialEvent={event} onSubmit={save} submitLabel="Save changes" errors={errors} />
    </div>
  );
}
