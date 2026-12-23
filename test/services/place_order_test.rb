require "test_helper"

class PlaceOrderTest < ActiveSupport::TestCase
  setup do
    travel_to Time.utc(2027, 1, 10)
    @event = events(:concert) # starts 2027-01-16
    @ga = @event.ticket_types.create!(name: "GA", price_cents: 1500, quantity: 5)
    @vip = @event.ticket_types.create!(name: "VIP", price_cents: 4000, quantity: 2)
  end

  def place(items, user: users(:other), event: @event)
    PlaceOrder.new(user: user, event: event, items: items).call
  end

  test "creates an order with a code, one item per ticket type and the prices at the time" do
    result = place([ { ticket_type_id: @ga.id, quantity: "2" }, { ticket_type_id: @vip.id, quantity: 1 } ])

    assert result.success?, result.errors.inspect
    order = result.order
    assert_match(/\AEC-[A-Z0-9]{6}\z/, order.code)
    assert_equal [ [ "GA", 2, 1500 ], [ "VIP", 1, 4000 ] ],
                 order.order_items.map { |i| [ i.ticket_type.name, i.quantity, i.unit_price_cents ] }.sort
    assert_equal 7000, order.total_cents
    assert_equal users(:other), order.user
    assert_equal 3, @ga.reload.remaining
  end

  test "ignores lines with zero tickets but needs at least one ticket" do
    assert place([ { ticket_type_id: @ga.id, quantity: 1 }, { ticket_type_id: @vip.id, quantity: 0 } ]).success?
    assert_equal [ "Choose at least one ticket." ], place([ { ticket_type_id: @ga.id, quantity: 0 } ]).errors
    assert_equal [ "Choose at least one ticket." ], place([]).errors
    assert_equal [ "Choose at least one ticket." ], place(nil).errors
  end

  test "refuses quantities that aren't whole numbers" do
    [ "-1", "2.5", "abc", "", nil, -3, [ 1 ] ].each do |bad|
      result = place([ { ticket_type_id: @ga.id, quantity: bad } ])
      assert_equal [ "Ticket quantities must be whole numbers." ], result.errors, bad.inspect
    end
    assert_equal 0, Order.count
  end

  test "refuses more than 10 tickets in one order" do
    @ga.update!(quantity: 50)

    result = place([ { ticket_type_id: @ga.id, quantity: 9 }, { ticket_type_id: @vip.id, quantity: 2 } ])

    assert_equal [ "You can get at most 10 tickets per order." ], result.errors
  end

  test "refuses ticket types from another event" do
    other = Event.create!(user: users(:demo), category: categories(:music), event_title: "Other", event_body: "x",
                          venue_name: "Hall", city: "Austin", starts_at: 3.days.from_now, ends_at: 3.days.from_now + 1.hour)
    foreign = other.ticket_types.create!(name: "GA", price_cents: 0, quantity: 5)

    assert_equal [ "Those tickets aren't for this event." ], place([ { ticket_type_id: foreign.id, quantity: 1 } ]).errors
    assert_equal [ "Those tickets aren't for this event." ], place([ { ticket_type_id: 0, quantity: 1 } ]).errors
  end

  test "says how many are left, or that a type is sold out" do
    assert_equal [ "Only 2 left for VIP." ], place([ { ticket_type_id: @vip.id, quantity: 3 } ]).errors
    place([ { ticket_type_id: @vip.id, quantity: 2 } ])
    assert_equal [ "VIP is sold out." ], place([ { ticket_type_id: @vip.id, quantity: 1 } ]).errors
  end

  test "refuses tickets whose sales have ended or for an event that has started" do
    @vip.update!(sales_end_at: 1.day.ago)
    assert_equal [ "Sales have ended for VIP." ], place([ { ticket_type_id: @vip.id, quantity: 1 } ]).errors

    travel_to @event.starts_at + 1.minute
    assert_equal [ "This event has already started." ], place([ { ticket_type_id: @ga.id, quantity: 1 } ]).errors
  end

  test "lines for the same ticket type are added together" do
    assert_equal [ "Only 2 left for VIP." ], place([ { ticket_type_id: @vip.id, quantity: 2 }, { ticket_type_id: @vip.id, quantity: 1 } ]).errors
  end
end
