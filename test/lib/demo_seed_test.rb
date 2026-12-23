require "test_helper"

class DemoSeedTest < ActiveSupport::TestCase
  test "creates at least 40 upcoming demo events relative to today" do
    travel_to Time.zone.local(2027, 6, 1, 12) do
      DemoSeed.run!

      seeded = Event.where(seeded: true)
      assert_operator seeded.count, :>=, 40
      assert seeded.all? { |event| event.starts_at > Time.current }, "every demo event is in the future"
      assert seeded.all? { |event| event.starts_at < 61.days.from_now }
    end
  end

  test "covers every category, several cities, and gives the demo user events to host" do
    DemoSeed.run!

    seeded = Event.where(seeded: true)
    assert_equal Category.count, seeded.distinct.count(:category_id)
    assert_operator seeded.distinct.count(:city), :>=, 5
    assert_operator seeded.where(host_id: User.find_by!(email: "demo@user.com").id).count, :>=, 4
    assert seeded.all? { |event| event.image_url.nil? }, "demo events use category covers, not random stock photos"
  end

  test "the demo host's events already have sales and attendees, without duplicates on reseed" do
    DemoSeed.run!
    DemoSeed.run!

    demo = User.find_by!(email: "demo@user.com")
    hosted = Event.where(seeded: true, host_id: demo.id)
    orders = Order.active.where(event: hosted)
    assert_operator orders.distinct.count(:event_id), :>=, 4
    assert orders.none? { |order| order.user_id == demo.id }
    assert_equal orders.count, orders.distinct.count(%i[event_id user_id].map { |c| "orders.#{c}" }.join(" || '-' || "))
  end

  test "running it twice doesn't duplicate anything" do
    DemoSeed.run!
    counts = [ Event.count, User.count, Category.count ]

    DemoSeed.run!

    assert_equal counts, [ Event.count, User.count, Category.count ]
  end

  test "reset removes visitor-made events older than a day and restores the demo events" do
    DemoSeed.run!
    old = events(:concert)
    old.update_columns(created_at: 2.days.ago)
    fresh = Event.create!(user: users(:other), category: categories(:music), event_title: "Fresh", event_body: "x",
                          venue_name: "Hall", city: "Austin", starts_at: 3.days.from_now, ends_at: 3.days.from_now + 2.hours)
    Event.where(seeded: true).first.destroy

    DemoSeed.reset!

    assert_not Event.exists?(old.id)
    assert Event.exists?(fresh.id)
    assert_operator Event.where(seeded: true).count, :>=, 40
  end

  def visitor_event_with_photo(age)
    event = Event.create!(user: users(:other), category: categories(:music), event_title: "Old #{SecureRandom.hex(2)}", event_body: "x",
                          venue_name: "Hall", city: "Austin", starts_at: 3.days.from_now, ends_at: 3.days.from_now + 2.hours)
    event.photo.attach(io: file_fixture("photo.png").open, filename: "photo.png", content_type: "image/png")
    event.update_columns(created_at: age)
    event.photo.blob.update_columns(created_at: age)
    event
  end

  test "reset deletes the photos of the visitor events it removes" do
    blob = visitor_event_with_photo(2.days.ago).photo.blob

    DemoSeed.reset!(purge_files: true)

    assert_not ActiveStorage::Blob.exists?(blob.id)
    assert_not blob.service.exist?(blob.key), "the file itself is gone"
  end

  test "without access to the photo storage, reset keeps the photos for a later sweep" do
    blob = visitor_event_with_photo(2.days.ago).photo.blob

    DemoSeed.reset!(purge_files: false)
    assert ActiveStorage::Blob.exists?(blob.id), "kept: deleting the row would orphan the file"
    assert blob.service.exist?(blob.key)

    DemoSeed.reset!(purge_files: true)
    assert_not ActiveStorage::Blob.exists?(blob.id), "swept once storage is reachable"
  end

  test "only purges files when the storage is reachable: anywhere outside production, or production with R2" do
    assert DemoSeed.storage_reachable?(env: ActiveSupport::EnvironmentInquirer.new("test"), vars: {})
    assert_not DemoSeed.storage_reachable?(env: ActiveSupport::EnvironmentInquirer.new("production"), vars: {})
    assert DemoSeed.storage_reachable?(env: ActiveSupport::EnvironmentInquirer.new("production"), vars: { "R2_BUCKET" => "eventcube" })
  end

  test "re-running keeps demo event ids and visitors' likes, and moves dates forward" do
    DemoSeed.run!
    event = Event.where(seeded: true).order(:id).first
    like = Like.create!(user: users(:other), event: event)

    travel_to 10.days.from_now do
      DemoSeed.run!

      assert Event.exists?(event.id), "same id after the rerun"
      assert Like.exists?(like.id), "likes survive the rerun"
      assert_operator event.reload.starts_at, :>, Time.current
    end
  end

  test "every demo event has tickets, and reruns don't duplicate them" do
    DemoSeed.run!
    counts = TicketType.count

    DemoSeed.run!

    assert Event.where(seeded: true).all? { |event| event.ticket_types.any? }
    assert_equal counts, TicketType.count
    assert TicketType.where(price_cents: 0).exists?, "some free events"
    assert TicketType.where("price_cents > 0").exists?, "some paid events"
  end
end
