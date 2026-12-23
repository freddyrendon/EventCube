class AddScheduleAndVenueToEvents < ActiveRecord::Migration[8.1]
  class MigrationEvent < ActiveRecord::Base
    self.table_name = "events"
  end

  def up
    add_column :events, :starts_at, :datetime
    add_column :events, :ends_at, :datetime
    add_column :events, :time_zone, :string, null: false, default: "America/New_York"
    add_column :events, :venue_name, :string
    add_column :events, :address, :string
    add_column :events, :city, :string

    MigrationEvent.reset_column_information
    MigrationEvent.find_each do |event|
      zone = ActiveSupport::TimeZone[event.time_zone]
      starts_at = parse_old_start(zone, event.event_start_date, event.event_start_time) ||
        zone.now.beginning_of_day + 30.days + 19.hours
      venue, city = split_location(event.location)
      event.update_columns(starts_at: starts_at, ends_at: starts_at + 3.hours, venue_name: venue, city: city)
    end

    change_column_null :events, :starts_at, false
    change_column_null :events, :ends_at, false
    change_column_null :events, :venue_name, false
    change_column_null :events, :city, false
    add_index :events, :starts_at
    add_index :events, :city

    remove_index :events, :location
    remove_column :events, :location
    remove_column :events, :event_start_date
    remove_column :events, :event_start_time
  end

  def down
    raise ActiveRecord::IrreversibleMigration
  end

  private

  # Old rows hold free text like "2022-09-02" and "18-00-00" or "15:00:00".
  def parse_old_start(zone, date, time)
    return nil if date.blank?
    clock = time.to_s.tr("-", ":").presence || "19:00"
    zone.parse("#{date} #{clock}")
  rescue ArgumentError
    nil
  end

  # "The Bronx, NY" -> ["The Bronx", "The Bronx"]; "Randall's Island Park" -> [that, "New York"]
  def split_location(location)
    parts = location.to_s.split(",").map(&:strip).reject(&:empty?)
    venue = parts.first.presence || "To be announced"
    city = parts.size > 1 ? parts.first : "New York"
    [ venue, city ]
  end
end
