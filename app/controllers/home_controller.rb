class HomeController < ApplicationController
  skip_before_action :require_login, only: [ :index ]
  def index
    @ships = Ship.all
    @ships = @ships.where(manual_verification_status: params[:status]) if params[:status].present?
  end
end
