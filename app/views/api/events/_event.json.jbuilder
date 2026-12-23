json.extract! event, :id, :host_id, :category_id, :event_title, :event_body, :event_start_date, :event_start_time, :location
json.host do
  json.extract! event.user, :id, :first_name
end
json.category do
  json.extract! event.category, :id, :title, :slug
end
json.photoUrl event.photo.attached? ? url_for(event.photo) : nil
