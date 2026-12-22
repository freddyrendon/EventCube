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
end
