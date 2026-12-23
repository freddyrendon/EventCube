require "test_helper"

class TicketTypeTest < ActiveSupport::TestCase
  def build(attrs = {})
    events(:concert).ticket_types.new({ name: "General", price_cents: 1500, quantity: 50 }.merge(attrs))
  end

  test "needs a name, a price of zero or more and a sensible quantity" do
    assert build.valid?
    assert_not build(name: "").valid?
    assert_not build(price_cents: -1).valid?
    assert_not build(price_cents: nil).valid?
    assert_not build(quantity: 0).valid?
    assert_not build(quantity: 10_001).valid?
    assert_not build(quantity: 2.5).valid?
  end

  test "is on sale until its sales end, or until the event starts" do
    event = events(:concert) # starts 2027-01-16 00:00 UTC
    open = build(sales_end_at: nil)
    early = build(sales_end_at: Time.utc(2027, 1, 1))

    assert open.on_sale?(Time.utc(2027, 1, 15))
    assert_not open.on_sale?(event.starts_at + 1.minute)
    assert early.on_sale?(Time.utc(2026, 12, 31))
    assert_not early.on_sale?(Time.utc(2027, 1, 2))
  end

  def sell!(type, quantity, status: Order::ACTIVE)
    order = Order.create!(user: users(:other), event: type.event, status: status)
    order.order_items.create!(ticket_type: type, quantity: quantity, unit_price_cents: type.price_cents)
  end

  test "remaining is quantity minus tickets in orders that weren't cancelled" do
    type = build(quantity: 5)
    type.save!
    sell!(type, 3)
    sell!(type, 1, status: Order::CANCELLED)

    assert_equal 3, type.sold
    assert_equal 2, type.remaining
  end

  test "quantity can't drop below what's already sold" do
    type = build(quantity: 5)
    type.save!
    sell!(type, 3)

    type.quantity = 2
    assert_not type.valid?
    assert_includes type.errors[:quantity], "can't be less than the 3 already sold"
    type.quantity = 3
    assert type.valid?
  end

  test "a ticket type with sales can't be deleted" do
    type = build
    type.save!
    sell!(type, 1)

    assert_not type.destroy
    assert TicketType.exists?(type.id)
  end

  test "sales_end_at_local is read and written in the event's time zone" do
    type = build(sales_end_at_local: "2027-01-10T18:00")
    type.save!

    assert_equal Time.utc(2027, 1, 10, 23), type.sales_end_at
    assert_equal "2027-01-10T18:00", type.sales_end_at_local
  end

  test "resending the same sales end doesn't mark the ticket changed (the form sends every row)" do
    type = build(sales_end_at_local: "2027-01-10T18:00")
    type.save!
    type.reload

    type.sales_end_at_local = "2027-01-10T18:00"
    assert_not type.changed?

    type.sales_end_at_local = "2027-01-11T18:00"
    assert type.changed?
  end

  test "resending a blank sales end for a ticket without one doesn't mark it changed" do
    type = build
    type.save!
    type.reload

    type.sales_end_at_local = ""
    assert_not type.changed?
  end

  test "a sales end that isn't a date is an error, not silently cleared" do
    type = build(sales_end_at_local: "garbage")
    assert_not type.valid?
    assert_includes type.errors.full_messages, "Sales end must be a valid date and time"
  end

  test "a sales end in the hour the clocks skip is an error, not silently moved" do
    type = build(sales_end_at_local: "2027-03-14T02:30")
    assert_not type.valid?
    assert_includes type.errors.full_messages, "Sales end falls in the hour the clocks skip forward; pick another time"
  end
end
