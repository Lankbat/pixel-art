class PalettesController < ApplicationController
  before_action :require_login

  def index
    @palettes = current_user.palettes.order(created_at: :desc)
    render json: @palettes
  end

  def create
    url = palette_params[:url]

    begin
      # Extract colors from the URL
      colors = PaletteExtractorService.extract_colors(url)

      if colors.empty?
        render json: { error: "No color codes found at the provided URL" }, status: :unprocessable_entity
        return
      end

      # Create palette with extracted colors
      @palette = current_user.palettes.build(
        name: palette_params[:name].presence || extract_site_name(url),
        url: url,
        colors: colors
      )

      if @palette.save
        render json: @palette, status: :created
      else
        render json: { error: @palette.errors.full_messages.join(", ") }, status: :unprocessable_entity
      end
    rescue StandardError => e
      render json: { error: "Failed to extract colors: #{e.message}" }, status: :unprocessable_entity
    end
  end

  def destroy
    @palette = current_user.palettes.find(params[:id])
    @palette.destroy
    head :no_content
  end

  private

  def palette_params
    params.require(:palette).permit(:name, :url)
  end

  def extract_site_name(url)
    uri = URI.parse(url)
    uri.host&.gsub("www.", "")&.capitalize || "Custom Palette"
  rescue URI::InvalidURIError
    "Custom Palette"
  end
end
