import { RECEIVE_EVENT, RECEIVE_EVENT_ERRORS, REMOVE_EVENT_ERRORS } from "../actions/event_action";

export default function eventErrorsReducer(state = [], action) {
  switch (action.type) {
    case RECEIVE_EVENT_ERRORS:
      return action.errors || [];
    case RECEIVE_EVENT:
    case REMOVE_EVENT_ERRORS:
      return [];
    default:
      return state;
  }
}
