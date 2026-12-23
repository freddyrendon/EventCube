class RequireHostOnEvents < ActiveRecord::Migration[8.1]
  def up
    # Old events could be created without a host (host_id came from params); one such row
    # made the whole events list fail. Remove them, then enforce the relationship.
    orphaned = "SELECT id FROM events WHERE host_id IS NULL OR host_id NOT IN (SELECT id FROM users)"
    execute "DELETE FROM likes WHERE event_id IN (#{orphaned})"
    execute "DELETE FROM events WHERE id IN (#{orphaned})"

    change_column :events, :host_id, :bigint, null: false
    add_index :events, :host_id
    add_foreign_key :events, :users, column: :host_id
  end

  def down
    remove_foreign_key :events, column: :host_id
    remove_index :events, :host_id
    change_column :events, :host_id, :integer, null: true
  end
end
