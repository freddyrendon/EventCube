import { combineReducers } from '@reduxjs/toolkit';
import browseReducer from './browse_slice';

import entitiesReducer from './entities_reducer';
import sessionReducer from './session';
import errorsReducer from './errors_reducer';

const rootReducer = combineReducers({
    entities: entitiesReducer,
    session: sessionReducer,
    errors: errorsReducer,
    browse: browseReducer
});

export default rootReducer;