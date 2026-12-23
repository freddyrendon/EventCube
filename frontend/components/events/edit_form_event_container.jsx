import React, { useEffect } from "react";
import { connect } from "react-redux";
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
  return <EditEvent key={props.event.id} {...props} />;
}

const mSTP = (state, ownProps) => ({
  event: state.entities.events[ownProps.match.params.eventId],
  errors: state.errors.events,
});

const mDTP = (dispatch) => ({
  fetchEvent: (eventId) => dispatch(fetchEvent(eventId)),
  clearEventErrors: () => dispatch(clearEventErrors()),
  updateEvent: (formData, eventId) => dispatch(updateEvent(formData, eventId)),
});

export default withRouterProps(connect(mSTP, mDTP)(EditEventPage));
