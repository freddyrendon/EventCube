stats = stats.for(event.id)
json.extract! event, :id, :event_title, :time_zone, :city, :venue_name, :seeded
json.starts_at event.starts_at.utc.iso8601
json.ends_at event.ends_at.utc.iso8601
json.photoUrl event.photo.attached? ? url_for(event.photo) : event.image_url
json.tickets_sold stats.tickets_sold
json.capacity stats.capacity
json.revenue_cents stats.revenue_cents
json.orders_count stats.orders_count
