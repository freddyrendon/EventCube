class Api::SessionsController < ApplicationController
    def create
      credentials = require_object(:user)
      @user = User.find_by_credentials(credentials[:email], credentials[:password])
      if @user
        login(@user)
        render "api/users/show"
      else
        render json: [ "Invalid email/password combination" ], status: 401
      end
    end

    def destroy
      @user = current_user
      if @user
        logout
        render "api/users/show"
      else
        render json: [ "Not Found" ], status: 404
      end
    end
end
