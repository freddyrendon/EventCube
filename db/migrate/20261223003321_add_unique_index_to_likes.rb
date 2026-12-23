class AddUniqueIndexToLikes < ActiveRecord::Migration[8.1]
  def up
    # Drop duplicate saves before enforcing one like per user per event.
    execute <<~SQL
      DELETE FROM likes a USING likes b
      WHERE a.id > b.id AND a.user_id = b.user_id AND a.event_id = b.event_id
    SQL
    add_index :likes, [ :user_id, :event_id ], unique: true
  end

  def down
    remove_index :likes, [ :user_id, :event_id ]
  end
end
