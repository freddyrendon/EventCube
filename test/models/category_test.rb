require "test_helper"

class CategoryTest < ActiveSupport::TestCase
  test "slug is generated from the title" do
    category = Category.create!(title: "Food & Drink")

    assert_equal "food-drink", category.slug
  end

  test "titles and slugs are unique" do
    duplicate = Category.new(title: "Music")

    assert_not duplicate.valid?
    assert_includes duplicate.errors[:title], "has already been taken"
  end
end
