import React, { useEffect } from "react";
import EventForm from "./event_form";
import { RECEIVE_EVENT } from "../../actions/event_action";

export default function CreateEvent({ createEvent, errors, history, clearEventErrors }) {
  useEffect(() => { window.scrollTo?.(0, 0); return () => clearEventErrors && clearEventErrors(); }, []);

  // The thunk resolves with the dispatched action, success or not.
  const save = (formData) => createEvent(formData).then((action) => {
    if (action && action.type === RECEIVE_EVENT) history.push(`/events/${action.event.id}`);
  });

  return (
    <div className="event-form-page">
      <h1>Create an event</h1>
      <EventForm onSubmit={save} submitLabel="Publish event" errors={errors} />
    </div>
  );
}
