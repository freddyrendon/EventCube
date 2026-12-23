import { connect } from "react-redux";
import { fetchEvent, deleteEvent } from "../../actions/event_action";
import { logout } from "../../actions/session";
import EventShow from "./event_show";
import { withRouterProps } from "../../util/route_util";

const mSTP = (state, ownProps) => {
    return {
        event: state.entities.events[ownProps.match.params.eventId],
        currentUser: state.session.currentUser
    }
};

const mDTP = dispatch => ({
    fetchEvent: eventId => dispatch(fetchEvent(eventId)),
    logout: () => dispatch(logout()),
    deleteEvent: eventId => dispatch(deleteEvent(eventId))
});

export default withRouterProps(connect(mSTP, mDTP)(EventShow));