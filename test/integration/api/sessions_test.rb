require "test_helper"

class Api::SessionsTest < ActionDispatch::IntegrationTest
  test "logs in with the right password" do
    post api_session_path, params: { user: { email: "demo@user.com", password: "demouser" } }, as: :json

    assert_response :success
    assert_equal "demo@user.com", response.parsed_body["email"]
  end

  test "rejects a wrong password" do
    post api_session_path, params: { user: { email: "demo@user.com", password: "nope-nope" } }, as: :json

    assert_response :unauthorized
    assert_equal [ "Invalid email/password combination" ], response.parsed_body
  end
end
