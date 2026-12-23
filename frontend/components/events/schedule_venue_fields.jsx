import React from "react";
import { TIME_ZONES } from "../../util/event_time";

const FIELDS = [
  { name: "starts_at_local", label: "Starts", type: "datetime-local", required: true },
  { name: "ends_at_local", label: "Ends", type: "datetime-local", required: true },
  { name: "venue_name", label: "Venue name", type: "text", required: true, placeholder: "e.g. Riverside Hall" },
  { name: "address", label: "Address", type: "text", placeholder: "Street address (optional)" },
  { name: "city", label: "City", type: "text", required: true, placeholder: "e.g. Brooklyn" },
];

// Date, time and venue inputs shared by the create and edit event forms.
export default function ScheduleVenueFields({ values, onChange }) {
  const field = ({ name, label, type, required, placeholder }) => (
    <div className="form-info-input" key={name}>
      <label className="form-label" htmlFor={`event-${name}`}>{label}</label>
      <br />
      <input
        id={`event-${name}`}
        className={type === "text" ? "form-input-text" : "form-input"}
        type={type}
        required={required}
        placeholder={placeholder}
        value={values[name] ?? ""}
        onChange={(e) => onChange(name, e.currentTarget.value)}
      />
    </div>
  );

  return (
    <>
      {FIELDS.slice(0, 2).map(field)}
      <div className="form-info-input">
        <label className="form-label" htmlFor="event-time_zone">Time zone</label>
        <br />
        <select
          id="event-time_zone"
          className="form-input"
          value={values.time_zone}
          onChange={(e) => onChange("time_zone", e.currentTarget.value)}
        >
          {TIME_ZONES.map(([zone, label]) => (
            <option key={zone} value={zone}>{label}</option>
          ))}
        </select>
      </div>
      {FIELDS.slice(2).map(field)}
    </>
  );
}
