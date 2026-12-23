import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import SaveButton from "../likes/save_button";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faEdit } from '@fortawesome/free-solid-svg-icons';
import { formatEventRange } from "../../util/event_time";



function EventShow(props) {


    const eventId = props.match.params.eventId;
    useEffect(() => { props.fetchEvent(eventId) }, [eventId]);

    

    const isHost = !!props.currentUser && props.currentUser.id === props.event?.host_id;

    const removeEvent = (eventId) => {
        props.deleteEvent(eventId).then(() => props.history.push("/events"));
    }

    if (!props.event) {
        return null;
    } else {
        return (
            <div>
                <div className="event-show-struct">
                    <div className="show-photo-container">
                        <img src={props.event.photoUrl} className="show-photo-opaque" />
                    </div>
                    <div className="show-info">
                        <div className="show-top">
                            <div className="show-photo-basics">
                                <div className="show-photo-wrapper">
                                    <img src={props.event.photoUrl}></img>
                                </div>
                                <div className="show-basics">
                                    <div className="basics-title">{props.event.event_title}</div>



                                    {isHost && props.event.seeded && (
                                        <p className="demo-event-note">
                                            This is a demo event, so it can't be edited or deleted. Create your own to try editing.
                                        </p>
                                    )}

                                    {isHost && !props.event.seeded && (
                                        <>
                                            <div className="event-edit-button">
                                                <Link to={`/events/${props.event.id}/edit`} className="edit-button">
                                                    <FontAwesomeIcon icon={faEdit} /> Edit Event
                                                </Link>
                                            </div>

                                            <div className="event-delete-button">
                                                <button className="delete-button" onClick={() => removeEvent(props.event.id)}>
                                                    <FontAwesomeIcon icon={faTrash} /> Delete Event
                                                </button>
                                            </div>
                                        </>
                                    )}

                                    <SaveButton eventId={props.event.id} onLoginRequired={() => props.history.push("/login", { state: { from: `/events/${props.event.id}` } })} />

                                </div>

                            </div>
                            <div className="event-show-body">
                                <div className="event-show-desc">
                                    <div className="show-desc-text">
                                        <div style={{ fontWeight: '600', fontSize: '20px' }}>About this event</div>
                                        <br />
                                        <br />
                                        {props.event.event_body}
                                    </div>

                                </div>
                                <div className="event-show-details">
                                    <div className="details-column">
                                        <div className="show-date-time">
                                            Date and time
                                            <br />
                                            {formatEventRange(props.event.starts_at, props.event.ends_at, props.event.time_zone)}
                                            <br />
                                        </div>
                                        <div className="show-location">
                                            Location
                                            <br />
                                            {props.event.venue_name}
                                            {props.event.address && <><br />{props.event.address}</>}
                                            <br />
                                            {props.event.city}
                                        </div>
                                  

                                    </div>
                                </div>

                            </div>

                        </div>
                    </div>
                </div>

            </div>
        );
    }

}

export default EventShow;
