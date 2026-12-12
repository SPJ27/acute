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

ActiveRecord::Schema[8.1].define(version: 2026_12_12_034432) do
  create_table "flipper_features", force: :cascade do |t|
    t.string "key", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["key"], name: "index_flipper_features_on_key", unique: true
  end

  create_table "flipper_gates", force: :cascade do |t|
    t.string "feature_key", null: false
    t.string "key", null: false
    t.text "value"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["feature_key", "key", "value"], name: "index_flipper_gates_on_feature_key_and_key_and_value", unique: true
  end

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
    t.float "adjusted_time", default: 0.0
    t.float "original_time", default: 0.0
    t.string "internal_audit_note", default: "", null: false
    t.string "ai_declaration"
    t.datetime "automated_review_completed_at"
    t.datetime "manual_verification_completed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "external_ship_id", default: "", null: false
    t.string "user_name", default: "", null: false
    t.string "email", default: "", null: false
    t.string "slack_id", default: "", null: false
    t.string "thumbnail_url", default: "", null: false
    t.string "hackatime_token"
    t.float "ai_coding"
    t.float "human_coding"
    t.json "time_spent_per_file"
    t.datetime "hackatime_start_date"
    t.datetime "hackatime_end_date"
    t.json "commits"
    t.decimal "cost"
    t.string "reviewed_by"
    t.string "external_project_id"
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
