import { connect } from "react-redux";
import { DEMO_USER } from "../nav_bar/nav_bar";
import { Link } from "react-router-dom";
import SessionForm from "./session_form";
import { withRouterProps } from "../../util/route_util";
import { acknowledgeExpiry, login, removeErrors } from "../../actions/session";
import React from "react";

// Switching between log in and sign up keeps where the visitor was headed (state.from).
const mSTP = ({ errors, session }, ownProps) => ({
    sessionExpired: !!session.expired,
    information: {
        email: '',
        password: '',
        first_name: '',
        last_name: '',
    },
    errors: errors.session,
    formType: 'Log in',
    navLink: <Link to="/signup" state={ownProps.location?.state}>Sign up</Link>,
})

const mDTP = dispatch => ({
    onDemo: () => dispatch(login(DEMO_USER)),
    processForm: (user) => dispatch(login(user)),
    // Leaving the login page clears its errors and the one-time "session ended" notice.
    removeErrors: () => { dispatch(removeErrors()); dispatch(acknowledgeExpiry()); }
})

export default withRouterProps(connect(mSTP, mDTP)(SessionForm));