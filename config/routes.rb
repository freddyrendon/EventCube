Rails.application.routes.draw do
  root to: "static_pages#root"

  namespace :api, defaults: { format: :json } do
    resources :users, only: [ :create ]
    resource :session, only: [ :create, :destroy ]
    resources :events, only: [ :index, :show, :create, :update, :destroy ]
    resources :likes, only: [ :index, :create, :destroy ]
    resources :categories, only: [ :index ]
    resources :orders, only: [ :index, :create ] do
      member { patch :cancel }
    end
    namespace :organizer do
      resources :events, only: [ :index, :show ]
    end
  end

  # Render health checks; must stay above the SPA catch-all below.
  get "up" => "rails/health#show", as: :rails_health_check

  # Real frontend URLs (/events/12) load the app on reload or when shared, including for
  # clients that accept anything (curl, link previews). API paths, Rails internals and file
  # requests (anything with an extension) are left alone.
  get "*path", to: "static_pages#root", format: false, constraints: ->(req) {
    (req.format.html? || req.format == Mime::ALL) && !req.path.start_with?("/api/", "/rails/") && File.extname(req.path).empty?
  }
end
