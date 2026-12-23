class Api::LikesController < ApplicationController
  before_action :require_logged_in, except: [ :index ]

  def index
    @likes = current_user ? current_user.likes : Like.none
    render :index
  end

  def create
    @like = current_user.likes.new(event_id: require_object(:like)[:event_id])
    if @like.save
      render :show
    else
      render json: @like.errors.map(&:message), status: :unprocessable_entity
    end
  end

  def destroy
    @like = current_user.likes.find_by(id: params[:id])
    return render json: [ "Like does not exist" ], status: :not_found unless @like

    @like.destroy!
    render :show
  end
end
