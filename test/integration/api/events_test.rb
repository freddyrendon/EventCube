require "test_helper"

class Api::EventsTest < ActionDispatch::IntegrationTest
  test "index lists events, including ones without a photo" do
    get api_events_path, as: :json

    assert_response :success
    concert = response.parsed_body[events(:concert).id.to_s]
    assert_equal "Rooftop Jazz Night", concert["event_title"]
    assert_nil concert["photoUrl"]
  end

  test "show returns 404 for a missing event" do
    get api_event_path(0), as: :json

    assert_response :not_found
    assert_equal [ "Event does not exist" ], response.parsed_body
  end
end
