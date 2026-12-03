class CreateFlippers < ActiveRecord::Migration[8.1]
  def change
    create_table :flippers do |t|
      t.string :name, null: false
      t.string :description, null: false
      t.boolean :enabled, null: false, default: false

      t.timestamps
    end
  end
end
