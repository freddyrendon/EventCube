require "test_helper"

class Api::MalformedRequestsTest < ActionDispatch::IntegrationTest
  def assert_bad_request
    assert_response :bad_request
    assert_equal [ "The request was malformed." ], response.parsed_body
  end

  test "log in without credentials, or with them as text, is a 400 not a crash" do
    post api_session_path, params: {}, as: :json
    assert_bad_request
    post api_session_path, params: { user: "x" }, as: :json
    assert_bad_request
  end

  test "sign up with the user as text is a 400" do
    post api_users_path, params: { user: "x" }, as: :json
    assert_bad_request
  end

  test "event create and update with the event as text are 400s" do
    sign_in_as users(:demo)
    post api_events_path, params: { event: "x" }, as: :json
    assert_bad_request
    patch api_event_path(events(:concert)), params: { event: "x" }, as: :json
    assert_bad_request
  end

  test "saving with the like as text is a 400" do
    sign_in_as users(:demo)
    post api_likes_path, params: { like: "x" }, as: :json
    assert_bad_request
  end
end
