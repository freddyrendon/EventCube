json.extract! event, :id, :host_id, :category_id, :event_title, :event_body,
  :seeded, :time_zone, :starts_at_local, :ends_at_local, :venue_name, :address, :city
json.starts_at event.starts_at.utc.iso8601
json.ends_at event.ends_at.utc.iso8601
json.host do
  json.extract! event.user, :id, :first_name
end
json.category do
  json.extract! event.category, :id, :title, :slug
end
json.photoUrl event.photo.attached? ? url_for(event.photo) : event.image_url
