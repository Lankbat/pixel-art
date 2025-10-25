require "net/http"
require "uri"
require "nokogiri"

class PaletteExtractorService
  HEX_COLOR_REGEX = /#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})\b/
  MAX_REDIRECTS = 5

  def self.extract_colors(url)
    new(url).extract_colors
  end

  def initialize(url)
    @url = url
  end

  def extract_colors
    html_content = fetch_content(@url)

    # First, try to find and download a .hex file, currently works on Lospec
    colors = try_extract_from_hex_file(html_content)

    # This is a pretty buggy feature as some sites display other palettes on the page
    # It's only kept in bc we trigger fallback if no colors found in .hex file
    colors = extract_hex_codes_from_html(html_content) if colors.empty?

    normalized = normalize_colors(colors)

    if normalized.empty?
      raise "No hex color codes found on this page. Please try a different URL."
    end

    normalized
  end

  private

  def try_extract_from_hex_file(html_content)
    doc = Nokogiri::HTML(html_content)

    # Look for a link to a .hex file
    hex_link = doc.at_css('a[href$=".hex"]') || doc.at_css('#download-hex')

    return [] unless hex_link

    hex_file_path = hex_link['href']
    return [] unless hex_file_path

    # Construct full URL for the .hex file
    uri = URI.parse(@url)
    hex_url = if hex_file_path.start_with?('http')
                hex_file_path
              elsif hex_file_path.start_with?('/')
                "#{uri.scheme}://#{uri.host}#{hex_file_path}"
              else
                "#{uri.scheme}://#{uri.host}/#{hex_file_path}"
              end

    # Download and parse the .hex file
    hex_content = fetch_content(hex_url)
    parse_hex_file(hex_content)
  rescue StandardError => e
    # If anything goes wrong with .hex file extraction, return empty array to trigger fallback
    Rails.logger.debug("Failed to extract from .hex file: #{e.message}")
    []
  end

  def parse_hex_file(content)
    # .hex files contain one hex color per line
    colors = []
    content.each_line do |line|
      line = line.strip
      # Match hex codes with or without #
      if line.match?(/^#?[A-Fa-f0-9]{6}$|^#?[A-Fa-f0-9]{3}$/)
        # Add # if not present
        color = line.start_with?('#') ? line[1..-1] : line
        colors << color
      end
    end
    colors.uniq
  end

  def fetch_content(url = @url, redirect_count = 0)
    raise "Too many redirects" if redirect_count > MAX_REDIRECTS

    uri = URI.parse(url)

    # Use HTTPS if no scheme provided
    uri.scheme ||= "https"

    # Create HTTP client with timeout
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = (uri.scheme == "https")
    http.open_timeout = 10
    http.read_timeout = 10

    # Set user agent to avoid being blocked
    request = Net::HTTP::Get.new(uri.request_uri)
    request["User-Agent"] = "Mozilla/5.0 (compatible; PixelArtGenerator/1.0)"

    response = http.request(request)

    case response
    when Net::HTTPSuccess
      response.body
    when Net::HTTPRedirection
      # Follow redirects
      location = response["location"]
      fetch_content(location, redirect_count + 1)
    else
      raise "Failed to fetch URL: #{response.code} #{response.message}"
    end
  rescue StandardError => e
    raise "Error fetching URL: #{e.message}"
  end

  # See line 24 notes about fallback being buggy
  def extract_hex_codes_from_html(html_content)
    doc = Nokogiri::HTML(html_content)

    # Try to find the first .palette container (Lospec and similar sites)
    palette_container = doc.at_css(".palette")

    if palette_container
      # Extract colors only from this specific container
      container_html = palette_container.to_html
      found_colors = container_html.scan(HEX_COLOR_REGEX).map(&:first)
      return found_colors.uniq unless found_colors.empty?
    end

    # Fallback: try other selectors
    palette_colors = extract_from_other_containers(doc)
    return palette_colors unless palette_colors.empty?

  end

  def extract_from_other_containers(doc)
    # Try other common palette selectors (skip .palette since we already tried that)
    other_selectors = [
      ".colors",
      ".palette-colors",
      "#palette",
      "[class*='palette-list']",
      "[class*='color-list']"
    ]

    other_selectors.each do |selector|
      container = doc.at_css(selector)
      next unless container

      container_html = container.to_html
      found_colors = container_html.scan(HEX_COLOR_REGEX).map(&:first)
      return found_colors.uniq unless found_colors.empty?
    end

    []
  end

  def normalize_colors(colors)
    # Convert 3-digit hex to 6-digit and ensure uppercase
    colors.map do |color|
      if color.length == 3
        # Convert #RGB to #RRGGBB
        color.chars.map { |c| c * 2 }.join.upcase
      else
        color.upcase
      end
    end.uniq
  end
end
