import * as EventAPIUtil from '../util/event_util';

export const RECEIVE_EVENTS = 'RECEIVE_EVENTS';
export const RECEIVE_EVENT = 'RECEIVE_EVENT';
export const REMOVE_EVENT = 'REMOVE_EVENT';
export const RECEIVE_EVENT_ERRORS = 'RECEIVE_EVENT_ERRORS';
export const REMOVE_EVENT_ERRORS = 'REMOVE_EVENT_ERRORS'
export const RECEIVE_GENRES = 'RECEIVE_GENRES'

 // response: { events: [...], page, total_pages, total_count, cities }
export const receiveEvents = ({ events, ...meta }) => ({
    type: RECEIVE_EVENTS,
    events,
    meta
})

 const receiveEvent = event => ({
    type: RECEIVE_EVENT,
    event
})

 const removeEvent = eventId => ({
    type: REMOVE_EVENT,
    eventId
})

 const receiveEventErrors = errors => ({
    type: RECEIVE_EVENT_ERRORS,
    errors
})

 const removeEventErrors = () => {
    return {
        type: REMOVE_EVENT_ERRORS
    }
}

 const receiveEventGenres = (genres) => {
    return {
        type: RECEIVE_GENRES,
        genres
    }
}

export const fetchEvents = (filters) => dispatch => {
    return EventAPIUtil.fetchEvents(filters)
        .then(events => dispatch(receiveEvents(events)))
}

export const fetchEvent = eventId => dispatch => {
    return EventAPIUtil.fetchEvent(eventId)
        .then(event => dispatch(receiveEvent(event)))
}

export const createEvent = event => dispatch => {
    return EventAPIUtil.createEvent(event)
        .then(event => dispatch(receiveEvent(event))
            , err => (
                dispatch(receiveEventErrors(err.responseJSON))
            ))
}

export const updateEvent = (formData, eventId) => dispatch => {
    return EventAPIUtil.updateEvent(formData, eventId)
        .then(event => dispatch(receiveEvent(event))
            , err => (
                dispatch(receiveEventErrors(err.responseJSON))
            ))
}

export const deleteEvent = eventId => dispatch => {
    return EventAPIUtil.deleteEvent(eventId)
        .then(() => dispatch(removeEvent(eventId)))
}

export const clearEventErrors = () => dispatch => {
    return dispatch(removeEventErrors())
}

