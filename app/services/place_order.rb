# Places an order for one event. Ticket types are locked (SELECT ... FOR UPDATE) for the
# length of the transaction, so two checkouts can never sell the same last ticket.
#
#   result = PlaceOrder.new(user:, event:, items: [{ ticket_type_id:, quantity: }]).call
#   result.success? / result.order / result.errors (array of messages)
class PlaceOrder
  MAX_TICKETS = 10
  WHOLE_NUMBER = /\A\d+\z/

  Result = Struct.new(:order, :errors) do
    def success? = errors.empty?
  end

  def initialize(user:, event:, items:)
    @user = user
    @event = event
    @items = items
  end

  def call
    quantities = parse_quantities
    return failure(quantities) if quantities.is_a?(String)
    return failure("Choose at least one ticket.") if quantities.empty?
    return failure("You can get at most #{MAX_TICKETS} tickets per order.") if quantities.values.sum > MAX_TICKETS

    Order.transaction do
      types = @event.ticket_types.unscope(:order).where(id: quantities.keys).order(:id).lock.to_a
      return failure("Those tickets aren't for this event.") if types.size != quantities.size

      now = Time.current
      return failure("This event has already started.") if now >= @event.starts_at

      types.each do |type|
        wanted = quantities.fetch(type.id)
        return failure("Sales have ended for #{type.name}.") unless type.on_sale?(now)
        left = type.remaining
        return failure("#{type.name} is sold out.") if left.zero?
        return failure("Only #{left} left for #{type.name}.") if wanted > left
      end

      order = @event.orders.create!(user: @user)
      types.each do |type|
        order.order_items.create!(ticket_type: type, quantity: quantities.fetch(type.id), unit_price_cents: type.price_cents)
      end
      Result.new(order, [])
    end
  end

  private

  # { ticket_type_id => total quantity } for lines with tickets, or an error message.
  def parse_quantities
    return {} unless @items.is_a?(Array)

    @items.each_with_object(Hash.new(0)) do |item, totals|
      return "Ticket quantities must be whole numbers." unless item.is_a?(Hash)

      item = item.with_indifferent_access
      return "Ticket quantities must be whole numbers." unless item[:quantity].is_a?(Integer) || item[:quantity].is_a?(String)
      return "Ticket quantities must be whole numbers." unless item[:quantity].to_s.match?(WHOLE_NUMBER)

      quantity = item[:quantity].to_i
      totals[item[:ticket_type_id].to_i] += quantity if quantity.positive?
    end
  end

  def failure(message)
    Result.new(nil, [ message ])
  end
end
