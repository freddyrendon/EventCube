class CreateTicketing < ActiveRecord::Migration[8.1]
  def change
    create_table :ticket_types do |t|
      t.references :event, null: false, foreign_key: true
      t.string :name, null: false
      t.integer :price_cents, null: false, default: 0
      t.integer :quantity, null: false
      t.datetime :sales_end_at
      t.timestamps
    end

    create_table :orders do |t|
      t.references :user, null: false, foreign_key: true
      t.references :event, null: false, foreign_key: true
      t.string :code, null: false, index: { unique: true }
      t.string :status, null: false, default: "active"
      t.datetime :cancelled_at
      t.timestamps
    end

    create_table :order_items do |t|
      t.references :order, null: false, foreign_key: true
      t.references :ticket_type, null: false, foreign_key: true
      t.integer :quantity, null: false
      t.integer :unit_price_cents, null: false
      t.timestamps
    end

    # Never used by the app; orders replace it.
    drop_table :registrations do |t|
      t.integer :user_id, null: false
      t.integer :event_id, null: false
      t.timestamps
      t.index :event_id
      t.index :user_id
    end
  end
end
