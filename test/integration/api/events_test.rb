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

  test "create attaches an uploaded photo" do
    sign_in_as users(:demo)

    post api_events_path, params: { event: {
      event_title: "Photo Walk", event_body: "Bring a camera.", location: "Queens, NY",
      category_id: categories(:music).id, host_id: users(:demo).id,
      event_start_date: "2027-02-10", event_start_time: "19:30",
      photo: fixture_file_upload("photo.png", "image/png")
    } }

    assert_response :success
    assert Event.find_by!(event_title: "Photo Walk").photo.attached?
    assert_match %r{/rails/active_storage/}, response.parsed_body["photoUrl"]
  end
end
