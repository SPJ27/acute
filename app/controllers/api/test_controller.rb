module Api
  class TestController < Api::BaseController
    def index
      hackatime_client = HackatimeClient.new(token: params[:hackatime_access_token])
      hackatime_data = hackatime_client.ai_usage(start_date: "2026-10-01", projects: [ "acute", "kinetic" ])
      data = hackatime_data.body
      render json: { "total" => data["total"], "human_coding" => data["human_coding"], "ai_coding" => data["ai_coding"] }
    end
  end
end
