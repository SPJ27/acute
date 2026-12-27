
module Api
  class TestController < Api::BaseController
    def index
      ship = Ship.find(params[:ship_id])
      
    end
  end
end
