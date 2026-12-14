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

    def update
      ship = Ship.find(params[:id])
      if ship.update(ship_review_params.merge(manual_verification_completed_at: Time.now.utc))
        render json: { message: "Ship updated successfully" },
               status: :ok
      else
        render json: { error: ship.errors.full_messages },
               status: :unprocessable_entity
      end
    end

    def index
      ship = Ship.find_by(external_ship_id: params[:id])
      return render json: { error: "Ship not found" }, status: :not_found unless ship

      payload = {
        manual_verification_status: ship.manual_verification_status,
        public_justification: ship.public_justification,
        adjusted_time: ship.adjusted_time,
        manual_verification_completed_at: ship.manual_verification_completed_at
      }

      payload[:internal_audit_note] = ship.internal_audit_note if params[:include_internal_audit_note] == "true"
      render json: payload
    end

    private

    def ship_params
      params.expect(
        ship: [
          :name,
          :description,
          :demo_url,
          :github_url,
          :external_ship_id,
          :external_project_id,
          :user_name,
          :email,
          :slack_id,
          :thumbnail_url,
          :ai_declaration,
          :hackatime_token,
          :hackatime_start_date,
          :hackatime_end_date,
          { hackatime_projects: [] }

        ]
      )
    end

    def ship_review_params
      params.expect(
          :manual_verification_status,
          :public_justification,
          :adjusted_time,
          :internal_audit_note
      )
    end
  end
end
