import {
    logIn, 
    logOut,
    signUp
} from '../util/session';
import { fetchLikes, clearLikes } from './like_action';

/// const 
export const RECEIVE_CURRENT_USER = 'RECEIVE_CURRENT_USER';
export const LOGOUT_CURRENT_USER = 'LOGOUT_CURRENT_USER'; 
export const SESSION_EXPIRED = 'SESSION_EXPIRED';
export const SESSION_EXPIRY_SEEN = 'SESSION_EXPIRY_SEEN';
export const RECEIVE_SESSION_ERRORS = 'RECEIVE_SESSION_ERRORS';
export const CLEAR_SESSION_ERRORS = 'CLEAR_SESSION_ERRORS';

/// action creators 

export const receiveCurrentUser = currentUser => ({
    type: RECEIVE_CURRENT_USER,
    currentUser
});

export const logoutCurrentUser = () => ({
    type: LOGOUT_CURRENT_USER,
});

export const receiveErrors = errors => ({
    type: RECEIVE_SESSION_ERRORS,
    errors
});

export const clearErrors = () => ({
    type: CLEAR_SESSION_ERRORS,
});

//// thunks 

export const signup = user => dispatch => (
    signUp(user).then(user => {
        dispatch(receiveCurrentUser(user));
        return dispatch(fetchLikes());
    }, err => (
        dispatch(receiveErrors(err.responseJSON))
    ))
);

export const login = user => dispatch => (
    logIn(user).then(user => {
        dispatch(receiveCurrentUser(user));
        return dispatch(fetchLikes());
    }, err => (
        dispatch(receiveErrors(err.responseJSON))
    ))
);

// Forget the logged-in user in this browser (after logout, or when the server says the
// session is gone, e.g. the shared demo account logged in somewhere else).
// The login page then says why the visitor was logged out.
export const expireSession = () => dispatch => {
    dispatch(clearLikes());
    dispatch({ type: SESSION_EXPIRED });
};

// The login page has shown "your session ended"; don't show it again on a later visit.
export const acknowledgeExpiry = () => ({ type: SESSION_EXPIRY_SEEN });

// Logs out in the browser even if the server already ended the session.
export const logout = () => dispatch => (
    logOut().catch(() => {}).then(() => {
        dispatch(clearLikes());
        dispatch(logoutCurrentUser());
    })
);

export const removeErrors = () => dispatch => (
    dispatch(receiveErrors([]))
)