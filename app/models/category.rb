class Category < ApplicationRecord
  has_many :events, dependent: :restrict_with_error

  before_validation { self.slug = title.to_s.parameterize if slug.blank? }

  validates :title, presence: true, uniqueness: true
  validates :slug, presence: true, uniqueness: true
end
