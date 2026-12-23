require "test_helper"

# The event form's zone list lives in frontend/util/event_time.js; every entry must be
# accepted by the backend or events in that zone can never be saved.
class EventTimeZonesTest < ActiveSupport::TestCase
  test "every zone offered by the event form is valid on the backend" do
    source = Rails.root.join("frontend/util/event_time.js").read
    offered = source.scan(/\["([A-Za-z_]+\/[A-Za-z_]+)",/).flatten

    assert_operator offered.size, :>=, 8
    assert_empty offered - Event::TIME_ZONES, "zones the form offers but the backend rejects"
  end
end
