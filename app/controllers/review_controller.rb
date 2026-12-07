class ReviewController < ApplicationController
  def index
    scope = Ship.all
    scope = scope.where(manual_verification_status: params[:status]) if params[:status].present?
    records = scope.to_a

    profiles = records.map(&:slack_id).compact.uniq.index_with do |slack_id|
      Rails.cache.fetch("slack_profile/#{slack_id}", expires_in: 1.hour) do
        SlackProfile.fetch(slack_id)
      end
    rescue StandardError => e
      Rails.logger.warn("SlackProfile.fetch failed for #{slack_id}: #{e.message}")
      nil
    end

    ships = records.map do |ship|
      profile = profiles[ship.slack_id]
      {
        id: ship.id,
        name: ship.name,
        description: ship.description,
        thumbnail_url: ship.thumbnail_url,
        automated_review_status: ship.automated_review_status,
        manual_verification_status: ship.manual_verification_status,
        display_name: profile&.dig("display_name").presence || profile&.dig("real_name").presence || ship.user_name,
    profile_picture: profile&.dig("profile_picture")
      }
    end

    render inertia: {
      ships:,
      user: { display_name: current_user.display_name, profile_picture: current_user.profile_picture }
    }
  end

  def show
    @ship = Ship.find(params[:id])
  end

  def update
    @ship = Ship.find(params[:id])
  end
end
