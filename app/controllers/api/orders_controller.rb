class Api::OrdersController < ApplicationController
  before_action :require_logged_in

  def index
    orders = current_user.orders.includes(order_items: :ticket_type, event: [ :category, :user ])
                         .merge(Event.with_attached_photo).joins(:event).order("events.starts_at")
    now = Time.current
    @upcoming, @past = orders.partition { |order| order.event.ends_at >= now }
    @past.reverse!
    render :index
  end

  def create
    order = params[:order]
    return render json: [ "Choose at least one ticket." ], status: :unprocessable_entity unless order.is_a?(ActionController::Parameters)

    @event = Event.find_by(id: order[:event_id])
    return render json: [ "Event does not exist" ], status: :not_found unless @event

    result = PlaceOrder.new(user: current_user, event: @event, items: order_items(order[:items])).call
    if result.success?
      @order = result.order
      render :show, status: :created
    else
      render json: result.errors, status: :unprocessable_entity
    end
  end

  def cancel
    @order = current_user.orders.find_by(id: params[:id])
    return render json: [ "Order does not exist" ], status: :not_found unless @order
    return render json: [ "This order is already cancelled." ], status: :unprocessable_entity if @order.cancelled?
    if Time.current >= @order.event.starts_at
      return render json: [ "This event has already started, so the order can't be cancelled." ], status: :unprocessable_entity
    end

    @order.update!(status: Order::CANCELLED, cancelled_at: Time.current)
    render :show
  end

  private

  # Permitted { ticket_type_id, quantity } hashes; anything malformed is passed through
  # for PlaceOrder to reject with a message.
  def order_items(items)
    return nil unless items.is_a?(Array)

    items.map { |item| item.respond_to?(:permit) ? item.permit(:ticket_type_id, :quantity).to_h : item }
  end
end
