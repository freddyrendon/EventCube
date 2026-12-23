require "test_helper"

class EventSearchTest < ActiveSupport::TestCase
  # Wednesday 2027-03-10, noon in New York.
  NOW = Time.find_zone("America/New_York").local(2027, 3, 10, 12)

  setup do
    Event.delete_all
    @food = Category.create!(title: "Food & Drink")
  end

  def event!(title, starts_at, city: "Brooklyn", category: categories(:music), venue: "Hall", hours: 2)
    Event.create!(user: users(:demo), category: category, event_title: title, event_body: "x", venue_name: venue,
                  city: city, time_zone: "America/New_York", starts_at: starts_at, ends_at: starts_at + hours.hours)
  end

  def titles(params = {}, now: NOW, user: nil, **filters)
    EventSearch.new(params.merge(filters), now: now, user: user).results.map(&:event_title)
  end

  test "lists only upcoming or ongoing events, soonest first" do
    event!("Later", NOW + 3.days)
    event!("Past", NOW - 2.days)
    event!("Happening now", NOW - 1.hour, hours: 3)
    event!("Sooner", NOW + 1.day)

    assert_equal [ "Happening now", "Sooner", "Later" ], titles
  end

  test "searches title, venue and city, ignoring case" do
    event!("Rooftop Jazz", NOW + 1.day)
    event!("Taco Tour", NOW + 1.day, venue: "Jazz Kitchen")
    event!("Yoga", NOW + 1.day, city: "Jazzville")
    event!("Board games", NOW + 1.day)

    assert_equal [ "Rooftop Jazz", "Taco Tour", "Yoga" ], titles(q: "jAzZ").sort
  end

  test "treats % and _ in the search text literally" do
    event!("100% Vinyl", NOW + 1.day)
    event!("1000 Vinyls", NOW + 1.day)
    event!("snake_case meetup", NOW + 1.day)
    event!("snakeXcase meetup", NOW + 1.day)

    assert_equal [ "100% Vinyl" ], titles(q: "100%")
    assert_equal [ "snake_case meetup" ], titles(q: "e_c")
  end

  test "filters by category slug and by city" do
    event!("Jazz", NOW + 1.day)
    event!("Tacos", NOW + 1.day, category: @food, city: "Austin")

    assert_equal [ "Tacos" ], titles(category: "food-drink")
    assert_equal [ "Tacos" ], titles(city: "austin")
    assert_equal [], titles(category: "no-such-category")
  end

  test "combines filters" do
    event!("Austin Jazz", NOW + 1.day, city: "Austin")
    event!("Austin Tacos", NOW + 1.day, city: "Austin", category: @food)
    event!("Brooklyn Tacos", NOW + 1.day, category: @food)

    assert_equal [ "Austin Tacos" ], titles(category: "food-drink", city: "Austin", q: "tacos")
  end

  test "date=today and date=tomorrow use the viewer's day" do
    event!("Tonight", NOW + 8.hours)               # Wed 8pm
    event!("Tomorrow morning", NOW + 22.hours)     # Thu 10am
    event!("Friday", NOW + 2.days)

    assert_equal [ "Tonight" ], titles(date: "today", tz: "America/New_York")
    assert_equal [ "Tomorrow morning" ], titles(date: "tomorrow", tz: "America/New_York")
  end

  test "the viewer's time zone moves the day boundary" do
    event!("Wed 11pm in New York", Time.find_zone("America/New_York").local(2027, 3, 10, 23))

    # 11pm in New York is already Thursday in London.
    assert_equal [ "Wed 11pm in New York" ], titles(date: "today", tz: "America/New_York")
    assert_equal [ "Wed 11pm in New York" ], titles(date: "tomorrow", tz: "Europe/London")
  end

  test "date=weekend on a weekday means the coming Saturday and Sunday" do
    zone = Time.find_zone("America/New_York")
    event!("Friday night", zone.local(2027, 3, 12, 20))
    event!("Saturday", zone.local(2027, 3, 13, 12))
    event!("Sunday night", zone.local(2027, 3, 14, 21))
    event!("Monday", zone.local(2027, 3, 15, 9))

    assert_equal [ "Saturday", "Sunday night" ], titles(date: "weekend", tz: "America/New_York")
  end

  test "date=weekend on a Sunday means the rest of today" do
    zone = Time.find_zone("America/New_York")
    sunday = zone.local(2027, 3, 14, 10)
    event!("Sunday brunch", zone.local(2027, 3, 14, 11))
    event!("Next Saturday", zone.local(2027, 3, 20, 11))

    assert_equal [ "Sunday brunch" ], titles({ date: "weekend", tz: "America/New_York" }, now: sunday)
  end

  test "date=week covers the next seven days and date=month the rest of the month" do
    event!("In 6 days", NOW + 6.days)
    event!("In 10 days", NOW + 10.days)
    event!("Next month", NOW + 25.days)

    assert_equal [ "In 6 days" ], titles(date: "week", tz: "America/New_York")
    assert_equal [ "In 6 days", "In 10 days" ], titles(date: "month", tz: "America/New_York")
  end

  test "bad parameters fall back to defaults instead of failing" do
    event!("Jazz", NOW + 1.day)

    assert_equal [ "Jazz" ], titles(date: "someday", tz: "Mars/Olympus", page: "abc")
    assert_equal [ "Jazz" ], titles(page: "-3")
  end

  test "pages through results twelve at a time" do
    14.times { |i| event!(format("Event %02d", i), NOW + (i + 1).hours) }

    search = EventSearch.new({ page: "2" }, now: NOW)
    assert_equal [ "Event 12", "Event 13" ], search.results.map(&:event_title)
    assert_equal 2, search.page
    assert_equal 2, search.total_pages
    assert_equal 14, search.total_count
  end

  test "saved=1 lists the user's saved events, past ones included" do
    past = event!("Past favorite", NOW - 5.days)
    upcoming = event!("Upcoming favorite", NOW + 1.day)
    event!("Not saved", NOW + 1.day)
    [ past, upcoming ].each { |event| Like.create!(user: users(:demo), event: event) }

    assert_equal [ "Past favorite", "Upcoming favorite" ], titles({ saved: "1" }, user: users(:demo))
    assert_equal [], titles({ saved: "1" }, user: nil)
  end

  test "cities lists every city with upcoming events, regardless of filters" do
    event!("A", NOW + 1.day, city: "Seattle")
    event!("B", NOW + 1.day, city: "Austin")
    event!("C", NOW + 1.day, city: "Austin")
    event!("Old", NOW - 3.days, city: "Miami")

    assert_equal [ "Austin", "Seattle" ], EventSearch.new({ city: "Seattle" }, now: NOW).cities
  end
end
