import React from "react";
import { photoProblem, PHOTO_HINT } from "../../util/photo";
import TicketTypeFields, { appendTicketTypes, newTicketTypeRows, ticketTypeRowsFrom } from "./ticket_type_fields";
import { Link } from 'react-router-dom';
import CategorySelect from './category_select';
import FormErrors from './form_errors';
import { RECEIVE_EVENT } from '../../actions/event_action';
import ScheduleVenueFields from './schedule_venue_fields';




class EditEvent extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            ticketTypes: ticketTypeRowsFrom(this.props.event),
            category_id: this.props.event.category_id,
            event_title: this.props.event.event_title,
            event_body: this.props.event.event_body,
            time_zone: this.props.event.time_zone ?? "",
            starts_at_local: this.props.event.starts_at_local ?? "",
            ends_at_local: this.props.event.ends_at_local ?? "",
            venue_name: this.props.event.venue_name ?? "",
            address: this.props.event.address ?? "",
            city: this.props.event.city ?? "",
            photoUrl: this.props.event.photoUrl
        };
      
        this.update = this.update.bind(this);
        this.handleSubmit = this.handleSubmit.bind(this);
        this.handleFile = this.handleFile.bind(this);

    }

    componentDidMount() {
        window.scrollTo(0, 0);
    }

    componentWillUnmount() {
        if (this.props.clearEventErrors) this.props.clearEventErrors();
    }

    update(field) {
        return (e) => {
            this.setState({ [field]: e.currentTarget.value })
        }
    }

    handleFile(e) {
        const file = e.currentTarget.files[0];
        if (!file) return;
        const problem = photoProblem(file);
        if (problem) {
            e.currentTarget.value = "";
            this.setState({ photoError: problem });
            return;
        }
        this.setState({ photoUrl: file, photoError: null });
    }


    handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData();
        formData.append('event[category_id]', this.state.category_id);
        formData.append('event[event_title]', this.state.event_title);
        formData.append('event[event_body]', this.state.event_body);
        formData.append('event[time_zone]', this.state.time_zone);
        formData.append('event[starts_at_local]', this.state.starts_at_local);
        formData.append('event[ends_at_local]', this.state.ends_at_local);
        formData.append('event[venue_name]', this.state.venue_name);
        formData.append('event[address]', this.state.address);
        formData.append('event[city]', this.state.city);
        appendTicketTypes(formData, this.state.ticketTypes);
        formData.append('event[photo]', this.state.photoUrl); 



        this.props.updateEvent(formData,this.props.event.id)
            .then(response => {
                // The thunk resolves with the dispatched action, success or not.
                if (response && response.type === RECEIVE_EVENT) {
                    this.props.history.push(`/events/${response.event.id}`);
                }
            });
    }



    render() {
        return (
            <div className="form-container">
                <form className="form-info-container" onSubmit={this.handleSubmit}>
                    <FormErrors errors={this.props.errors} />
                    <div className='form-info'>
                        <div className='form-basic-info'>
                            <div className='form-info-input'>
                                <label className='form-label'>Event Title</label>
                                <input
                                    className='form-input-text'
                                    type="text"
                                    onChange={this.update('event_title')}
                                    value={this.state.event_title}
                                    placeholder="Event Title"
                                />
                            </div>
                        </div>
                        <ScheduleVenueFields
                            values={this.state}
                            onChange={(name, value) => this.setState({ [name]: value })}
                        />
                        <div>
                            <label className="form-label"> Select Category</label>
                            <br />
                            <CategorySelect value={String(this.state.category_id ?? "")} onChange={(id) => this.setState({ category_id: id })} />
                        <TicketTypeFields rows={this.state.ticketTypes} onChange={(ticketTypes) => this.setState({ ticketTypes })} />
                        </div>
                        <div className='form-description'>
                            <div className='form-info-input'>
                                <label className='form-label'>Description</label>
                                <br />
                                <textarea
                                    className='form-input-text'
                                    type="text"
                                    placeholder="Enter Description"
                                    onChange={this.update('event_body')}
                                    value={this.state.event_body}
                                />
                            </div>
                        </div>
                        
                        <div className='form-photo'>
                            <div className='form-info-input'>
                                <label className='form-label'>Event Image</label>
                                <div className="image-container">
                                    <img className="img" src={this.state.photoUrl} alt="Event Preview" />
                                </div>
                                <div className="misc-text">IF EDITING, IMAGE MUST BE UPLOADED AGAIN</div>
                                <label className="form-input">
                                    <input
                                        type="file"
                                        onChange={this.handleFile}
                                    />
                                    Click to add event image.
                                <span className="field-hint">{PHOTO_HINT}</span>
                                {this.state.photoError && <span className="form-errors" role="alert">{this.state.photoError}</span>}
                                </label>
                            </div>
                        </div>


                        <button className='form-button' type='submit'>submit</button>
                    </div>
                </form>
            </div>
        )
    }
}

export default EditEvent;