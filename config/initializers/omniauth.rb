Rails.application.config.middleware.use OmniAuth::Builder do
  provider :hack_club,
           ENV.fetch("HACKCLUB_CLIENT_ID", nil),
           ENV.fetch("HACKCLUB_CLIENT_SECRET", nil),
           scope: "openid slack_id"
end

OmniAuth.config.allowed_request_methods = [ :post ]
OmniAuth.config.logger = Rails.logger
OmniAuth.config.full_host = "https://acute.spj.hackclub.app" if Rails.env.production?