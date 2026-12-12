class RemoveStringFromShip < ActiveRecord::Migration[8.1]
  def change
    remove_column :ships, :string, :string
  end
end
