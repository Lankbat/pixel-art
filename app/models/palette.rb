class Palette < ApplicationRecord
  belongs_to :user

  validates :name, presence: true, uniqueness: { scope: :user_id }
  validates :url, presence: true, format: { with: URI::DEFAULT_PARSER.make_regexp(%w[http https]), message: "must be a valid URL" }
  validates :colors, presence: true

  # Serialize colors as an array of hex codes
  serialize :colors, coder: JSON

  # Extract name from URL if not provided
  before_validation :set_default_name, if: -> { name.blank? && url.present? }

  private

  def set_default_name
    self.name = URI.parse(url).host || "Palette"
  rescue URI::InvalidURIError
    self.name = "Palette"
  end
end
