json.extract! order, :id, :code, :status, :total_cents, :cancelled_at
json.created_at order.created_at.utc.iso8601
json.event do
  json.extract! order.event, :id, :event_title, :time_zone, :venue_name, :city
  json.starts_at order.event.starts_at.utc.iso8601
  json.ends_at order.event.ends_at.utc.iso8601
  json.photoUrl order.event.photo.attached? ? url_for(order.event.photo) : order.event.image_url
  json.category do
    json.extract! order.event.category, :title, :slug
  end
end
json.items order.order_items.sort_by(&:id) do |item|
  json.name item.ticket_type.name
  json.extract! item, :quantity, :unit_price_cents
end
