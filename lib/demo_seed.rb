# Loads the demo content from db/seeds/demo_events.yml. Safe to run repeatedly:
# demo events are recreated with dates relative to today.
module DemoSeed
  DATA_FILE = Rails.root.join("db/seeds/demo_events.yml")
  CATEGORIES = [
    "Music", "Nightlife", "Performing & Visual Arts", "Food & Drink", "Sports & Fitness",
    "Business", "Health", "Hobbies", "Travel & Outdoor", "Community"
  ].freeze
  DEMO_PASSWORD = "demouser".freeze

  # General admission price in dollars by category; nil means free RSVP.
  BASE_PRICE = {
    "Music" => 25, "Nightlife" => 20, "Performing & Visual Arts" => 30, "Food & Drink" => 45,
    "Sports & Fitness" => 15, "Business" => 20, "Health" => 18, "Hobbies" => 35,
    "Travel & Outdoor" => 40, "Community" => nil
  }.freeze
  VIP_CATEGORIES = [ "Music", "Nightlife", "Performing & Visual Arts", "Food & Drink" ].freeze
  # Shows the sold-out state on the live demo.
  SOLD_OUT = [ "Dumpling Making Class" ].freeze
  # Tickets the demo user already holds, so My Tickets isn't empty on first login.
  DEMO_ORDERS = { "Street Taco Tasting Tour" => 2, "Sunset Kayak Paddle" => 1, "Improv Night — You Pick the Scenes" => 2 }.freeze

  module_function

  def run!
    data = YAML.load_file(DATA_FILE)

    Event.transaction do
      categories = CATEGORIES.index_with { |title| Category.find_or_create_by!(title: title) }
      hosts = data["hosts"].transform_values { |attrs| find_or_create_host(attrs) }

      kept = data["events"].map do |row|
        event = upsert_event(row, categories.fetch(row["category"]), hosts.fetch(row["host"]), data["cities"].fetch(row["city"]))
        upsert_tickets(event, row["category"])
        event
      end
      Event.where(seeded: true).where.not(id: kept.map(&:id)).destroy_all
      seed_orders(hosts)
    end
  end

  # Nightly reset for the public demo: drop visitor-made events older than a day,
  # then rebuild the demo events so their dates stay in the future.
  #
  # Photos are purged right away (not queued: the rake process exits before a queued job
  # runs) when this process can reach the storage they live in. Otherwise each photo is
  # detached and its blob kept, so a later run with access sweeps it instead of leaving
  # an untracked file behind.
  def reset!(purge_files: storage_reachable?)
    Event.where(seeded: false).where(created_at: ...1.day.ago).find_each do |event|
      purge_files ? event.photo.purge : event.photo.detach
      event.destroy!
    end
    ActiveStorage::Blob.unattached.where(created_at: ...1.day.ago).find_each(&:purge) if purge_files
    # Visitor orders would otherwise drain the demo events' tickets night after night.
    Order.where(created_at: ...1.day.ago).destroy_all
    run!
  end

  # Production stores photos in R2 only when R2_BUCKET is set (config/environments/production.rb);
  # without it this process would be looking at an empty local disk.
  def storage_reachable?(env: Rails.env, vars: ENV)
    !env.production? || vars["R2_BUCKET"].present?
  end

  def find_or_create_host(attrs)
    User.find_by(email: attrs["email"]) ||
      User.create!(attrs.merge("password" => attrs["email"] == "demo@user.com" ? DEMO_PASSWORD : SecureRandom.base58(24)))
  end

  # Updates demo events in place (matched by title) so their ids, links and likes survive resets.
  def upsert_event(row, category, host, time_zone)
    zone = ActiveSupport::TimeZone[time_zone]
    day = zone.today + row["day"]
    starts_at = zone.parse("#{day.iso8601} #{row['start']}")

    event = Event.find_or_initialize_by(seeded: true, event_title: row["title"])
    event.update!(
      user: host, category: category,
      event_body: row["body"],
      venue_name: row["venue"], address: row["address"], city: row["city"], time_zone: time_zone,
      starts_at: starts_at, ends_at: starts_at + row["hours"].hours,
      image_url: nil # category covers (frontend EventCover) instead of random stock photos
    )
    event
  end

  def upsert_tickets(event, category)
    base = BASE_PRICE[category]
    rows = base ? [ [ "General Admission", base * 100, 100 ] ] : [ [ "Free RSVP", 0, 150 ] ]
    rows << [ "VIP", (base * 250).round(-2), 20 ] if base && VIP_CATEGORIES.include?(category)
    rows = [ [ "Class Seat", base * 100, 8 ] ] if SOLD_OUT.include?(event.event_title)

    rows.each do |name, price_cents, quantity|
      type = event.ticket_types.find_or_initialize_by(name: name)
      type.update!(price_cents: price_cents, quantity: [ quantity, type.persisted? ? type.sold : 0 ].max)
    end
  end

  def seed_orders(hosts)
    give_tickets(hosts.fetch("maya"), Event.find_by!(seeded: true, event_title: SOLD_OUT.first), :all)
    DEMO_ORDERS.each do |title, quantity|
      give_tickets(hosts.fetch("demo"), Event.find_by!(seeded: true, event_title: title), quantity)
    end
    seed_host_sales(hosts)
  end

  # The other demo people buy a few tickets to the demo account's events, so its
  # organizer dashboard has numbers and attendees from the first visit.
  def seed_host_sales(hosts)
    buyers = hosts.except("demo").values.sort_by(&:id)
    Event.where(seeded: true, host_id: hosts.fetch("demo").id).order(:starts_at).each_with_index do |event, i|
      buyers.first(1 + (i % buyers.size)).each_with_index do |buyer, j|
        give_tickets(buyer, event, 1 + ((i + j) % 4))
      end
    end
  end

  # Skipped when the user already has an active order for the event.
  def give_tickets(user, event, quantity)
    return if event.orders.active.exists?(user: user)

    type = event.ticket_types.first
    count = quantity == :all ? type.remaining : quantity
    return if count <= 0

    order = event.orders.create!(user: user)
    order.order_items.create!(ticket_type: type, quantity: count, unit_price_cents: type.price_cents)
  end
end
