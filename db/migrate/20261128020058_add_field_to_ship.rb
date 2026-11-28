class AddFieldToShip < ActiveRecord::Migration[8.1]
  def change
    add_column :ships, :external_id, :string, null: false, default: ""
  end
end
