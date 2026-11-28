module Api
  class BaseController < ApplicationController
    skip_forgery_protection
    skip_before_action :require_login
  end
end
