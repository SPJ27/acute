class CreateShips < ActiveRecord::Migration[8.1]
  def change
    create_table :ships do |t|
      t.string :name
      t.string :description
      t.string :github_url
      t.string :demo_url
      t.string :hackatime_projects
      t.string :manual_verification_status, default: "pending_automated", null: false
      t.string :automated_review_status, default: "pending", null: false
      t.string :public_justification
      t.integer :adjusted_time, null: false, default: 0
      t.integer :original_time, null: false, default: 0
      t.string :internal_audit_note, null: false, default: ""
      t.string :ai_declaration
      t.timestamp :automated_review_completed_at
      t.timestamp :manual_verification_completed_at

      t.timestamps
    end
  end
end
