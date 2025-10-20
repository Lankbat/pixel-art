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

    // Reset button
    this.elements.resetButton.addEventListener('click', () => {
      this.reset();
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
    const maxWidth = 800;
    const maxHeight = 600;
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

        // Calculate the average color for this block
        let r = 0, g = 0, b = 0, a = 0;
        let pixelCount = 0;

        for (let y = startY; y < endY; y++) {
          for (let x = startX; x < endX; x++) {
            const index = (y * width + x) * 4;
            r += pixels[index];
            g += pixels[index + 1];
            b += pixels[index + 2];
            a += pixels[index + 3];
            pixelCount++;
          }
        }

        // Calculate average
        r = Math.round(r / pixelCount);
        g = Math.round(g / pixelCount);
        b = Math.round(b / pixelCount);
        a = Math.round(a / pixelCount);

        // Draw the pixelated block
        targetCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a / 255})`;
        targetCtx.fillRect(startX, startY, endX - startX, endY - startY);
      }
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
      resetButton
    });
  }
});
