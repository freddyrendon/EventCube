require "test_helper"

class HealthTest < ActionDispatch::IntegrationTest
  test "the health check answers before the SPA catch-all" do
    get "/up"

    assert_response :success
    assert_no_match(/id=.root/, response.body)
  end
end
