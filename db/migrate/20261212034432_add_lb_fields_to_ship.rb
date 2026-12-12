class AddLbFieldsToShip < ActiveRecord::Migration[8.1]
  def change
    add_column :ships, :reviewed_by, :string
    add_column :ships, :external_project_id, :string
    rename_column :ships, :external_id, :external_ship_id
  end
end
