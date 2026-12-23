class Event < ApplicationRecord
  TIME_ZONES = ActiveSupport::TimeZone::MAPPING.values.uniq.freeze
  # Everything the event JSON needs, loaded up front.
  PHOTO_TYPES = %w[image/jpeg image/png image/webp image/gif].freeze
  PHOTO_MAX_BYTES = 5.megabytes
  JSON_INCLUDES = [ :user, :category, { ticket_types: { order_items: :order } } ].freeze

  has_one_attached :photo

  belongs_to :category
  belongs_to :user, foreign_key: :host_id, inverse_of: :events
  has_many :likes, dependent: :destroy
  # Orders must be destroyed before ticket types: TicketType restricts deletion while
  # it has order items (see "a host can delete an event that has orders").
  has_many :orders, dependent: :destroy
  has_many :ticket_types, -> { order(:price_cents, :id) }, dependent: :destroy, inverse_of: :event
  accepts_nested_attributes_for :ticket_types, allow_destroy: true

  validates :event_title, :event_body, :venue_name, :city, :starts_at, :ends_at, presence: true
  validates :time_zone, inclusion: { in: TIME_ZONES }
  validate :ends_after_start
  validate :sold_ticket_types_kept
  validate :photo_is_a_small_image

  # The API takes and returns wall-clock times ("2027-01-16T19:00") in the event's
  # own time zone; starts_at/ends_at are stored in UTC.
  attr_writer :starts_at_local, :ends_at_local
  before_validation :apply_local_times

  def starts_at_local
    local_string(starts_at)
  end

  def ends_at_local
    local_string(ends_at)
  end

  private

  def zone
    ActiveSupport::TimeZone[time_zone] if TIME_ZONES.include?(time_zone)
  end

  def apply_local_times
    return unless zone

    { starts_at: @starts_at_local, ends_at: @ends_at_local }.each do |attr, value|
      next if value.blank?

      time, problem = LocalTime.parse(zone, value)
      problem ? errors.add(attr, LocalTime.message(problem)) : self[attr] = time
    end
  end

  def local_string(time)
    return nil unless time
    time.in_time_zone(zone || "UTC").strftime("%Y-%m-%dT%H:%M")
  end

  # The content type is sniffed from the file itself by Active Storage, so a renamed PDF
  # is still caught.
  def photo_is_a_small_image
    return unless photo.attached? && attachment_changes["photo"]

    errors.add(:photo, "must be a JPEG, PNG, WebP or GIF image") unless PHOTO_TYPES.include?(photo.blob.content_type)
    errors.add(:photo, "must be 5 MB or smaller") if photo.blob.byte_size > PHOTO_MAX_BYTES
  end

  # Without this, autosave's destroy! raises RecordNotDestroyed (a 500) instead of a message.
  def sold_ticket_types_kept
    ticket_types.select(&:marked_for_destruction?).each do |type|
      # Any order counts, cancelled too: My Tickets still lists those orders' lines.
      errors.add(:base, "#{type.name} has orders and can't be removed") if type.order_items.exists?
    end
  end

  def ends_after_start
    return unless starts_at && ends_at
    errors.add(:ends_at, "must be after the start") unless ends_at > starts_at
  end
end
