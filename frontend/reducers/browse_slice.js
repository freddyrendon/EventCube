import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as EventAPIUtil from "../util/event_util";
import { receiveEvents } from "../actions/event_action";

// One page of the public events list. The events themselves live in entities.events;
// this keeps their order and the paging info for the current filters.
export const browseEvents = createAsyncThunk("browse/load", async (filters, { dispatch }) => {
  const response = await EventAPIUtil.fetchEvents(filters);
  dispatch(receiveEvents(response));
  return response;
});

const initialState = { ids: [], page: 1, totalPages: 1, totalCount: 0, cities: [], status: "idle", requestId: null };

const browseSlice = createSlice({
  name: "browse",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(browseEvents.pending, (state, action) => {
        state.status = "loading";
        state.requestId = action.meta.requestId;
      })
      .addCase(browseEvents.fulfilled, (state, action) => {
        // Filters can change faster than responses arrive; only the latest request counts.
        if (action.meta.requestId !== state.requestId) return;
        const { events, page, total_pages, total_count, cities } = action.payload;
        Object.assign(state, {
          ids: events.map((event) => event.id), page, totalPages: total_pages, totalCount: total_count, cities, status: "loaded",
        });
      })
      .addCase(browseEvents.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = "failed";
      });
  },
});

export default browseSlice.reducer;
