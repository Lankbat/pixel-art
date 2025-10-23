// Gallery modal functionality
document.addEventListener('turbo:load', () => {
  const galleryItems = document.querySelectorAll('.gallery-item');
  const modal = document.getElementById('imageModal');
  const modalImage = document.getElementById('modalImage');
  const modalPixelSize = document.getElementById('modalPixelSize');
  const modalDate = document.getElementById('modalDate');
  const modalClose = document.getElementById('modalClose');
  const modalBackdrop = document.getElementById('modalBackdrop');

  if (!modal || galleryItems.length === 0) return;

  // Open modal when clicking on gallery item
  galleryItems.forEach(item => {
    const imageWrapper = item.querySelector('.gallery-image-wrapper');
    const image = item.querySelector('.gallery-image');
    const pixelSizeBadge = item.querySelector('.pixel-size-badge');
    const createdDate = item.querySelector('.created-date');

    // Only attach click to the image wrapper, not the delete button
    imageWrapper.addEventListener('click', (e) => {
      // Prevent modal from opening if clicking on delete button
      if (e.target.closest('.btn-delete') || e.target.closest('.delete-form')) {
        return;
      }

      // Set modal content
      modalImage.src = image.src;
      modalImage.alt = image.alt;

      if (pixelSizeBadge) {
        modalPixelSize.textContent = pixelSizeBadge.textContent;
      }

      if (createdDate) {
        modalDate.textContent = createdDate.textContent;
      }

      // Show modal
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  // Close modal when clicking close button
  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  // Close modal when clicking backdrop
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', closeModal);
  }

  // Close modal with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
});
