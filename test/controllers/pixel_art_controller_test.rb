require "test_helper"

class PixelArtControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get pixel_art_index_url
    assert_response :success
  end
end
