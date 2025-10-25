/**
 * @typedef {Object} ImageUploadState
 * @property {HTMLInputElement} imageInput
 * @property {HTMLDivElement} uploadArea
 * @property {HTMLDivElement} previewSection
 * @property {HTMLCanvasElement} originalCanvas
 * @property {HTMLCanvasElement} pixelatedCanvas
 * @property {HTMLInputElement} pixelSlider
 * @property {HTMLSpanElement} pixelSizeValue
 * @property {HTMLButtonElement} resetButton
 */

class PixelArtUploader {
  /**
   * @param {ImageUploadState} elements
   */
  constructor(elements) {
    this.elements = elements;
    this.currentImage = null;
    this.currentPalette = null; // Store selected palette colors
    this.init();
  }

  init() {
    // Click to upload
    this.elements.uploadArea.addEventListener('click', () => {
      this.elements.imageInput.click();
    });

    // File input change
    this.elements.imageInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        this.handleFile(file);
      }
    });

    // Drag and drop
    this.elements.uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.elements.uploadArea.classList.add('dragover');
    });

    this.elements.uploadArea.addEventListener('dragleave', () => {
      this.elements.uploadArea.classList.remove('dragover');
    });

    this.elements.uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      this.elements.uploadArea.classList.remove('dragover');

      const file = e.dataTransfer?.files?.[0];
      if (file && file.type.startsWith('image/')) {
        this.handleFile(file);
      }
    });

    // Slider control
    this.elements.pixelSlider.addEventListener('input', (e) => {
      const pixelSize = parseInt(e.target.value, 10);
      this.elements.pixelSizeValue.textContent = pixelSize;
      this.pixelate(pixelSize);
    });

    // Download button
    if (this.elements.downloadButton) {
      this.elements.downloadButton.addEventListener('click', () => {
        this.downloadImage();
      });
    }

    // Save to account button
    if (this.elements.saveToAccountButton) {
      this.elements.saveToAccountButton.addEventListener('click', () => {
        this.saveToAccount();
      });
    }

    // Reset button
    this.elements.resetButton.addEventListener('click', () => {
      this.reset();
    });

    // Listen for palette selection
    window.addEventListener('paletteSelected', (event) => {
      this.setPalette(event.detail.colors);
    });
  }

  /**
   * @param {File} file
   */
  handleFile(file) {
    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      alert('File is too large. Maximum size is 10MB.');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    this.loadImage(file);
  }

  /**
   * @param {File} file
   */
  loadImage(file) {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        this.currentImage = img;
        this.displayImage(img);
      };

      img.onerror = () => {
        alert('Failed to load image. Please try another file.');
      };

      img.src = e.target?.result;
    };

    reader.onerror = () => {
      alert('Failed to read file. Please try again.');
    };

    reader.readAsDataURL(file);
  }

  /**
   * @param {HTMLImageElement} img
   */
  displayImage(img) {
    const canvas = this.elements.originalCanvas;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      alert('Canvas not supported in your browser.');
      return;
    }

    // Calculate canvas dimensions while maintaining aspect ratio
    const maxWidth = 1200;
    const maxHeight = 900;
    let width = img.width;
    let height = img.height;

    if (width > maxWidth) {
      height = (height * maxWidth) / width;
      width = maxWidth;
    }

    if (height > maxHeight) {
      width = (width * maxHeight) / height;
      height = maxHeight;
    }

    // Set canvas dimensions
    canvas.width = width;
    canvas.height = height;

    // Draw image on canvas
    ctx.drawImage(img, 0, 0, width, height);

    // Set pixelated canvas dimensions to match
    this.elements.pixelatedCanvas.width = width;
    this.elements.pixelatedCanvas.height = height;

    // Initial pixelation with default value
    const defaultPixelSize = parseInt(this.elements.pixelSlider.value, 10);
    this.pixelate(defaultPixelSize);

    // Show preview section and hide upload section
    this.elements.uploadArea.parentElement.style.display = 'none';
    this.elements.previewSection.style.display = 'block';
  }

  /**
   * Pixelates the image based on the given pixel size
   * Enhanced to preserve line art and borders in drawn images
   * @param {number} pixelSize - The size of each pixel block
   */
  pixelate(pixelSize) {
    if (!this.currentImage) return;

    const sourceCanvas = this.elements.originalCanvas;
    const sourceCtx = sourceCanvas.getContext('2d');
    const targetCanvas = this.elements.pixelatedCanvas;
    const targetCtx = targetCanvas.getContext('2d');

    if (!sourceCtx || !targetCtx) return;

    const width = sourceCanvas.width;
    const height = sourceCanvas.height;

    // Disable image smoothing for crisp pixels
    targetCtx.imageSmoothingEnabled = false;

    // Clear the target canvas
    targetCtx.clearRect(0, 0, width, height);

    // Calculate the number of blocks
    const blocksX = Math.ceil(width / pixelSize);
    const blocksY = Math.ceil(height / pixelSize);

    // Get the original image data
    const imageData = sourceCtx.getImageData(0, 0, width, height);
    const pixels = imageData.data;

    // Process each block
    for (let blockY = 0; blockY < blocksY; blockY++) {
      for (let blockX = 0; blockX < blocksX; blockX++) {
        // Calculate the block boundaries
        const startX = blockX * pixelSize;
        const startY = blockY * pixelSize;
        const endX = Math.min(startX + pixelSize, width);
        const endY = Math.min(startY + pixelSize, height);

        // Analyze the block to detect edges and line art
        const blockColors = [];
        let minBrightness = 255;
        let maxBrightness = 0;
        let totalBrightness = 0;

        for (let y = startY; y < endY; y++) {
          for (let x = startX; x < endX; x++) {
            const index = (y * width + x) * 4;
            const r = pixels[index];
            const g = pixels[index + 1];
            const b = pixels[index + 2];
            const a = pixels[index + 3];

            // Calculate brightness (perceived luminance)
            const brightness = (0.299 * r + 0.587 * g + 0.114 * b);

            blockColors.push({ r, g, b, a, brightness });
            minBrightness = Math.min(minBrightness, brightness);
            maxBrightness = Math.max(maxBrightness, brightness);
            totalBrightness += brightness;
          }
        }

        const pixelCount = blockColors.length;
        const avgBrightness = totalBrightness / pixelCount;
        const brightnessRange = maxBrightness - minBrightness;

        // Detect if this block contains an edge/border (high contrast)
        // Threshold: if brightness varies by more than 50, it's likely an edge
        const hasEdge = brightnessRange > 50;

        // Calculate weighted average color
        let r = 0, g = 0, b = 0, a = 0;
        let totalWeight = 0;

        for (const color of blockColors) {
          let weight = 1;

          if (hasEdge) {
            // In edge blocks, strongly favor darker pixels (line art)
            // Darker pixels get exponentially more weight
            const darknessFactor = 1 - (color.brightness / 255);
            weight = 1 + (darknessFactor * darknessFactor * 4);

            // If pixel is significantly darker than average, boost even more
            if (color.brightness < avgBrightness - 20) {
              weight *= 2;
            }
          } else {
            // In uniform blocks, slightly favor darker pixels for subtle edge preservation
            const darknessFactor = 1 - (color.brightness / 255);
            weight = 1 + (darknessFactor * 0.5);
          }

          r += color.r * weight;
          g += color.g * weight;
          b += color.b * weight;
          a += color.a * weight;
          totalWeight += weight;
        }

        // Calculate weighted average
        r = Math.round(r / totalWeight);
        g = Math.round(g / totalWeight);
        b = Math.round(b / totalWeight);
        a = Math.round(a / totalWeight);

        // Optional: Enhance contrast for edge blocks
        if (hasEdge) {
          // Darken the result slightly to make lines more prominent
          const contrastFactor = 0.9;
          r = Math.round(r * contrastFactor);
          g = Math.round(g * contrastFactor);
          b = Math.round(b * contrastFactor);
        }

        // Apply palette color if a palette is selected
        if (this.currentPalette) {
          const nearestColor = this.findNearestPaletteColor(r, g, b);
          r = nearestColor.r;
          g = nearestColor.g;
          b = nearestColor.b;
        }

        // Draw the pixelated block
        targetCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a / 255})`;
        targetCtx.fillRect(startX, startY, endX - startX, endY - startY);
      }
    }
  }

  /**
   * Set the current palette and re-pixelate the image
   * @param {string[]} colors - Array of hex color codes (e.g., ['#FF5733', '#C70039'])
   */
  setPalette(colors) {
    if (!colors || colors.length === 0) {
      this.currentPalette = null;
    } else {
      // Convert hex colors to RGB for faster lookup
      this.currentPalette = colors.map(hex => this.hexToRgb(hex));
    }

    // Re-pixelate with the new palette
    if (this.currentImage) {
      const pixelSize = parseInt(this.elements.pixelSlider.value, 10);
      this.pixelate(pixelSize);
    }
  }

  /**
   * Convert hex color to RGB
   * @param {string} hex - Hex color code (e.g., '#FF5733' or 'FF5733')
   * @returns {{r: number, g: number, b: number}}
   */
  hexToRgb(hex) {
    // Remove # if present
    hex = hex.replace('#', '');

    // Handle 3-digit hex codes
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    return { r, g, b };
  }

  /**
   * Find the nearest color in the palette using Euclidean distance
   * @param {number} r - Red component (0-255)
   * @param {number} g - Green component (0-255)
   * @param {number} b - Blue component (0-255)
   * @returns {{r: number, g: number, b: number}}
   */
  findNearestPaletteColor(r, g, b) {
    let nearestColor = this.currentPalette[0];
    let minDistance = Infinity;

    for (const color of this.currentPalette) {
      // Calculate Euclidean distance in RGB space
      const distance = Math.sqrt(
        Math.pow(r - color.r, 2) +
        Math.pow(g - color.g, 2) +
        Math.pow(b - color.b, 2)
      );

      if (distance < minDistance) {
        minDistance = distance;
        nearestColor = color;
      }
    }

    return nearestColor;
  }

  /**
   * Download the pixelated image to the user's computer
   */
  downloadImage() {
    if (!this.currentImage) {
      alert('No image to download');
      return;
    }

    const canvas = this.elements.pixelatedCanvas;
    const pixelSize = this.elements.pixelSizeValue.textContent;

    // Convert canvas to blob
    canvas.toBlob((blob) => {
      if (!blob) {
        alert('Failed to create image');
        return;
      }

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      link.download = `pixelart-${pixelSize}px-${timestamp}.png`;
      link.href = url;

      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up
      URL.revokeObjectURL(url);
    }, 'image/png');
  }

  /**
   * Save the pixelated image to the user's account
   */
  async saveToAccount() {
    if (!this.currentImage) {
      alert('No image to save');
      return;
    }

    const canvas = this.elements.pixelatedCanvas;
    const pixelSize = this.elements.pixelSizeValue.textContent;

    // Show loading state
    const saveButton = this.elements.saveToAccountButton;
    const originalText = saveButton.innerHTML;
    saveButton.disabled = true;
    saveButton.innerHTML = '<span>Saving...</span>';

    try {
      // Convert canvas to blob
      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, 'image/png');
      });

      if (!blob) {
        throw new Error('Failed to create image');
      }

      // Create form data
      const formData = new FormData();
      formData.append('pixel_art[image]', blob, `pixelart-${pixelSize}px.png`);
      formData.append('pixel_art[pixel_size]', pixelSize);

      // Get CSRF token
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

      // Send to server
      const response = await fetch('/pixel_arts', {
        method: 'POST',
        headers: {
          'X-CSRF-Token': csrfToken
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Failed to save image');
      }

      const data = await response.json();
      alert('Image saved to your account!');

    } catch (error) {
      console.error('Error saving image:', error);
      alert('Failed to save image. Please try again.');
    } finally {
      // Restore button state
      saveButton.disabled = false;
      saveButton.innerHTML = originalText;
    }
  }

  reset() {
    this.currentImage = null;
    this.elements.imageInput.value = '';
    this.elements.uploadArea.parentElement.style.display = 'block';
    this.elements.previewSection.style.display = 'none';

    // Clear both canvases
    const originalCtx = this.elements.originalCanvas.getContext('2d');
    const pixelatedCtx = this.elements.pixelatedCanvas.getContext('2d');

    if (originalCtx) {
      originalCtx.clearRect(0, 0, this.elements.originalCanvas.width, this.elements.originalCanvas.height);
    }

    if (pixelatedCtx) {
      pixelatedCtx.clearRect(0, 0, this.elements.pixelatedCanvas.width, this.elements.pixelatedCanvas.height);
    }

    // Reset slider to default
    this.elements.pixelSlider.value = '10';
    this.elements.pixelSizeValue.textContent = '10';
  }
}

// Initialize when DOM is ready
document.addEventListener('turbo:load', () => {
  const imageInput = document.getElementById('imageInput');
  const uploadArea = document.getElementById('uploadArea');
  const previewSection = document.getElementById('previewSection');
  const originalCanvas = document.getElementById('originalCanvas');
  const pixelatedCanvas = document.getElementById('pixelatedCanvas');
  const pixelSlider = document.getElementById('pixelSlider');
  const pixelSizeValue = document.getElementById('pixelSizeValue');
  const downloadButton = document.getElementById('downloadButton');
  const saveToAccountButton = document.getElementById('saveToAccountButton');
  const resetButton = document.getElementById('resetButton');

  if (imageInput && uploadArea && previewSection && originalCanvas &&
      pixelatedCanvas && pixelSlider && pixelSizeValue && resetButton) {
    new PixelArtUploader({
      imageInput,
      uploadArea,
      previewSection,
      originalCanvas,
      pixelatedCanvas,
      pixelSlider,
      pixelSizeValue,
      downloadButton,
      saveToAccountButton,
      resetButton
    });
  }
});
