class User < ApplicationRecord
  has_secure_password
  has_many :pixel_arts, dependent: :destroy
  has_many :palettes, dependent: :destroy

  validates :username, presence: true, uniqueness: { case_sensitive: false }
  validates :password, length: { minimum: 6 }, if: -> { new_record? || !password.nil? }

  before_save :downcase_username

  private

  def downcase_username
    self.username = username.downcase
  end
end
