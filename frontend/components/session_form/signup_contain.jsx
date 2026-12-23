import { connect } from "react-redux";
import { DEMO_USER } from "../nav_bar/nav_bar";
import { Link } from "react-router-dom";
import SessionForm from "./session_form";
import { withRouterProps } from "../../util/route_util";
import { login, signup, removeErrors } from "../../actions/session";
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
    formType: 'Sign up',
    navLink: <Link to="/login" state={ownProps.location?.state}>Log in</Link>,
})

const mDTP = dispatch => ({
    onDemo: () => dispatch(login(DEMO_USER)),
    processForm: (user) => dispatch(signup(user)),
    removeErrors: () => dispatch(removeErrors())
})

export default withRouterProps(connect(mSTP, mDTP)(SessionForm));