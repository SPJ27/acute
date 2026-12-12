class Ship < ApplicationRecord
  # REQUIRED FIELDS

  #  "external_id" => Required

  #  "name" => Required
  #  "description" => Required
  #  "github_url" => Required
  #  "demo_url" => Required
  #  "ai_declaration" => Required
  #  "thumbnail_url" => Required

  #  "user_name" => Required
  #  "email" => Required
  #  "slack_id" => Required

  # PUBLIC FIELDS

  #  "manual_verification_status"
  #  "public_justification"
  #  "adjusted_time"
  #  "manual_verification_completed_at"
  #  "internal_audit_note" => Only for admins

  # OPTIONAL FIELDS

  #  "hackatime_projects"
  #  "hackatime_token"
  #  hackatime_start_date
  #  hackatime_end_date

  # INTERNAL FIELDS

  #  "id"
  #  "automated_review_completed_at"
  #  "automated_review_status"
  #  "created_at"
  #  "updated_at"
  #  ai_coding
  #  human_coding
  #  original_time
  #  time_spent_per_file

  validates :name, :description, :github_url, :demo_url, :hackatime_projects, :external_ship_id, :external_project_id, :thumbnail_url, :slack_id, presence: true
end
