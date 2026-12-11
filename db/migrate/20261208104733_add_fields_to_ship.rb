class AddFieldsToShip < ActiveRecord::Migration[8.1]
  def change
    add_column :ships, :hackatime_token, :string
    add_column :ships, :ai_coding, :float
    add_column :ships, :human_coding, :float
    add_column :ships, :time_spent_per_file, :json
    add_column :ships, :hackatime_start_date, :datetime
    add_column :ships, :hackatime_end_date, :datetime
    add_column :ships, :commits, :json
    change_column :ships, :adjusted_time, :float, default: 0.0
    change_column :ships, :original_time, :float, default: 0.0
  end
end
