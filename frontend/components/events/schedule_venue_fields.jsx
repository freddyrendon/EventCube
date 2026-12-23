import React from "react";
import { TIME_ZONES } from "../../util/event_time";

const FIELDS = [
  { name: "starts_at_local", label: "Starts", type: "datetime-local", required: true },
  { name: "ends_at_local", label: "Ends", type: "datetime-local", required: true },
  { name: "venue_name", label: "Venue name", type: "text", required: true, placeholder: "e.g. Riverside Hall" },
  { name: "address", label: "Address", type: "text", placeholder: "Street address (optional)" },
  { name: "city", label: "City", type: "text", required: true, placeholder: "e.g. Brooklyn" },
];

// Date, time and venue inputs for the event form.
export default function ScheduleVenueFields({ values, onChange }) {
  const field = ({ name, label, type, required, placeholder }) => (
    <div className="field" key={name}>
      <label htmlFor={`event-${name}`}>{label}</label>
      <input id={`event-${name}`} type={type} required={required} placeholder={placeholder}
        value={values[name] ?? ""} onChange={(e) => onChange(name, e.currentTarget.value)} />
    </div>
  );

  return (
    <>
      <div className="field-row">{FIELDS.slice(0, 2).map(field)}</div>
      <div className="field">
        <label htmlFor="event-time_zone">Time zone</label>
        <select id="event-time_zone" value={values.time_zone} onChange={(e) => onChange("time_zone", e.currentTarget.value)}>
          {TIME_ZONES.map(([zone, label]) => <option key={zone} value={zone}>{label}</option>)}
        </select>
      </div>
      {field(FIELDS[2])}
      <div className="field-row">{FIELDS.slice(3).map(field)}</div>
    </>
  );
}
