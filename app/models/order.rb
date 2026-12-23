class Order < ApplicationRecord
  ACTIVE = "active".freeze
  CANCELLED = "cancelled".freeze

  belongs_to :user
  belongs_to :event
  has_many :order_items, dependent: :destroy

  validates :code, presence: true, uniqueness: true
  validates :status, inclusion: { in: [ ACTIVE, CANCELLED ] }

  before_validation :assign_code, on: :create

  scope :active, -> { where(status: ACTIVE) }

  def total_cents
    order_items.sum { |item| item.quantity * item.unit_price_cents }
  end

  def cancelled?
    status == CANCELLED
  end

  private

  def assign_code
    self.code ||= loop do
      candidate = "EC-#{SecureRandom.alphanumeric(6).upcase}"
      break candidate unless Order.exists?(code: candidate)
    end
  end
end
