class AddFieldsToUsers < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :real_name, :string
    add_column :users, :display_name, :string
    add_column :users, :profile_picture, :string
  end
end
