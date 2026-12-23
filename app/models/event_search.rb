# Filters, searches and pages the public events list.
#
#   q        text matched against title, venue and city
#   category category slug
#   city     city name (any case)
#   date     today | tomorrow | weekend | week | month, in the viewer's zone (tz)
#   tz       IANA zone of the viewer; defaults to New York
#   page     1-based page number, PER_PAGE events each
#   saved    "1" for the given user's saved events (past ones included, no paging)
#
# Unknown or malformed values fall back to the default rather than raising.
class EventSearch
  PER_PAGE = 12
  MAX_PAGE = 10_000 # keeps the SQL OFFSET in range for absurd page numbers
  DEFAULT_ZONE = "America/New_York".freeze
  DATE_RANGES = %w[today tomorrow weekend week month].freeze

  def initialize(params, now: Time.current, user: nil)
    @params = params.to_h.with_indifferent_access
    @now = now
    @user = user
  end

  def results
    @results ||= saved? ? filtered : filtered.offset((page - 1) * PER_PAGE).limit(PER_PAGE)
  end

  def page
    saved? ? 1 : @params[:page].to_i.clamp(1, MAX_PAGE)
  end

  def total_count
    @total_count ||= filtered.count
  end

  def total_pages
    saved? ? 1 : [ (total_count / PER_PAGE.to_f).ceil, 1 ].max
  end

  # Every city with upcoming events, for the city filter. Ignores the other filters.
  def cities
    upcoming.distinct.order(:city).pluck(:city)
  end

  private

  def saved?
    @params[:saved].to_s == "1"
  end

  def base
    Event.includes(*Event::JSON_INCLUDES).with_attached_photo.order(:starts_at, :id)
  end

  def upcoming
    Event.where(ends_at: @now..)
  end

  def filtered
    @filtered ||= begin
      scope = saved? ? saved_events : base.merge(upcoming)
      scope = search(scope)
      scope = scope.joins(:category).where(categories: { slug: @params[:category] }) if @params[:category].present?
      scope = scope.where("LOWER(events.city) = ?", @params[:city].downcase) if @params[:city].present?
      range = date_range
      range ? scope.where(starts_at: range) : scope
    end
  end

  def saved_events
    return Event.none unless @user

    base.where(id: @user.likes.select(:event_id))
  end

  def search(scope)
    return scope if @params[:q].blank?

    term = "%#{Event.sanitize_sql_like(@params[:q].strip.downcase)}%"
    scope.where("LOWER(events.event_title) LIKE :term OR LOWER(events.venue_name) LIKE :term OR LOWER(events.city) LIKE :term", term: term)
  end

  def date_range
    return unless DATE_RANGES.include?(@params[:date])

    today = @now.in_time_zone(zone).to_date
    first, last =
      case @params[:date]
      when "today" then [ today, today ]
      when "tomorrow" then [ today + 1, today + 1 ]
      when "weekend" then weekend(today)
      when "week" then [ today, today + 6 ]
      when "month" then [ today, today.end_of_month ]
      end
    zone.local(first.year, first.month, first.day)..zone.local(last.year, last.month, last.day).end_of_day
  end

  # Saturday and Sunday; on a weekend day, the rest of this weekend.
  def weekend(today)
    return [ today, today ] if today.sunday?
    return [ today, today + 1 ] if today.saturday?

    saturday = today + ((6 - today.wday) % 7)
    [ saturday, saturday + 1 ]
  end

  def zone
    @zone ||= ActiveSupport::TimeZone[@params[:tz].to_s] || ActiveSupport::TimeZone[DEFAULT_ZONE]
  end
end
