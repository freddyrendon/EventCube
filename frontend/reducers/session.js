
import {
    RECEIVE_CURRENT_USER,
    LOGOUT_CURRENT_USER,
    SESSION_EXPIRED,
    SESSION_EXPIRY_SEEN
} from '../actions/session'

const _nullSession = {
    currentUser: null,
}; 

export default (state = _nullSession, action) => {
    Object.freeze(state); 
    switch (action.type) {
        case RECEIVE_CURRENT_USER:
            return Object.assign({}, { currentUser: action.currentUser });
        case LOGOUT_CURRENT_USER:
            return _nullSession;
        case SESSION_EXPIRED:
            return { currentUser: null, expired: true };
        case SESSION_EXPIRY_SEEN:
            return state.expired ? { currentUser: state.currentUser } : state;
        default:
        return state
    }
}; 

