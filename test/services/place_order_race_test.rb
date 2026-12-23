require "test_helper"

# Runs outside a test transaction so two real connections can compete for the last ticket.
class PlaceOrderRaceTest < ActiveSupport::TestCase
  self.use_transactional_tests = false

  setup do
    @host = User.create!(first_name: "Race", last_name: "Host", email: "race-host-#{SecureRandom.hex(4)}@example.com", password: "password1")
    @buyers = Array.new(2) { |i| User.create!(first_name: "Buyer#{i}", last_name: "X", email: "race-buyer-#{SecureRandom.hex(4)}@example.com", password: "password1") }
    category = Category.create!(title: "Race #{SecureRandom.hex(4)}")
    @event = Event.create!(user: @host, category: category, event_title: "Race", event_body: "x", venue_name: "Hall",
                           city: "Austin", starts_at: 2.days.from_now, ends_at: 2.days.from_now + 1.hour)
    @type = @event.ticket_types.create!(name: "Last seat", price_cents: 0, quantity: 1)
  end

  teardown do
    Order.where(event: @event).destroy_all
    @event.destroy
    @event.category.destroy
    ([ @host ] + @buyers).each(&:destroy)
  end

  test "two people buying the last ticket at once: exactly one gets it" do
    gate = Queue.new
    results = @buyers.map do |buyer|
      Thread.new do
        ActiveRecord::Base.connection_pool.with_connection do
          gate.pop
          PlaceOrder.new(user: buyer, event: Event.find(@event.id), items: [ { ticket_type_id: @type.id, quantity: 1 } ]).call
        end
      end
    end
    2.times { gate << :go }
    outcomes = results.map(&:value)

    assert_equal 1, outcomes.count(&:success?)
    assert_equal [ "Last seat is sold out." ], outcomes.reject(&:success?).first.errors
    assert_equal 0, @type.reload.remaining
  end
end
