class ReviewController < ApplicationController
  def index
      ships = Ship.all
      ships = ships.where(manual_verification_status: params[:status]) if params[:status].present?
      render inertia: { ships:, user: { display_name: current_user.display_name, profile_picture: current_user.profile_picture } }
  end

  def show
    @ship = Ship.find(params[:id])
  end

  def update
    @ship = Ship.find(params[:id])
  end
end
