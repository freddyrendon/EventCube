json.partial! "api/organizer/events/row", event: @event, stats: @stats
by_type = @stats.by_ticket_type
json.ticket_types @event.ticket_types do |type|
  json.extract! type, :id, :name, :price_cents, :quantity
  json.sold by_type.dig(type.id, :sold) || 0
  json.revenue_cents by_type.dig(type.id, :revenue_cents) || 0
end
# Names only: the demo host account is shared, so buyers' emails must never be shown here.
json.attendees @attendees do |order|
  json.order_code order.code
  json.name "#{order.user.first_name} #{order.user.last_name.to_s.first}."
  json.tickets order.order_items.sum(&:quantity)
  json.created_at order.created_at.utc.iso8601
end
