import Loading from "../common/loading";
import ErrorState from "../common/error_state";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useSearchParams } from "react-router-dom";
import { browseEvents } from "../../reducers/browse_slice";
import EventCard from "./event_card";
import FilterBar from "./filter_bar";

const FILTER_KEYS = ["q", "category", "city", "date"];
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// The public events list. Filters live in the URL (?category=music&date=weekend&page=2),
// so a filtered view can be reloaded or shared. `embedded` shows just the first page (home).
export default function BrowsePage({ embedded = false }) {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const browse = useSelector((state) => state.browse);
  const eventsById = useSelector((state) => state.entities.events);

  const filters = {};
  FILTER_KEYS.forEach((key) => { if (searchParams.get(key)) filters[key] = searchParams.get(key); });
  if (!filters.q && searchParams.get("search")) filters.q = searchParams.get("search"); // pre-Phase 3 links
  const page = embedded ? undefined : searchParams.get("page") || undefined;
  const queryKey = embedded ? "" : searchParams.toString();

  const load = () => {
    const request = { ...(embedded ? {} : filters), tz: browserZone() };
    if (page) request.page = page;
    dispatch(browseEvents(request));
  };
  useEffect(load, [queryKey]);

  const update = (changes) => {
    const next = new URLSearchParams(searchParams);
    next.delete("search");
    next.delete("page"); // a new filter starts again at page 1
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setSearchParams(next);
  };
  const clear = () => setSearchParams(new URLSearchParams());
  const goToPage = (n) => {
    const next = new URLSearchParams(searchParams);
    if (n > 1) next.set("page", n); else next.delete("page");
    setSearchParams(next);
    window.scrollTo(0, 0);
  };

  const events = browse.ids.map((id) => eventsById[id]).filter(Boolean);
  const filtered = Object.keys(filters).length > 0;

  return (
    <div className="browse-page">
      {!embedded && <h1 className="visually-hidden">Browse events</h1>}
      {!embedded && (
        <FilterBar filters={filters} cities={browse.cities} onChange={(key, value) => update({ [key]: value })} onClear={clear} />
      )}

      {!embedded && browse.status === "loaded" && (
        <p className="browse-count">{browse.totalCount} {browse.totalCount === 1 ? "event" : "events"}</p>
      )}

      {(browse.status === "loading" || browse.status === "idle") && events.length === 0 && <Loading label="Loading events" />}
      {browse.status === "failed" && <ErrorState message="Events couldn't be loaded." onRetry={load} />}

      {browse.status === "loaded" && events.length === 0 && (
        <div className="browse-message">
          {filtered ? (
            <>
              <p>No events match these filters.</p>
              <button type="button" className="filter-clear" onClick={clear}>Clear filters</button>
            </>
          ) : <p>No upcoming events yet.</p>}
        </div>
      )}

      <div className="event-grid">
        {events.map((event) => <EventCard key={event.id} event={event} headingLevel={embedded ? 3 : 2} />)}
      </div>

      {embedded ? (
        <p className="browse-more"><Link to="/events">See all events</Link></p>
      ) : browse.totalPages > 1 && (
        <nav className="pagination-controls" aria-label="Pages">
          <button type="button" onClick={() => goToPage(browse.page - 1)} disabled={browse.page <= 1}>Previous</button>
          <span>Page {browse.page} of {browse.totalPages}</span>
          <button type="button" onClick={() => goToPage(browse.page + 1)} disabled={browse.page >= browse.totalPages}>Next</button>
        </nav>
      )}
    </div>
  );
}
