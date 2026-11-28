module Api
  class ShipsController < Api::BaseController
    def create
      ship = Ship.new(ship_params)

      if ship.save
        ReviewProjectsJob.perform_later(ship_id: ship.id)
        render json: { message: "Ship created successfully" },
               status: :created
      else
        render json: { error: ship.errors.full_messages },
               status: :unprocessable_entity
      end
    end

    def index
      ship = Ship.find_by(external_id: params[:id])
      puts "Ship found: #{ship.inspect}" if ship.present?
      if ship.present?
        render json: { manual_verification_status: ship.manual_verification_status, public_justification: ship.public_justification, adjusted_time: ship.adjusted_time, internal_audit_note: ship.internal_audit_note, manual_verification_completed_at: ship.manual_verification_completed_at }
      else
        render json: { error: "Ship not found" }, status: :not_found
      end
    end

    private

    def ship_params
      params.expect(
        ship: [
          :name,
          :description,
          :github_url,
          :external_id,
          :user_name,
          :email,
          :slack_id,
          :demo_url,
          :thumbnail_url,
          :ai_declaration,
          hackatime_projects: []
        ]
      )
    end
  end
end
