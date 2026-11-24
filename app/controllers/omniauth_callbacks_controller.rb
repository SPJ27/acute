class OmniauthCallbacksController < ApplicationController
  def create
    auth = request.env["omniauth.auth"]
    user = User.from_omniauth(auth)

    reset_session
    session[:user_id] = user.id

    redirect_to root_path, notice: "Signed in as #{user.name}."
  end

  def failure
    redirect_to root_path, alert: "Sign in failed: #{params[:message].to_s.humanize}."
  end
end
