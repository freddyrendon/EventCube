require "test_helper"

class Api::UsersTest < ActionDispatch::IntegrationTest
  test "there is no endpoint listing users" do
    get "/api/users", as: :json

    assert_response :not_found
  end

  test "signup rejects an invalid email" do
    post api_users_path, params: { user: { email: "nope", password: "secret123", first_name: "A", last_name: "B" } }, as: :json

    assert_response :unprocessable_entity
    assert_includes response.parsed_body, "Email is invalid"
  end
end
