import { connect } from "react-redux";
import { createEvent, clearEventErrors } from "../../actions/event_action";
import { logout } from "../../actions/session";
import CreateEvent from "./create_form_event";
import { withRouterProps } from "../../util/route_util";

const mSTP = state => ({
    event: { event_title: '', event_body: '', photoUrl: null },
    currentUser: state.session.currentUser.id,
    errors: state.errors.events
});

const mDTP = dispatch => ({
    createEvent: event => dispatch(createEvent(event)),
    logout: () => dispatch(logout),
    clearEventErrors: () => dispatch(clearEventErrors())
});

export default withRouterProps(connect(mSTP, mDTP)(CreateEvent));