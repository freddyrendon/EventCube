require "test_helper"

class Api::EventsTest < ActionDispatch::IntegrationTest
  def event_params(overrides = {})
    {
      event_title: "Photo Walk", event_body: "Bring a camera.", venue_name: "Flushing Meadows",
      address: "Grand Central Pkwy", city: "Queens", time_zone: "America/New_York",
      category_id: categories(:music).id, starts_at_local: "2027-02-10T19:30", ends_at_local: "2027-02-10T21:00"
    }.merge(overrides)
  end

  test "index lists events, including ones without a photo, when logged out" do
    travel_to Time.utc(2027, 1, 10) do
      get api_events_path, as: :json
    end

    assert_response :success
    concert = response.parsed_body["events"].find { |e| e["id"] == events(:concert).id }
    assert_equal "Rooftop Jazz Night", concert["event_title"]
    assert_nil concert["photoUrl"]
  end

  test "show works logged out and includes the host" do
    get api_event_path(events(:concert)), as: :json

    assert_response :success
    assert_equal({ "id" => users(:demo).id, "first_name" => "Demo" }, response.parsed_body["host"])
    assert_equal({ "id" => categories(:music).id, "title" => "Music", "slug" => "music" }, response.parsed_body["category"])
  end

  test "show returns 404 for a missing event" do
    get api_event_path(0), as: :json

    assert_response :not_found
    assert_equal [ "Event does not exist" ], response.parsed_body
  end

  test "create requires login" do
    assert_no_difference "Event.count" do
      post api_events_path, params: { event: event_params }
    end

    assert_response :unauthorized
    assert_equal [ "You need to log in first." ], response.parsed_body
  end

  test "create makes the logged-in user the host, ignoring host_id" do
    sign_in_as users(:demo)

    post api_events_path, params: { event: event_params(host_id: users(:other).id) }

    assert_response :success
    assert_equal users(:demo).id, Event.find_by!(event_title: "Photo Walk").host_id
  end

  test "create attaches an uploaded photo" do
    sign_in_as users(:demo)

    post api_events_path, params: { event: event_params(photo: fixture_file_upload("photo.png", "image/png")) }

    assert_response :success
    assert Event.find_by!(event_title: "Photo Walk").photo.attached?
    assert_match %r{/rails/active_storage/}, response.parsed_body["photoUrl"]
  end

  test "create without choosing a photo succeeds" do
    sign_in_as users(:demo)

    # The form sends the literal string "undefined" when no file was picked.
    post api_events_path, params: { event: event_params(event_title: "No Photo Meetup", photo: "undefined") }

    assert_response :success
    assert_not Event.find_by!(event_title: "No Photo Meetup").photo.attached?
  end

  test "update without a new photo keeps the existing one" do
    sign_in_as users(:demo)
    event = events(:concert)
    event.photo.attach(fixture_file_upload("photo.png", "image/png"))

    # The edit form sends the current photo URL back when no new file was picked.
    patch api_event_path(event), params: { event: { event_title: "Renamed", photo: "http://www.example.com/x.png" } }

    assert_response :success
    assert_equal "Renamed", event.reload.event_title
    assert event.photo.attached?
  end

  test "another user cannot update someone else's event" do
    sign_in_as users(:other)

    patch api_event_path(events(:concert)), params: { event: { event_title: "Hijacked" } }

    assert_response :not_found
    assert_equal "Rooftop Jazz Night", events(:concert).reload.event_title
  end

  test "another user cannot delete someone else's event" do
    sign_in_as users(:other)

    assert_no_difference "Event.count" do
      delete api_event_path(events(:concert))
    end
    assert_response :not_found
  end

  test "update and delete require login" do
    patch api_event_path(events(:concert)), params: { event: { event_title: "Hijacked" } }
    assert_response :unauthorized

    delete api_event_path(events(:concert))
    assert_response :unauthorized
  end

  test "event JSON carries the schedule and venue" do
    get api_event_path(events(:concert)), as: :json

    body = response.parsed_body
    assert_equal "2027-01-16T00:00:00Z", body["starts_at"]
    assert_equal "2027-01-15T19:00", body["starts_at_local"]
    assert_equal "2027-01-15T22:00", body["ends_at_local"]
    assert_equal "America/New_York", body["time_zone"]
    assert_equal [ "The Roof at Pier 5", "5 Pier Rd", "Brooklyn" ], body.values_at("venue_name", "address", "city")
  end

  test "create accepts local times and returns them unchanged" do
    sign_in_as users(:demo)

    post api_events_path, params: { event: event_params(time_zone: "America/Chicago") }

    assert_response :success
    assert_equal "2027-02-10T19:30", response.parsed_body["starts_at_local"]
    assert_equal "2027-02-11T01:30:00Z", response.parsed_body["starts_at"]
  end

  test "demo events can't be edited or deleted, even by their host" do
    events(:concert).update!(seeded: true)
    sign_in_as users(:demo)

    patch api_event_path(events(:concert)), params: { event: { event_title: "Changed" } }
    assert_response :forbidden
    assert_equal [ "This is a demo event and can't be changed." ], response.parsed_body

    delete api_event_path(events(:concert))
    assert_response :forbidden
    assert Event.exists?(events(:concert).id)
  end

  test "photoUrl falls back to the event's image_url" do
    events(:concert).update!(image_url: "https://picsum.photos/seed/jazz/1200/600")

    get api_event_path(events(:concert)), as: :json

    assert_equal "https://picsum.photos/seed/jazz/1200/600", response.parsed_body["photoUrl"]
    assert_equal false, response.parsed_body["seeded"]
  end

  test "index returns a page of upcoming events with paging info and cities" do
    travel_to Time.utc(2027, 1, 10) do
      get api_events_path, params: { city: "brooklyn" }, as: :json
    end

    assert_response :success
    body = response.parsed_body
    assert_equal [ "Rooftop Jazz Night" ], body["events"].map { |e| e["event_title"] }
    assert_equal 1, body["page"]
    assert_equal 1, body["total_pages"]
    assert_equal 1, body["total_count"]
    assert_includes body["cities"], "Brooklyn"
  end

  test "index with bad filter values still succeeds" do
    get api_events_path, params: { date: "nope", tz: "Not/AZone", page: "x", category: "missing" }, as: :json

    assert_response :success
    assert_equal [], response.parsed_body["events"]
  end

  test "index with an absurdly large page number returns an empty page, not an error" do
    get api_events_path, params: { page: "99999999999999999999" }, as: :json

    assert_response :success
    assert_equal [], response.parsed_body["events"]
  end

  test "hosts create ticket types together with the event" do
    sign_in_as users(:demo)

    post api_events_path, params: { event: {
      event_title: "Tickets test", event_body: "x", category_id: categories(:music).id, time_zone: "America/New_York",
      starts_at_local: "2027-05-01T19:00", ends_at_local: "2027-05-01T22:00", venue_name: "Hall", city: "Austin",
      ticket_types_attributes: { "0" => { name: "Free RSVP", price_cents: "0", quantity: "100" },
                                 "1" => { name: "VIP", price_cents: "2500", quantity: "10" } }
    } }

    assert_response :success
    types = response.parsed_body["ticket_types"]
    assert_equal [ "Free RSVP", "VIP" ], types.map { |t| t["name"] }
    assert_equal [ 100, 10 ], types.map { |t| t["remaining"] }
    assert types.all? { |t| t["on_sale"] }
  end

  test "event JSON lists ticket types cheapest first with what's left" do
    events(:concert).ticket_types.create!(name: "VIP", price_cents: 5000, quantity: 5)
    events(:concert).ticket_types.create!(name: "GA", price_cents: 1000, quantity: 50)

    travel_to Time.utc(2027, 1, 10) do
      get api_event_path(events(:concert)), as: :json
    end

    types = response.parsed_body["ticket_types"]
    assert_equal [ "GA", "VIP" ], types.map { |t| t["name"] }
    assert_equal({ "name" => "GA", "price_cents" => 1000, "quantity" => 50, "remaining" => 50, "on_sale" => true },
                 types.first.slice("name", "price_cents", "quantity", "remaining", "on_sale"))
  end

  test "the events list doesn't run more queries when there are more events" do
    travel_to Time.utc(2027, 1, 10) do
      make = ->(n) { n.times { |i| events(:concert).dup.tap { |e| e.update!(event_title: "Copy #{i}") }.ticket_types.create!(name: "GA", price_cents: 0, quantity: 5) } }
      make.call(1)
      get api_events_path, as: :json # warm up
      few = count_queries { get api_events_path, as: :json }
      make.call(6)
      many = count_queries { get api_events_path, as: :json }

      assert_equal few, many
    end
  end

  test "ticket type errors read naturally" do
    type = events(:concert).ticket_types.create!(name: "GA", price_cents: 0, quantity: 5)
    order = Order.create!(user: users(:other), event: events(:concert))
    order.order_items.create!(ticket_type: type, quantity: 3, unit_price_cents: 0)
    sign_in_as users(:demo)

    patch api_event_path(events(:concert)), params: { event: { ticket_types_attributes: { "0" => { id: type.id, quantity: "2" } } } }

    assert_response :unprocessable_entity
    assert_equal [ "Ticket quantity can't be less than the 3 already sold" ], response.parsed_body
  end

  test "removing a ticket type that has sales is refused with a message, not a 500" do
    type = events(:concert).ticket_types.create!(name: "General Admission", price_cents: 0, quantity: 5)
    Order.create!(user: users(:other), event: events(:concert)).order_items.create!(ticket_type: type, quantity: 1, unit_price_cents: 0)
    sign_in_as users(:demo)

    patch api_event_path(events(:concert)), params: { event: { ticket_types_attributes: { "0" => { id: type.id, _destroy: "1" } } } }

    assert_response :unprocessable_entity
    assert_equal [ "General Admission has orders and can't be removed" ], response.parsed_body
    assert TicketType.exists?(type.id)
  end

  test "removing a ticket type whose only order was cancelled is refused with a message" do
    type = events(:concert).ticket_types.create!(name: "Early Bird", price_cents: 0, quantity: 5)
    Order.create!(user: users(:other), event: events(:concert), status: Order::CANCELLED)
         .order_items.create!(ticket_type: type, quantity: 1, unit_price_cents: 0)
    sign_in_as users(:demo)

    patch api_event_path(events(:concert)), params: { event: { ticket_types_attributes: { "0" => { id: type.id, _destroy: "1" } } } }

    assert_response :unprocessable_entity
    assert_equal [ "Early Bird has orders and can't be removed" ], response.parsed_body
  end

  test "changing or clearing only a ticket's sales end is saved" do
    event = events(:concert)
    type = event.ticket_types.create!(name: "GA", price_cents: 0, quantity: 5)
    sign_in_as users(:demo)

    patch api_event_path(event), params: { event: { ticket_types_attributes: { "0" => { id: type.id, sales_end_at_local: "2027-01-15T18:00" } } } }
    assert_response :success
    assert_equal "2027-01-15T18:00", type.reload.sales_end_at_local

    patch api_event_path(event), params: { event: { ticket_types_attributes: { "0" => { id: type.id, sales_end_at_local: "" } } } }
    assert_response :success
    assert_nil type.reload.sales_end_at
  end

  test "a ticket sales end that isn't a date comes back as a readable error" do
    event = events(:concert)
    type = event.ticket_types.create!(name: "GA", price_cents: 0, quantity: 5)
    sign_in_as users(:demo)

    patch api_event_path(event), params: { event: { ticket_types_attributes: { "0" => { id: type.id, sales_end_at_local: "garbage" } } } }

    assert_response :unprocessable_entity
    assert_equal [ "Ticket sales end must be a valid date and time" ], response.parsed_body
  end

  test "a host can delete an event that has orders" do
    type = events(:concert).ticket_types.create!(name: "GA", price_cents: 0, quantity: 5)
    Order.create!(user: users(:other), event: events(:concert)).order_items.create!(ticket_type: type, quantity: 1, unit_price_cents: 0)
    sign_in_as users(:demo)

    delete api_event_path(events(:concert))

    assert_response :success
    assert_not Event.exists?(events(:concert).id)
  end

  test "an upload that isn't an image is refused and nothing is saved" do
    sign_in_as users(:demo)

    patch api_event_path(events(:concert)), params: { event: { event_title: "Renamed", photo: fixture_file_upload("not_a_photo.jpg", "image/jpeg") } }

    assert_response :unprocessable_entity
    assert_equal [ "Photo must be a JPEG, PNG, WebP or GIF image" ], response.parsed_body
    assert_equal "Rooftop Jazz Night", events(:concert).reload.event_title
    assert_not events(:concert).photo.attached?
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
