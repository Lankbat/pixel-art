class CreatePixelArts < ActiveRecord::Migration[8.1]
  def change
    create_table :pixel_arts do |t|
      t.references :user, null: false, foreign_key: true
      t.integer :pixel_size

      t.timestamps
    end
  end
end
