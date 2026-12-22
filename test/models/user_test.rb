require "test_helper"

class UserTest < ActiveSupport::TestCase
  test "find_by_credentials returns the user only for the right password" do
    demo = users(:demo)

    assert_equal demo, User.find_by_credentials("demo@user.com", "demouser")
    assert_nil User.find_by_credentials("demo@user.com", "wrong-password")
    assert_nil User.find_by_credentials("nobody@example.com", "demouser")
  end

  test "password must be at least 6 characters" do
    user = User.new(first_name: "A", last_name: "B", email: "a@b.com", password: "12345")

    assert_not user.valid?
    assert_includes user.errors[:password], "is too short (minimum is 6 characters)"
  end
end
