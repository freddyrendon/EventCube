# Sales numbers for a set of events, computed with a few grouped queries.
# Only active (not cancelled) orders count.
class EventStats
  Row = Struct.new(:tickets_sold, :capacity, :revenue_cents, :orders_count)

  def initialize(event_ids)
    @event_ids = event_ids
  end

  def for(event_id)
    Row.new(sold.dig(event_id, :tickets) || 0, capacity[event_id] || 0, sold.dig(event_id, :revenue) || 0, orders[event_id] || 0)
  end

  # { ticket_type_id => { sold:, revenue_cents: } }
  def by_ticket_type
    @by_ticket_type ||= active_items.group(:ticket_type_id)
                                    .pluck(:ticket_type_id, Arel.sql("SUM(order_items.quantity)"), Arel.sql("SUM(order_items.quantity * order_items.unit_price_cents)"))
                                    .to_h { |id, n, cents| [ id, { sold: n.to_i, revenue_cents: cents.to_i } ] }
  end

  private

  def active_items
    OrderItem.joins(:order).where(orders: { event_id: @event_ids, status: Order::ACTIVE })
  end

  def sold
    @sold ||= active_items.group("orders.event_id")
                          .pluck(Arel.sql("orders.event_id"), Arel.sql("SUM(order_items.quantity)"), Arel.sql("SUM(order_items.quantity * order_items.unit_price_cents)"))
                          .to_h { |id, n, cents| [ id, { tickets: n.to_i, revenue: cents.to_i } ] }
  end

  def capacity
    @capacity ||= TicketType.where(event_id: @event_ids).group(:event_id).sum(:quantity)
  end

  def orders
    @orders ||= Order.where(event_id: @event_ids, status: Order::ACTIVE).group(:event_id).count
  end
end
