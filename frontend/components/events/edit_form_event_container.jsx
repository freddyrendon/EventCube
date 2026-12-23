import React, { useEffect } from "react";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { clearEventErrors, fetchEvent, updateEvent } from "../../actions/event_action";
import EditEvent from "./edit_form_event";
import { withRouterProps } from "../../util/route_util";

// Loads the event first when the page is opened directly (e.g. after a reload).
export function EditEventPage(props) {
  const eventId = props.match.params.eventId;

  useEffect(() => {
    if (!props.event) props.fetchEvent(eventId);
  }, [eventId]);

  if (!props.event) return null;
  if (props.event.seeded || !props.currentUser || props.currentUser.id !== props.event.host_id) {
    const message = props.event.seeded
      ? "This is a demo event, so it can't be edited. Create your own event to try editing."
      : "Only the host can edit this event.";
    return (
      <div className="edit-blocked">
        <p>{message}</p>
        <Link to={`/events/${props.event.id}`}>Back to the event</Link>
      </div>
    );
  }
  return <EditEvent key={props.event.id} {...props} />;
}

const mSTP = (state, ownProps) => ({
  event: state.entities.events[ownProps.match.params.eventId],
  errors: state.errors.events,
  currentUser: state.session.currentUser,
});

const mDTP = (dispatch) => ({
  fetchEvent: (eventId) => dispatch(fetchEvent(eventId)),
  clearEventErrors: () => dispatch(clearEventErrors()),
  updateEvent: (formData, eventId) => dispatch(updateEvent(formData, eventId)),
});

export default withRouterProps(connect(mSTP, mDTP)(EditEventPage));
