# Parses wall-clock times from the forms ("2027-03-14T02:30") in a given time zone.
# Returns [time, problem]: problem is nil, :invalid (not a date) or :skipped (a time in
# the hour the clocks skip forward, which ActiveSupport would silently move an hour).
# In the hour that repeats when clocks go back, the first (daylight) occurrence is used.
module LocalTime
  FORMAT = "%Y-%m-%dT%H:%M".freeze
  WALL_CLOCK = /\A(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/

  def self.parse(zone, value)
    return [ nil, nil ] if value.blank?

    time = zone.parse(value.to_s)
    return [ nil, :invalid ] unless time

    wall = value.to_s[WALL_CLOCK, 1]
    return [ nil, :skipped ] if wall && time.strftime(FORMAT) != wall

    [ time, nil ]
  rescue ArgumentError
    [ nil, :invalid ]
  end

  # Error text to add on the attribute (labelled through config/locales/en.yml).
  def self.message(problem)
    case problem
    when :invalid then "must be a valid date and time"
    when :skipped then "falls in the hour the clocks skip forward; pick another time"
    end
  end
end
