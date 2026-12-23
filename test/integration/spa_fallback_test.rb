require "test_helper"

# The frontend uses real URLs (/events/12), so reloading or sharing one must load the app.
class SpaFallbackTest < ActionDispatch::IntegrationTest
  test "deep links load the app shell" do
    [ "/events", "/events/12", "/events/12/edit", "/saved", "/login" ].each do |path|
      get path, headers: { "Accept" => "text/html" }

      assert_response :success, path
      assert_match(/id=["']root["']/, response.body, path)
    end
  end

  test "deep links still bootstrap the logged-in user" do
    sign_in_as users(:demo)

    get "/events/12", headers: { "Accept" => "text/html" }

    assert_includes response.body, "demo@user.com"
  end

  test "unknown API paths stay JSON 404s, not the app shell" do
    get "/api/nope", headers: { "Accept" => "text/html" }

    assert_response :not_found
    assert_no_match(/id=["']root["']/, response.body)
  end

  test "requests for files that don't exist aren't served the app" do
    get "/missing.png"

    assert_response :not_found
  end
end
