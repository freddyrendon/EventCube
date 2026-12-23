import { configureStore as configureToolkitStore } from "@reduxjs/toolkit";
import logger from "redux-logger";
import rootReducer from "../reducers/root_reducer";

const configureStore = (preloadedState = {}) =>
  configureToolkitStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => {
      // The existing reducers store FormData-free plain objects, but older actions carry
      // non-serializable values (errors from fetch), so keep the checks quiet in tests/dev.
      const middleware = getDefaultMiddleware({ serializableCheck: false, immutableCheck: false });
      return process.env.NODE_ENV === "development" ? middleware.concat(logger) : middleware;
    },
  });

export default configureStore;
