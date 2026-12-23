class AddSlugAndForeignKeyToCategories < ActiveRecord::Migration[8.1]
  def up
    add_column :categories, :slug, :string
    execute "UPDATE categories SET slug = trim(both '-' from regexp_replace(lower(title), '[^a-z0-9]+', '-', 'g'))"
    change_column_null :categories, :slug, false
    add_index :categories, :slug, unique: true
    add_index :categories, :title, unique: true

    # Events pointing at categories that don't exist can't satisfy the new foreign key.
    execute "DELETE FROM likes WHERE event_id IN (SELECT id FROM events WHERE category_id NOT IN (SELECT id FROM categories))"
    execute "DELETE FROM events WHERE category_id NOT IN (SELECT id FROM categories)"
    change_column :events, :category_id, :bigint
    add_foreign_key :events, :categories
  end

  def down
    remove_foreign_key :events, :categories
    change_column :events, :category_id, :integer
    remove_index :categories, :title
    remove_index :categories, :slug
    remove_column :categories, :slug
  end
end
