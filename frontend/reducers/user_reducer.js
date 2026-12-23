import { RECEIVE_CURRENT_USER, LOGOUT_CURRENT_USER, SESSION_EXPIRED } from '../actions/session';


const usersReducer = (state = {}, action) => {
    Object.freeze(state);
    switch (action.type) {
        case RECEIVE_CURRENT_USER:
            return Object.assign({}, state, { [action.currentUser.id]: action.currentUser });
        case LOGOUT_CURRENT_USER:
        case SESSION_EXPIRED:
            return {}
        default:
            return state;
    }
};

export default usersReducer;