require "test_helper"

class Api::CategoriesTest < ActionDispatch::IntegrationTest
  test "index lists categories sorted by title, with slugs" do
    Category.create!(title: "Business")

    get api_categories_path, as: :json

    assert_response :success
    assert_equal [ { "id" => Category.find_by!(title: "Business").id, "title" => "Business", "slug" => "business" },
                   { "id" => categories(:music).id, "title" => "Music", "slug" => "music" } ], response.parsed_body
  end
end
