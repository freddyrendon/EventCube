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

  test "create without choosing a photo succeeds" do
    sign_in_as users(:demo)

    # The form sends the literal string "undefined" when no file was picked.
    post api_events_path, params: { event: {
      event_title: "No Photo Meetup", event_body: "Just people.", location: "Queens, NY",
      category_id: categories(:music).id, host_id: users(:demo).id,
      event_start_date: "2027-02-10", event_start_time: "19:30", photo: "undefined"
    } }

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
end
