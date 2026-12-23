require "test_helper"

class RootPageTest < ActionDispatch::IntegrationTest
  test "bootstraps the current user when logged in" do
    sign_in_as users(:demo)

    get root_path

    assert_response :success
    assert_includes response.body, "window.currentUser"
    assert_includes response.body, "demo@user.com"
  end

  test "does not bootstrap a user when logged out" do
    get root_path

    assert_response :success
    assert_not_includes response.body, "window.currentUser"
  end

  test "escapes the bootstrapped user so it can't break out of the script tag" do
    users(:demo).update_column(:email, "a</script><script>alert(1)</script>@x.com")
    post api_session_path, params: { user: { email: users(:demo).email, password: "demouser" } }, as: :json

    get root_path

    assert_not_includes response.body, "</script><script>alert(1)"
  end
end
