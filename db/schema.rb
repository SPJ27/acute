# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_03_045252) do
  create_table "flippers", force: :cascade do |t|
    t.string "name", null: false
    t.string "description", null: false
    t.boolean "enabled", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "ships", force: :cascade do |t|
    t.string "name"
    t.string "description"
    t.string "github_url"
    t.string "demo_url"
    t.string "hackatime_projects"
    t.string "manual_verification_status", default: "pending_automated", null: false
    t.string "automated_review_status", default: "pending", null: false
    t.string "public_justification"
    t.integer "adjusted_time", default: 0, null: false
    t.integer "original_time", default: 0, null: false
    t.string "internal_audit_note", default: "", null: false
    t.string "ai_declaration"
    t.datetime "automated_review_completed_at"
    t.datetime "manual_verification_completed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "string"
    t.string "external_id", default: "", null: false
    t.string "user_name", default: "", null: false
    t.string "email", default: "", null: false
    t.string "slack_id", default: "", null: false
    t.string "thumbnail_url", default: "", null: false
  end

  create_table "users", force: :cascade do |t|
    t.string "slack_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.boolean "admin", default: false, null: false
    t.string "name"
    t.string "real_name"
    t.string "display_name"
    t.string "profile_picture"
  end
end
