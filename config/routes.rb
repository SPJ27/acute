Rails.application.routes.draw do
  # Redirect to localhost from 127.0.0.1 to use same IP address with Vite server
  constraints(host: "127.0.0.1") do
    get "(*path)", to: redirect { |params, req| "#{req.protocol}localhost:#{req.port}/#{params[:path]}" }
  end
  get "inertia-example", to: "inertia_example#index"
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker

  # Defines the root path route ("/")
  root "review#index"
  get    "/auth/:provider/callback", to: "omniauth_callbacks#create"
  get    "/auth/failure",            to: "omniauth_callbacks#failure"
  get "/logout",                  to: "sessions#index", as: :logout
  get "/login",                   to: "sessions#new", as: :login

  admin_constraint = lambda do |request|
    user = User.find_by(id: request.session[:user_id])
    user&.admin?
  end

  constraints(admin_constraint) do
    mount Flipper::UI.app(Flipper) => "/flipper"
  end
  resources :review, only: [ :show, :update ]
  namespace :api do
    resources :ships, only: [ :create, :update, :index ]
    # resources :test, only: [ :index ]
  end
end
