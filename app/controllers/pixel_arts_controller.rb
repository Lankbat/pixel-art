class PixelArtsController < ApplicationController
  before_action :require_login

  def create
    @pixel_art = current_user.pixel_arts.build(pixel_art_params)

    if @pixel_art.save
      render json: { success: true, id: @pixel_art.id }, status: :created
    else
      render json: { success: false, errors: @pixel_art.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def index
    @pixel_arts = current_user.pixel_arts.order(created_at: :desc)
  end

  def destroy
    @pixel_art = current_user.pixel_arts.find(params[:id])
    @pixel_art.destroy
    redirect_to pixel_arts_path, notice: "Pixel art deleted successfully"
  end

  private

  def pixel_art_params
    params.require(:pixel_art).permit(:image, :pixel_size)
  end
end
