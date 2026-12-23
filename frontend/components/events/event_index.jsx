import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import SaveButton from '../likes/save_button';
import { formatEventDate, formatEventTime } from '../../util/event_time';

function EventIndex(props) {
    const [currentPage, setCurrentPage] = useState(1);
    const [eventsPerPage] = useState(8);

    const location = useLocation();
    const navigate = useNavigate();
    const query = new URLSearchParams(location.search);
    const searchTerm = query.get('search');

    const matchesSearch = (event) => {
        const term = searchTerm.toLowerCase();
        return [event.event_title, event.venue_name, event.city]
            .some(text => (text || "").toLowerCase().includes(term));
    };
    const eventsToDisplay = searchTerm ? props.events.filter(matchesSearch) : props.events;

    const indexOfLastEvent = currentPage * eventsPerPage;
    const indexOfFirstEvent = indexOfLastEvent - eventsPerPage;
    const currentEvents = eventsToDisplay.slice(indexOfFirstEvent, indexOfLastEvent);

    useEffect(() => {
        props.fetchEvents();
    }, []);


    const currentEventsComponent = currentEvents.map(event => (
        <div className="events-loco" key={event.id}
            onClick={() => navigate(`/events/${event.id}`)}>
            <img className="momo-pic" src={event.photoUrl} alt="" />
            <div className="momo">
                <div className="event_title">
                    {event.event_title}
                </div>
                <div className="event_date">
                    {formatEventDate(event.starts_at, event.time_zone)} · {formatEventTime(event.starts_at, event.time_zone)}
                </div>
                <div className="event_location">
                    {event.venue_name} · {event.city}
                </div>
                <SaveButton eventId={event.id} onLoginRequired={() => navigate('/login', { state: { from: location.pathname + location.search } })} />
            </div>
        </div>
    ));

    function goToNextPage() {
        setCurrentPage(prevPage => prevPage + 1);
    }

    function goToPreviousPage() {
        setCurrentPage(prevPage => prevPage > 1 ? prevPage - 1 : prevPage);
    }


    const renderPaginationControls = (
        <div className="pagination-controls">
            <button onClick={goToPreviousPage} disabled={currentPage === 1}>Previous</button>
            <span>Page {currentPage}</span>
            <button onClick={goToNextPage} disabled={currentPage === Math.ceil(eventsToDisplay.length / eventsPerPage)}>Next</button>
        </div>
    );


    return (
        <div className="events-index-container">
            <div className="index-header"></div>
            <div className="index-panels-container">
                <div className="index-panels-wrapper">
                    <div className="default-wrappa">
                        {currentEventsComponent}
                    </div>
                    {renderPaginationControls}
                </div>
            </div>
        </div>
    );

}

export default EventIndex;