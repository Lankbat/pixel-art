class PaletteManager {
  constructor() {
    this.currentPalette = null;
    this.palettes = [];
    this.init();
  }

  init() {
    const paletteButton = document.getElementById('paletteButton');
    const paletteDropdown = document.getElementById('paletteDropdown');
    const addPaletteButton = document.getElementById('addPaletteButton');

    if (!paletteButton || !paletteDropdown) {
      return; // User not logged in
    }

    // Toggle dropdown
    paletteButton.addEventListener('click', (e) => {
      e.stopPropagation();
      const isVisible = paletteDropdown.style.display !== 'none';
      paletteDropdown.style.display = isVisible ? 'none' : 'block';

      if (!isVisible) {
        this.loadPalettes();
      }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!paletteDropdown.contains(e.target) && e.target !== paletteButton) {
        paletteDropdown.style.display = 'none';
      }
    });

    // Add new palette
    addPaletteButton.addEventListener('click', () => {
      this.showAddPaletteDialog();
    });
  }

  async loadPalettes() {
    const paletteList = document.getElementById('paletteList');

    try {
      const response = await fetch('/palettes', {
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to load palettes');
      }

      this.palettes = await response.json();
      this.renderPaletteList(paletteList);
    } catch (error) {
      console.error('Error loading palettes:', error);
      paletteList.innerHTML = '<p class="palette-error">Failed to load palettes</p>';
    }
  }

  renderPaletteList(container) {
    let html = '';

    // Add "Clear Palette" option if a palette is active
    if (this.currentPalette) {
      html += `
        <div class="palette-item palette-clear-item" role="button" tabindex="0" title="Clear palette and use original colors">
          <div class="palette-info">
            <div class="palette-name">No Palette (Original Colors)</div>
          </div>
        </div>
      `;
    }

    if (this.palettes.length === 0) {
      container.innerHTML = html + '<p class="palette-empty">No palettes yet. Add one to get started!</p>';

      // Add clear item listener if present
      const clearItem = container.querySelector('.palette-clear-item');
      if (clearItem) {
        clearItem.addEventListener('click', () => this.clearPalette());
        clearItem.addEventListener('keypress', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.clearPalette();
          }
        });
      }
      return;
    }

    html += this.palettes.map(palette => {
      const isActive = this.currentPalette && this.currentPalette.id === palette.id;
      return `
        <div class="palette-item ${isActive ? 'palette-item-active' : ''}" data-palette-id="${palette.id}">
          <button class="palette-select-btn" data-palette-id="${palette.id}" title="${isActive ? 'Active palette' : 'Use this palette'}">
            ${isActive ? '✓' : '○'}
          </button>
          <button class="palette-delete-btn" data-palette-id="${palette.id}" title="Delete palette">
            ×
          </button>
          <div class="palette-info">
            <div class="palette-name">
              ${this.escapeHtml(palette.name)}
            </div>
            <div class="palette-colors">
              ${palette.colors.slice(0, 5).map(color =>
                `<span class="palette-color-swatch" style="background-color: #${color}"></span>`
              ).join('')}
              ${palette.colors.length > 5 ? `<span class="palette-color-more">+${palette.colors.length - 5}</span>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;

    // Attach event listeners
    const clearItem = container.querySelector('.palette-clear-item');
    if (clearItem) {
      clearItem.addEventListener('click', () => this.clearPalette());
      clearItem.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.clearPalette();
        }
      });
    }

    container.querySelectorAll('.palette-select-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent triggering parent palette-item click
        const paletteId = parseInt(e.target.dataset.paletteId);
        this.selectPalette(paletteId);
      });
    });

    container.querySelectorAll('.palette-delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent triggering parent palette-item click
        const paletteId = parseInt(e.target.dataset.paletteId);
        this.deletePalette(paletteId);
      });
    });
  }

  showAddPaletteDialog() {
    const url = prompt('Enter the URL of a page containing color codes (e.g., from coolors.co or color-hex.com):');

    if (!url) {
      return;
    }

    const name = prompt('Enter a name for this palette (optional):') || '';

    this.addPalette(url, name);
  }

  async addPalette(url, name) {
    try {
      const response = await fetch('/palettes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-Token': this.getCsrfToken()
        },
        body: JSON.stringify({
          palette: {
            url: url,
            name: name
          }
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add palette');
      }

      const palette = await response.json();
      alert(`Palette added successfully! Found ${palette.colors.length} colors.`);
      this.loadPalettes();
    } catch (error) {
      console.error('Error adding palette:', error);
      alert(`Failed to add palette: ${error.message}`);
    }
  }

  async deletePalette(paletteId) {
    if (!confirm('Are you sure you want to delete this palette?')) {
      return;
    }

    try {
      const response = await fetch(`/palettes/${paletteId}`, {
        method: 'DELETE',
        headers: {
          'X-CSRF-Token': this.getCsrfToken()
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete palette');
      }

      this.loadPalettes();
    } catch (error) {
      console.error('Error deleting palette:', error);
      alert('Failed to delete palette');
    }
  }

  selectPalette(paletteId) {
    const palette = this.palettes.find(p => p.id === paletteId);

    if (!palette) {
      return;
    }

    this.currentPalette = palette;

    // Dispatch custom event that pixel_art.js can listen to
    window.dispatchEvent(new CustomEvent('paletteSelected', {
      detail: {
        colors: palette.colors.map(c => `#${c}`),
        name: palette.name
      }
    }));

    // Update UI to show active palette
    this.updatePaletteButton(palette);

    // Close dropdown
    document.getElementById('paletteDropdown').style.display = 'none';
  }

  updatePaletteButton(palette) {
    const paletteButton = document.getElementById('paletteButton');
    if (!paletteButton) return;

    if (palette) {
      // Show active palette name
      paletteButton.innerHTML = `
        <svg class="btn-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
        ${this.escapeHtml(palette.name)} ✓
      `;
      paletteButton.classList.add('palette-active');
      paletteButton.setAttribute('title', `Active: ${palette.name} (${palette.colors.length} colors)`);
    } else {
      // Reset to default
      paletteButton.innerHTML = `
        <svg class="btn-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
        Palettes
      `;
      paletteButton.classList.remove('palette-active');
      paletteButton.removeAttribute('title');
    }
  }

  clearPalette() {
    this.currentPalette = null;

    // Dispatch event to clear palette
    window.dispatchEvent(new CustomEvent('paletteSelected', {
      detail: {
        colors: null,
        name: null
      }
    }));

    // Update UI
    this.updatePaletteButton(null);
  }

  getCsrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content || '';
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.paletteManager = new PaletteManager();
});
