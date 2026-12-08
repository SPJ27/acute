class HackatimeClient
  def initialize(token:)
    @connection = Faraday.new(url: "https://hackatime-api.vercel.app") do |f|
      f.request :json
      f.response :json
      f.response :raise_error

      f.headers["Authorization"] = "Bearer #{token}"

      f.options.timeout = 10
      f.options.open_timeout = 5
    end
  end

  def ai_usage(start_date:, projects:)
    @connection.post("/api/ai-usage") do |req|
      req.body = {
        start_date: start_date,
        projects: projects
      }
    end
  end
end
