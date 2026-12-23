# Host-only views of my events: sales numbers and attendees.
class Api::Organizer::EventsController < ApplicationController
  before_action :require_logged_in

  def index
    events = current_user.events.with_attached_photo.order(:starts_at).to_a
    @stats = EventStats.new(events.map(&:id))
    now = Time.current
    @upcoming, @past = events.partition { |event| event.ends_at >= now }
    @past.reverse!
    @totals = {
      events: events.size,
      tickets_sold: events.sum { |e| @stats.for(e.id).tickets_sold },
      revenue_cents: events.sum { |e| @stats.for(e.id).revenue_cents }
    }
    render :index
  end

  def show
    @event = current_user.events.includes(:ticket_types).find_by(id: params[:id])
    return render json: [ "Event does not exist" ], status: :not_found unless @event

    @stats = EventStats.new([ @event.id ])
    @attendees = @event.orders.active.includes(:user, :order_items).order(created_at: :desc)
    render :show
  end
end
