import React, { useEffect, useState } from "react";
import CategorySelect from "./category_select";
import FormErrors from "./form_errors";
import ScheduleVenueFields from "./schedule_venue_fields";
import TicketTypeFields, { appendTicketTypes, newTicketTypeRows, ticketTypeRowsFrom } from "./ticket_type_fields";
import { defaultTimeZone } from "../../util/event_time";
import { photoProblem, PHOTO_HINT } from "../../util/photo";

const FIELDS = ["category_id", "event_title", "event_body", "time_zone", "starts_at_local", "ends_at_local", "venue_name", "address", "city"];

const valuesFrom = (event) => (event ? {
  category_id: event.category_id == null ? "" : String(event.category_id),
  event_title: event.event_title ?? "", event_body: event.event_body ?? "",
  time_zone: event.time_zone || defaultTimeZone(),
  starts_at_local: event.starts_at_local ?? "", ends_at_local: event.ends_at_local ?? "",
  venue_name: event.venue_name ?? "", address: event.address ?? "", city: event.city ?? "",
} : { ...Object.fromEntries(FIELDS.map((f) => [f, ""])), time_zone: defaultTimeZone() });

// The create and edit event form. `initialEvent` is the saved event (edit) or null (create).
// `onSubmit(formData)` saves; a photo is only sent when a new file was chosen.
export default function EventForm({ initialEvent = null, onSubmit, submitLabel, errors }) {
  const [values, setValues] = useState(() => valuesFrom(initialEvent));
  const [ticketTypes, setTicketTypes] = useState(() => (initialEvent ? ticketTypeRowsFrom(initialEvent) : newTicketTypeRows()));
  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!photo) return undefined;
    let url;
    try { url = URL.createObjectURL(photo); } catch { return undefined; } // preview is a nicety
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }));

  const choosePhoto = (e) => {
    const file = e.currentTarget.files[0];
    if (!file) return;
    const problem = photoProblem(file);
    if (problem) {
      e.currentTarget.value = "";
      setPhoto(null);
      setPreview(null);
      setPhotoError(problem);
      return;
    }
    setPhotoError(null);
    setPhoto(file);
  };

  const submit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    FIELDS.forEach((name) => formData.append(`event[${name}]`, values[name]));
    appendTicketTypes(formData, ticketTypes);
    if (photo) formData.append("event[photo]", photo);
    setSaving(true);
    setSaveFailed(false);
    // Validation errors arrive through `errors`; a rejection means the request itself failed.
    Promise.resolve(onSubmit(formData)).catch(() => setSaveFailed(true)).finally(() => setSaving(false));
  };

  const shownPhoto = preview || initialEvent?.photoUrl;

  return (
    <form className="event-form" onSubmit={submit}>
      <FormErrors errors={errors} />
      {saveFailed && <p className="form-errors" role="alert">Your event couldn't be saved. Please try again.</p>}

      <fieldset className="form-section">
        <legend>Basics</legend>
        <div className="field">
          <label htmlFor="event-event_title">Title</label>
          <input id="event-event_title" required maxLength={120} value={values.event_title} onChange={(e) => set("event_title", e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="event-category">Category</label>
          <CategorySelect id="event-category" className="" value={values.category_id} onChange={(id) => set("category_id", id)} />
        </div>
        <div className="field">
          <label htmlFor="event-event_body">Description</label>
          <textarea id="event-event_body" rows={6} required value={values.event_body} onChange={(e) => set("event_body", e.target.value)} />
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend>When and where</legend>
        <ScheduleVenueFields values={values} onChange={set} />
      </fieldset>

      <TicketTypeFields rows={ticketTypes} onChange={setTicketTypes} />

      <fieldset className="form-section">
        <legend>Photo</legend>
        {shownPhoto && <img className="photo-preview" src={shownPhoto} alt={preview ? "New photo" : "Current photo"} />}
        <div className="field">
          <label htmlFor="event-photo">Photo</label>
          <input id="event-photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={choosePhoto} />
          <p className="field-hint">{PHOTO_HINT}{initialEvent?.photoUrl ? " Leave empty to keep the current photo." : ""}</p>
          {photoError && <p className="form-errors" role="alert">{photoError}</p>}
        </div>
      </fieldset>

      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
      </div>
    </form>
  );
}
