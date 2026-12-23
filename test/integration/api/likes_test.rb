require "test_helper"

class Api::LikesTest < ActionDispatch::IntegrationTest
  test "create requires login" do
    post api_likes_path, params: { like: { event_id: events(:concert).id } }, as: :json

    assert_response :unauthorized
  end

  test "create uses the logged-in user, ignoring user_id" do
    sign_in_as users(:other)

    post api_likes_path, params: { like: { event_id: events(:concert).id, user_id: users(:demo).id } }, as: :json

    assert_response :success
    assert_equal users(:other).id, response.parsed_body["user_id"]
  end

  test "saving the same event twice is rejected" do
    sign_in_as users(:demo)

    post api_likes_path, params: { like: { event_id: events(:concert).id } }, as: :json

    assert_response :unprocessable_entity
    assert_equal [ "You already saved this event." ], response.parsed_body
  end

  test "another user cannot delete someone else's like" do
    sign_in_as users(:other)

    assert_no_difference "Like.count" do
      delete api_like_path(likes(:demo_likes_concert))
    end
    assert_response :not_found
  end

  test "index returns only the logged-in user's likes" do
    Like.create!(user: users(:other), event: events(:concert))
    sign_in_as users(:demo)

    get api_likes_path, as: :json

    assert_equal [ users(:demo).id ], response.parsed_body.values.map { |like| like["user_id"] }.uniq
  end

  test "index is empty when logged out" do
    get api_likes_path, as: :json

    assert_response :success
    assert_equal({}, response.parsed_body)
  end
end
