import { combineReducers } from "@reduxjs/toolkit";

import sessionErrorsReducer from "./session_errors_reducer";
import eventErrorsReducer from "./event_errors_reducer";

export default combineReducers({
  session: sessionErrorsReducer,
  events: eventErrorsReducer,
});
