class Api::EventsController < ApplicationController
    # before_action :require_logged_in, only: [:create, :update, :destroy]

    def index
        @events = Event.all

        render :index
    end

    def show
        @event = Event.find_by(id: params[:id])
        if @event
            render :show
        else
            render json: [ "Event does not exist" ], status: 404
        end
    end

    def create
        @event = Event.new(event_params)

        if @event.save
            render :show
        else
            render json: @event.errors.full_messages, status: 422
        end
    end


    def destroy
        @event = Event.find(params[:id])

        if @event.destroy
            render :show
        else
            render json: @event.errors.full_messages, status: 422
        end
    end

    # def new
    #     render :new
    # end

    def update
        @event = Event.find_by(id: params[:id])
        if @event.update(event_params)
            render :show
        else
            render json: @event.errors.full_messages, status: :unprocessable_entity
        end
    end

    # def hosted_events
    #     @events = User.find_by(id: params[:user_id]).hosted_events

    #     if @events
    #         render :index
    #     else
    #         render json: @event.errors.full_messages, status: 422
    #     end
    # end

    # def genre
    #     @events = Event.find_by(:genre, params[:genre])

    #     render :index
    # end

    private

    def event_params
        params.require(:event).permit(
        :event_title,
        :event_body,
        :location,
        :category_id,
        :event_start_date,
        :event_start_time,
        :host_id,
        :photo
        ).tap do |permitted|
          # The forms send "undefined" or the current photo URL when no new file was
          # picked; only an actual upload should replace the photo.
          permitted.delete(:photo) unless permitted[:photo].is_a?(ActionDispatch::Http::UploadedFile)
        end
    end
end
