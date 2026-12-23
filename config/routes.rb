Rails.application.routes.draw do
  root to: "static_pages#root"

  namespace :api, defaults: { format: :json } do
    resources :users, only: [ :create ]
    resource :session, only: [ :create, :destroy ]
    resources :events, only: [ :index, :show, :create, :update, :destroy ]
    resources :likes, only: [ :index, :create, :destroy ]
    resources :categories, only: [ :index ]
  end
end
