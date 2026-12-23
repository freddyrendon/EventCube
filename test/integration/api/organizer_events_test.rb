require "test_helper"

class Api::OrganizerEventsTest < ActionDispatch::IntegrationTest
  setup do
    travel_to Time.utc(2027, 1, 10)
    @event = events(:concert) # hosted by demo, starts 2027-01-16
    @ga = @event.ticket_types.create!(name: "GA", price_cents: 1500, quantity: 100)
    @vip = @event.ticket_types.create!(name: "VIP", price_cents: 5000, quantity: 10)
    sell(users(:other), { @ga => 2, @vip => 1 })
    sell(users(:other), { @ga => 4 }, status: Order::CANCELLED)
  end

  def sell(user, lines, status: Order::ACTIVE, event: @event)
    order = Order.create!(user: user, event: event, status: status)
    lines.each { |type, n| order.order_items.create!(ticket_type: type, quantity: n, unit_price_cents: type.price_cents) }
    order
  end

  def past_event!(host: users(:demo))
    Event.create!(user: host, category: categories(:music), event_title: "Last month", event_body: "x", venue_name: "Hall",
                  city: "Austin", starts_at: 30.days.ago, ends_at: 30.days.ago + 2.hours)
  end

  test "needs login" do
    get api_organizer_events_path, as: :json
    assert_response :unauthorized
  end

  test "lists only my events, split into upcoming and past, with sales that ignore cancelled orders" do
    past = past_event!
    past_event!(host: users(:other))
    sign_in_as users(:demo)

    get api_organizer_events_path, as: :json

    assert_response :success
    body = response.parsed_body
    assert_equal [ @event.id ], body["upcoming"].map { |e| e["id"] }
    assert_equal [ past.id ], body["past"].map { |e| e["id"] }
    row = body["upcoming"].first
    assert_equal({ "tickets_sold" => 3, "capacity" => 110, "revenue_cents" => 8000, "orders_count" => 1 },
                 row.slice("tickets_sold", "capacity", "revenue_cents", "orders_count"))
    zero = body["past"].first
    assert_equal [ 0, 0, 0 ], [ zero["tickets_sold"], zero["capacity"], zero["revenue_cents"] ]
    assert_equal({ "events" => 2, "tickets_sold" => 3, "revenue_cents" => 8000 }, body["totals"])
  end

  test "one event's sales by ticket type and its attendees, names only" do
    sign_in_as users(:demo)

    get api_organizer_event_path(@event), as: :json

    assert_response :success
    body = response.parsed_body
    assert_equal [ [ "GA", 2, 3000 ], [ "VIP", 1, 5000 ] ], body["ticket_types"].map { |t| [ t["name"], t["sold"], t["revenue_cents"] ] }
    assert_equal 1, body["attendees"].size
    attendee = body["attendees"].first
    assert_equal "#{users(:other).first_name} #{users(:other).last_name[0]}.", attendee["name"]
    assert_equal 3, attendee["tickets"]
    assert_match(/\AEC-/, attendee["order_code"])
    assert_not_includes response.body, users(:other).email
  end

  test "someone else's event is a 404" do
    sign_in_as users(:other)

    get api_organizer_event_path(@event), as: :json

    assert_response :not_found
    assert_equal [ "Event does not exist" ], response.parsed_body
  end

  test "the list's query count doesn't grow with the number of events" do
    sign_in_as users(:demo)
    get api_organizer_events_path, as: :json
    few = count_queries { get api_organizer_events_path, as: :json }
    4.times { |i| e = past_event!; t = e.ticket_types.create!(name: "GA #{i}", price_cents: 100, quantity: 5); Order.create!(user: users(:other), event: e).order_items.create!(ticket_type: t, quantity: 1, unit_price_cents: 100) }
    many = count_queries { get api_organizer_events_path, as: :json }

    assert_equal few, many
  end

  private

  def count_queries(&block)
    ActiveRecord::Base.connection.clear_query_cache
    count = 0
    counter = ->(_name, _start, _finish, _id, payload) { count += 1 unless payload[:name].in?([ "SCHEMA", "TRANSACTION" ]) || payload[:cached] }
    ActiveSupport::Notifications.subscribed(counter, "sql.active_record", &block)
    count
  end
end
