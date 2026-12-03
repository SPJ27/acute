class SessionsController < ApplicationController
  skip_before_action :require_login, only: [ :new ]
  def index
    reset_session
    redirect_to root_path, notice: "Signed out."
  end

  def new
    redirect_to root_path if logged_in?
  end

  private
end
