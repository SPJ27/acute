class OmniauthCallbacksController < ApplicationController
  skip_before_action :require_login, only: [ :create, :failure ]

  def create
    auth = request.env["omniauth.auth"]
    slack_id = auth.info.slack_id

    user = User.find_by(slack_id: slack_id)

    if user.nil?
      reset_session
      redirect_to root_path, alert: "Sign in failed: Permission denied. You are not authorized to access this application."
    else
      slack = SlackProfile.new(slack_id)
      user.update(
        real_name: slack.real_name,
        display_name: slack.display_name,
        profile_picture: slack.profile_picture
      )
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
