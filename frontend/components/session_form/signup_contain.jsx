import { connect } from "react-redux";
import { Link } from "react-router-dom";
import SessionForm from "./session_form";
import { withRouterProps } from "../../util/route_util";
import { signup, removeErrors } from "../../actions/session";
import React from "react";

// Switching between log in and sign up keeps where the visitor was headed (state.from).
const mSTP = ({ errors }, ownProps) => ({
    information: {
        email: '',
        password: '',
        first_name: '',
        last_name: '',
    },
    errors: errors.session,
    formType: 'Sign up',
    navLink: <Link to="/login" className="signin-text" state={ownProps.location?.state}>log in</Link>,
})

const mDTP = dispatch => ({
    processForm: (user) => dispatch(signup(user)),
    removeErrors: () => dispatch(removeErrors())
})

export default withRouterProps(connect(mSTP, mDTP)(SessionForm));