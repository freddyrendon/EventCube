class Api::CategoriesController < ApplicationController
  def index
    @categories = Categorie.all
    render :index
  end
end
