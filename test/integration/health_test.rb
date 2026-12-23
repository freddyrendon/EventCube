require "test_helper"

class HealthTest < ActionDispatch::IntegrationTest
  test "the health check answers before the SPA catch-all" do
    get "/up"

    assert_response :success
    assert_no_match(/id=.root/, response.body)
  end

  test "a page request that accepts anything (curl, link previews) gets the app, not a 404" do
    get "/events", headers: { "Accept" => "*/*" }
    assert_response :success
    assert_includes response.body, "id='root'"
  end
end
