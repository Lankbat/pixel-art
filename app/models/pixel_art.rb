class PixelArt < ApplicationRecord
  belongs_to :user
  has_one_attached :image

  validates :pixel_size, presence: true, numericality: { greater_than: 0 }
  validates :image, presence: true
end
