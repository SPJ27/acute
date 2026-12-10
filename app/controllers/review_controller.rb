class ReviewController < ApplicationController
  def index
    scope = Ship.all
    scope = scope.where(manual_verification_status: params[:status]) if params[:status].present?
    records = scope.to_a

    profiles = records.map(&:slack_id).compact.uniq.index_with { |id| slack_profile_for(id) }

    ships = records.map do |ship|
      {
        id: ship.id,
        name: ship.name,
        description: ship.description,
        thumbnail_url: ship.thumbnail_url,
        automated_review_status: ship.automated_review_status,
        manual_verification_status: ship.manual_verification_status
      }.merge(submitter_for(ship, profiles[ship.slack_id]))
    end

    render inertia: { ships:, user: current_user_payload }
  end

  def show
    ship = Ship.find(params[:id])
    profile = ship.slack_id.present? ? slack_profile_for(ship.slack_id) : nil
    github_data = GithubCommits.fetch(ship.github_url, since: ship.hackatime_start_date)
    render inertia: {
      ship: ship.as_json.merge(submitter_for(ship, profile)),
      user: current_user_payload,
      github_data: github_data
    }
  end

  def update
    @ship = Ship.find(params[:id])
  end

  private

  def slack_profile_for(slack_id)
    Rails.cache.fetch("slack_profile/#{slack_id}", expires_in: 1.hour) do
      SlackProfile.fetch(slack_id)
    end
  rescue StandardError => e
    Rails.logger.warn("SlackProfile.fetch failed for #{slack_id}: #{e.message}")
    nil
  end

  def submitter_for(ship, profile)
    {
      display_name: profile&.dig("display_name").presence ||
                    profile&.dig("real_name").presence ||
                    ship.user_name,
      profile_picture: profile&.dig("profile_picture")
    }
  end

  def current_user_payload
    { display_name: current_user.display_name, profile_picture: current_user.profile_picture }
  end
end
