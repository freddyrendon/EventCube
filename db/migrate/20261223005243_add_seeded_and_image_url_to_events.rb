class AddSeededAndImageUrlToEvents < ActiveRecord::Migration[8.1]
  def change
    add_column :events, :seeded, :boolean, null: false, default: false
    add_column :events, :image_url, :string
    add_index :events, :seeded
  end
end
