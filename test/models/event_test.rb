require "test_helper"

class EventTest < ActiveSupport::TestCase
  def build_event(attrs = {})
    Event.new({
      user: users(:demo), category: categories(:music), event_title: "Jazz", event_body: "Live.",
      venue_name: "The Roof", city: "Brooklyn", time_zone: "America/New_York",
      starts_at_local: "2027-01-16T19:00", ends_at_local: "2027-01-16T22:00"
    }.merge(attrs))
  end

  test "is invalid without an existing category" do
    event = events(:concert)
    event.category_id = 0

    assert_not event.valid?
    assert_includes event.errors[:category], "must exist"
  end

  test "local start time is interpreted in the event's time zone" do
    event = build_event
    event.save!

    assert_equal Time.utc(2027, 1, 17, 0, 0), event.starts_at
    assert_equal "2027-01-16T19:00", event.starts_at_local
  end

  test "the same wall-clock time in Chicago is an hour later in UTC" do
    event = build_event(time_zone: "America/Chicago")
    event.save!

    assert_equal Time.utc(2027, 1, 17, 1, 0), event.starts_at
  end

  test "ends must be after the start" do
    event = build_event(ends_at_local: "2027-01-16T18:00")

    assert_not event.valid?
    assert_includes event.errors.full_messages, "End time must be after the start"
  end

  test "unknown time zones are rejected" do
    event = build_event(time_zone: "Mars/Olympus_Mons")

    assert_not event.valid?
    assert_includes event.errors[:time_zone], "is not included in the list"
  end

  test "venue name and city are required" do
    event = build_event(venue_name: "", city: "")

    assert_not event.valid?
    assert_includes event.errors[:venue_name], "can't be blank"
    assert_includes event.errors[:city], "can't be blank"
  end

  test "an event must have a host" do
    event = build_event(user: nil)

    assert_not event.valid?
    assert_includes event.errors[:user], "must exist"
  end

  test "a start in the hour the clocks skip forward is an error, not silently moved an hour" do
    event = build_event(starts_at_local: "2027-03-14T02:30", ends_at_local: "2027-03-14T05:00")
    assert_not event.valid?
    assert_includes event.errors.full_messages, "Start time falls in the hour the clocks skip forward; pick another time"
  end

  test "a start or end that isn't a date is an error" do
    event = build_event(ends_at_local: "garbage")
    assert_not event.valid?
    assert_includes event.errors.full_messages, "End time must be a valid date and time"
  end
end
