class ReviewController < ApplicationController
  skip_before_action :require_login, only: [ :index ]
  def index
    ships = Ship.all
    ships = ships.where(manual_verification_status: params[:status]) if params[:status].present?
    render inertia: { ships: }
  end

  def show
    @ship = Ship.find(params[:id])
  end

  def update
    @ship = Ship.find(params[:id])
  end
end
