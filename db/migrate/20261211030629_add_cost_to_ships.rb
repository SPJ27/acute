class AddCostToShips < ActiveRecord::Migration[8.1]
  def change
    add_column :ships, :cost, :decimal
  end
end
