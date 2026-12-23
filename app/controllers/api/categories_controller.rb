class Api::CategoriesController < ApplicationController
  def index
    @categories = Category.order(:title)
    render :index
  end
end
