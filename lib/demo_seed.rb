# Loads the demo content from db/seeds/demo_events.yml. Safe to run repeatedly:
# demo events are recreated with dates relative to today.
module DemoSeed
  DATA_FILE = Rails.root.join("db/seeds/demo_events.yml")
  CATEGORIES = [
    "Music", "Nightlife", "Performing & Visual Arts", "Food & Drink", "Sports & Fitness",
    "Business", "Health", "Hobbies", "Travel & Outdoor", "Community"
  ].freeze
  DEMO_PASSWORD = "demouser".freeze

  module_function

  def run!
    data = YAML.load_file(DATA_FILE)

    Event.transaction do
      categories = CATEGORIES.index_with { |title| Category.find_or_create_by!(title: title) }
      hosts = data["hosts"].transform_values { |attrs| find_or_create_host(attrs) }

      kept = data["events"].map do |row|
        upsert_event(row, categories.fetch(row["category"]), hosts.fetch(row["host"]), data["cities"].fetch(row["city"]))
      end
      Event.where(seeded: true).where.not(id: kept.map(&:id)).destroy_all
    end
  end

  # Nightly reset for the public demo: drop visitor-made events older than a day,
  # then rebuild the demo events so their dates stay in the future.
  def reset!
    Event.where(seeded: false).where(created_at: ...1.day.ago).destroy_all
    run!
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
      image_url: "https://picsum.photos/seed/#{row['image']}/1200/600"
    )
    event
  end
end
