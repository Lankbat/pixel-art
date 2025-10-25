class CreatePalettes < ActiveRecord::Migration[8.1]
  def change
    create_table :palettes do |t|
      t.string :name, null: false
      t.string :url, null: false
      t.text :colors, null: false
      t.references :user, null: false, foreign_key: true

      t.timestamps
    end

    add_index :palettes, [:user_id, :name], unique: true
  end
end
