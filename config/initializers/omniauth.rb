Rails.application.config.middleware.use OmniAuth::Builder do
  provider :hack_club,
           ENV.fetch("HACKCLUB_CLIENT_ID"),
           ENV.fetch("HACKCLUB_CLIENT_SECRET"),
           scope: "openid email name slack_id"
end

OmniAuth.config.allowed_request_methods = [ :post ]
OmniAuth.config.logger = Rails.logger
