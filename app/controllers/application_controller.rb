class ApplicationController < ActionController::Base
  protect_from_forgery with: :exception
  helper_method :current_user, :logged_in?

  # A missing body section, or one sent as text instead of an object, is the client's mistake.
  rescue_from ActionController::ParameterMissing, ActionController::BadRequest do
    render json: [ "The request was malformed." ], status: :bad_request
  end

  rescue_from ActionController::InvalidAuthenticityToken do
    render json: [ "Your session expired. Refresh the page and try again." ], status: :unprocessable_entity
  end

  private

  def current_user
    return nil unless session[:session_token]
    @current_user ||= User.find_by(session_token: session[:session_token])
  end

  def logged_in?
    !!current_user
  end

  def login(user)
    user.reset_session_token!
    session[:session_token] = user.session_token
    @current_user = user
  end

  def logout
    current_user.reset_session_token!
    session[:session_token] = nil
    @current_user = nil
  end

  def require_logged_in
    render json: [ "You need to log in first." ], status: :unauthorized unless current_user
  end

  # params.require(key), insisting on an object: `{ "event": "x" }` would otherwise reach
  # permit (or []) on a String and crash with a 500.
  def require_object(key)
    value = params.require(key)
    raise ActionController::BadRequest, "#{key} must be an object" unless value.is_a?(ActionController::Parameters)

    value
  end
end
