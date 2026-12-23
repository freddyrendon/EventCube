class TicketType < ApplicationRecord
  belongs_to :event
  has_many :order_items, dependent: :restrict_with_error

  validates :name, presence: true, length: { maximum: 60 }
  validates :price_cents, numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 100_000 }
  validates :quantity, numericality: { only_integer: true, greater_than: 0, less_than_or_equal_to: 10_000 }
  validate :quantity_covers_tickets_sold, if: -> { persisted? && quantity_changed? }

  # Marks the record changed when the sales end differs, so nested-attributes autosave doesn't
  # skip a row whose only edit is its sales end (the value is applied in before_validation,
  # once the zone is known). The form resends every row; unchanged ones stay untouched.
  def sales_end_at_local=(value)
    @sales_end_at_local = value
    sales_end_at_will_change! unless value.to_s == sales_end_at_local.to_s
  end
  before_validation :apply_sales_end_local

  # Tickets in orders that haven't been cancelled.
  def sold
    # Lists preload order_items with their orders (Event::WITH_TICKETS) to avoid a query per type.
    if order_items.loaded?
      order_items.sum { |item| item.order.status == Order::ACTIVE ? item.quantity : 0 }
    else
      order_items.joins(:order).where(orders: { status: Order::ACTIVE }).sum(:quantity)
    end
  end

  def remaining
    [ quantity - sold, 0 ].max
  end

  # On sale until its own sales end (if any) and never after the event starts.
  def on_sale?(now = Time.current)
    now < event.starts_at && (sales_end_at.nil? || now < sales_end_at)
  end

  def sales_end_at_local
    sales_end_at && event&.time_zone && sales_end_at.in_time_zone(event.time_zone).strftime("%Y-%m-%dT%H:%M")
  end

  private

  def apply_sales_end_local
    return if @sales_end_at_local.nil?
    zone = ActiveSupport::TimeZone[event&.time_zone.to_s]
    return self.sales_end_at = nil if @sales_end_at_local.blank? || zone.nil?

    time, problem = LocalTime.parse(zone, @sales_end_at_local)
    problem ? errors.add(:sales_end_at, LocalTime.message(problem)) : self.sales_end_at = time
  end

  def quantity_covers_tickets_sold
    already = sold
    errors.add(:quantity, "can't be less than the #{already} already sold") if quantity.to_i < already
  end
end
