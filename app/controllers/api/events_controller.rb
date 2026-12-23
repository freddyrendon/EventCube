class Api::EventsController < ApplicationController
  before_action :require_logged_in, except: [ :index, :show ]
  before_action :find_own_event, only: [ :update, :destroy ]
  before_action :protect_demo_event, only: [ :update, :destroy ]

  def index
    @search = EventSearch.new(params.permit(:q, :category, :city, :date, :tz, :page, :saved), user: current_user)
    render :index
  end

  def show
    @event = Event.find_by(id: params[:id])
    if @event
      render :show
    else
      render json: [ "Event does not exist" ], status: :not_found
    end
  end

  def create
    @event = current_user.events.new(event_params)

    if @event.save
      render :show
    else
      render json: @event.errors.full_messages, status: :unprocessable_entity
    end
  end

  def update
    if @event.update(event_params)
      render :show
    else
      render json: @event.errors.full_messages, status: :unprocessable_entity
    end
  end

  def destroy
    @event.destroy!
    render :show
  end

  private

  # Only the host can change an event; anyone else gets the same 404 as a missing event.
  def find_own_event
    @event = current_user.events.find_by(id: params[:id])
    render json: [ "Event does not exist" ], status: :not_found unless @event
  end

  def protect_demo_event
    render json: [ "This is a demo event and can't be changed." ], status: :forbidden if @event.seeded?
  end

  def event_params
    params.require(:event).permit(
      :event_title,
      :event_body,
      :category_id,
      :time_zone,
      :starts_at_local,
      :ends_at_local,
      :venue_name,
      :address,
      :city,
      :photo,
      ticket_types_attributes: [ :id, :name, :price_cents, :quantity, :sales_end_at_local, :_destroy ]
    ).tap do |permitted|
      # The forms send "undefined" or the current photo URL when no new file was
      # picked; only an actual upload should replace the photo.
      permitted.delete(:photo) unless permitted[:photo].is_a?(ActionDispatch::Http::UploadedFile)
    end
  end
end
