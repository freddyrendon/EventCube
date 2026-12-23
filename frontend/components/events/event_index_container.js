import { connect } from "react-redux";
import { fetchEvents } from "../../actions/event_action";
import { fetchLikes } from "../../actions/like_action";
import { selectEventsByStart } from "../../selectors/events";
import EventIndex from "./event_index";

const mSTP = (state) => ({
  events: selectEventsByStart(state),
});

const mDTP = (dispatch) => ({
  fetchEvents: () => dispatch(fetchEvents()),
  fetchLikes: () => dispatch(fetchLikes()),
});

export default connect(mSTP, mDTP)(EventIndex);
