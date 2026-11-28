class AddFieldsToShips < ActiveRecord::Migration[8.1]
  def change
    add_column :ships, :user_name, :string, null: false, default: ""
    add_column :ships, :email, :string, null: false, default: ""
    add_column :ships, :slack_id, :string, null: false, default: ""
    add_column :ships, :thumbnail_url, :string, null: false, default: ""
  end
end
