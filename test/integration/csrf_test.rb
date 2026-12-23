require "test_helper"

class CsrfTest < ActionDispatch::IntegrationTest
  setup { ActionController::Base.allow_forgery_protection = true }
  teardown { ActionController::Base.allow_forgery_protection = false }

  test "a write without the CSRF token is rejected with a friendly message" do
    post api_session_path, params: { user: { email: "demo@user.com", password: "demouser" } }, as: :json

    assert_response :unprocessable_entity
    assert_equal [ "Your session expired. Refresh the page and try again." ], response.parsed_body
  end

  test "a write with the token from the page succeeds" do
    get root_path
    token = response.body[/<meta name="csrf-token" content="([^"]+)"/, 1]

    post api_session_path, params: { user: { email: "demo@user.com", password: "demouser" } },
      headers: { "X-CSRF-Token" => token }, as: :json

    assert_response :success
  end
end
