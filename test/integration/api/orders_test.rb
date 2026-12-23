require "test_helper"

class Api::OrdersTest < ActionDispatch::IntegrationTest
  setup do
    travel_to Time.utc(2027, 1, 10)
    @event = events(:concert)
    @ga = @event.ticket_types.create!(name: "GA", price_cents: 1500, quantity: 5)
  end

  def order_params(quantity: 2, event_id: @event.id)
    { order: { event_id: event_id, items: [ { ticket_type_id: @ga.id, quantity: quantity } ] } }
  end

  test "placing an order needs login" do
    post api_orders_path, params: order_params, as: :json

    assert_response :unauthorized
  end

  test "a logged-in user places an order" do
    sign_in_as users(:other)

    post api_orders_path, params: order_params, as: :json

    assert_response :created
    body = response.parsed_body
    assert_equal "active", body["status"]
    assert_equal 3000, body["total_cents"]
    assert_equal @event.id, body["event"]["id"]
    assert_equal [ { "name" => "GA", "quantity" => 2, "unit_price_cents" => 1500 } ], body["items"]
    assert_equal users(:other).id, Order.last.user_id
  end

  test "an order that can't be placed returns the reason" do
    sign_in_as users(:other)

    post api_orders_path, params: order_params(quantity: 6), as: :json

    assert_response :unprocessable_entity
    assert_equal [ "Only 5 left for GA." ], response.parsed_body
  end

  test "an order for a missing event is a 404" do
    sign_in_as users(:other)

    post api_orders_path, params: order_params(event_id: 0), as: :json

    assert_response :not_found
  end

  test "malformed order params are a 422, not a 500" do
    sign_in_as users(:other)

    post api_orders_path, params: { order: { event_id: @event.id, items: "lots" } }, as: :json
    assert_response :unprocessable_entity

    post api_orders_path, params: { order: "x" }, as: :json
    assert_includes [ 400, 422 ], response.status
  end

  test "my orders are split into upcoming and past" do
    past_event = Event.create!(user: users(:demo), category: categories(:music), event_title: "Last week", event_body: "x",
                               venue_name: "Hall", city: "Austin", starts_at: 7.days.ago, ends_at: 7.days.ago + 2.hours)
    past_type = past_event.ticket_types.create!(name: "GA", price_cents: 0, quantity: 5)
    mine = Order.create!(user: users(:other), event: past_event)
    mine.order_items.create!(ticket_type: past_type, quantity: 1, unit_price_cents: 0)
    sign_in_as users(:other)
    post api_orders_path, params: order_params, as: :json
    Order.create!(user: users(:demo), event: @event) # someone else's

    get api_orders_path, as: :json

    assert_response :success
    assert_equal [ @event.id ], response.parsed_body["upcoming"].map { |o| o["event"]["id"] }
    assert_equal [ past_event.id ], response.parsed_body["past"].map { |o| o["event"]["id"] }
  end

  test "each order's event carries its category, for the cover image" do
    sign_in_as users(:demo)
    PlaceOrder.new(user: users(:demo), event: @event, items: [ { ticket_type_id: @event.ticket_types.first.id, quantity: 1 } ]).call

    get api_orders_path, as: :json

    assert_equal @event.category.slug, response.parsed_body["upcoming"].first["event"]["category"]["slug"]
  end

  test "cancelling an upcoming order returns its tickets" do
    sign_in_as users(:other)
    post api_orders_path, params: order_params, as: :json
    id = response.parsed_body["id"]

    patch cancel_api_order_path(id), as: :json

    assert_response :success
    assert_equal "cancelled", response.parsed_body["status"]
    assert_equal 5, @ga.reload.remaining
    patch cancel_api_order_path(id), as: :json
    assert_response :unprocessable_entity
    assert_equal [ "This order is already cancelled." ], response.parsed_body
  end

  test "someone else's order can't be cancelled" do
    order = Order.create!(user: users(:demo), event: @event)
    sign_in_as users(:other)

    patch cancel_api_order_path(order), as: :json

    assert_response :not_found
    assert_equal "active", order.reload.status
  end

  test "an order can't be cancelled once the event has started" do
    sign_in_as users(:other)
    post api_orders_path, params: order_params, as: :json
    id = response.parsed_body["id"]

    travel_to @event.starts_at + 1.minute
    patch cancel_api_order_path(id), as: :json

    assert_response :unprocessable_entity
    assert_equal [ "This event has already started, so the order can't be cancelled." ], response.parsed_body
  end
end
