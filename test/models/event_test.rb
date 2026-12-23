require "test_helper"

class EventTest < ActiveSupport::TestCase
  test "is invalid without an existing category" do
    event = events(:concert)
    event.category_id = 0

    assert_not event.valid?
    assert_includes event.errors[:category], "must exist"
  end
end
