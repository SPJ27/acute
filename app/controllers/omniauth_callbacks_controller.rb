class OmniauthCallbacksController < ApplicationController
  skip_before_action :require_login, only: [ :create, :failure ]

  def create
    auth = request.env["omniauth.auth"]
    slack_id = auth.info.slack_id

    user = if Flipper.enabled?(:auth_check)
      User.find_by(slack_id: slack_id)
    else
      User.find_or_create_by(slack_id: slack_id)
    end

    if user.nil?
      reset_session
      redirect_to login_path, alert: "Sign in failed: Permission denied. You are not authorized to access this application."
    else
      profile = SlackProfile.fetch(slack_id)
      user.update(profile)
      user.save
      reset_session
      session[:user_id] = user.id
      redirect_to root_path, notice: "Signed in successfully."
    end
  end

  def failure
    redirect_to root_path, alert: "Sign in failed: #{params[:message].to_s.humanize}."
  end
end
