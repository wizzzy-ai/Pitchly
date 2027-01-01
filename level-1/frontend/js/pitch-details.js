import { getPitchById } from './api.js';
import {
  bindImageFallbacks,
  escapeHTML,
  formatPrice,
  initNavigation,
  safeImageUrl,
  showModal,
  showApiError,
  updateCopyrightYear,
} from './components.js';

const container = document.getElementById('pitch-details-content');

function showNotFound() {
  container.innerHTML = `
    <div class="empty-state">
      <h3 class="empty-state-title">Pitch not found</h3>
      <p class="empty-state-description">This pitch may have been removed or the link may be incorrect.</p>
      <a href="pitches.html" class="btn btn-primary">Browse Pitches</a>
    </div>
  `;
}

function renderLoading() {
  container.innerHTML = '<div class="detail-loading" role="status"><span class="spinner"></span><p>Loading pitch details...</p></div>';
}

function renderPitch(pitch) {
  const images = Array.isArray(pitch.images) && pitch.images.length ? pitch.images : ['assets/images/pitch-placeholder.svg'];
  container.innerHTML = `
    <div class="pitch-gallery">
      <div class="pitch-main-image">
        <img src="${escapeHTML(safeImageUrl(images[0]))}" data-fallback="assets/images/pitch-placeholder.svg" alt="${escapeHTML(pitch.name)}" id="main-image">
      </div>
      ${images.length > 1 ? `<div class="pitch-thumbs">
        ${images.slice(0, 3).map((image, index) => `
          <button type="button" class="pitch-thumb ${index === 0 ? 'active' : ''}" data-src="${escapeHTML(safeImageUrl(image))}" aria-label="Show pitch image ${index + 1}">
            <img src="${escapeHTML(safeImageUrl(image))}" data-fallback="assets/images/pitch-placeholder.svg" alt="">
          </button>
        `).join('')}
      </div>` : ''}
    </div>
    <div class="pitch-details-content">
      <div class="pitch-info">
        <h1>${escapeHTML(pitch.name)}</h1>
        <p class="pitch-location"><img src="assets/icons/map-pin.svg" alt="" class="icon">${escapeHTML(pitch.location)}, ${escapeHTML(pitch.city)}, ${escapeHTML(pitch.state)}</p>
        <p class="pitch-price-large">${formatPrice(pitch.pricePerHour)}/hr</p>
        <p class="pitch-description">${escapeHTML(pitch.description || 'Pitch details have not been provided yet.')}</p>
        <div class="pitch-facilities">
          ${(pitch.facilities || []).map((facility) => `<span class="facility-tag">${escapeHTML(facility)}</span>`).join('')}
        </div>
        <div class="pitch-specs">
          <div class="spec-item"><p class="spec-label">Pitch Type</p><p class="spec-value">${escapeHTML(pitch.pitchType)}</p></div>
          <div class="spec-item"><p class="spec-label">Surface</p><p class="spec-value">${escapeHTML(pitch.surfaceType)}</p></div>
          <div class="spec-item"><p class="spec-label">Capacity</p><p class="spec-value">${Number(pitch.capacity)} players</p></div>
          <div class="spec-item"><p class="spec-label">Availability</p><p class="spec-value">${pitch.isAvailable ? 'Available' : 'Unavailable'}</p></div>
        </div>
      </div>
      <div class="booking-card">
        <h3>Book this pitch</h3>
        <div class="form-group">
          <label class="form-label" for="booking-date">Select Date</label>
          <input type="date" class="form-input" id="booking-date" min="${new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })}" ${pitch.isAvailable ? '' : 'disabled'}>
        </div>
        <div class="form-group">
          <span class="form-label">Select Time Slot</span>
          <div class="time-slots">
            ${['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'].map((time) =>
    `<button type="button" class="time-slot" data-time="${time}" ${pitch.isAvailable ? '' : 'disabled'}>${time}</button>`).join('')}
          </div>
        </div>
        <div class="booking-summary">
          <div class="summary-row"><span>Hourly rate</span><span>${formatPrice(pitch.pricePerHour)}</span></div>
          <div class="summary-row"><span>Duration</span><span>1 hour</span></div>
          <div class="summary-total"><span>Total</span><span>${formatPrice(pitch.pricePerHour)}</span></div>
        </div>
        <button class="btn btn-primary" type="button" style="width: 100%; margin-top: 1.5rem;" data-book ${pitch.isAvailable ? '' : 'disabled'}>
          ${pitch.isAvailable ? 'Book Pitch' : 'Currently unavailable'}
        </button>
        <p class="demo-note">Booking is a demonstration only. No reservation will be created.</p>
      </div>
    </div>
  `;

  bindImageFallbacks(container);
  container.querySelectorAll('.pitch-thumb').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      container.querySelectorAll('.pitch-thumb').forEach((item) => item.classList.remove('active'));
      thumb.classList.add('active');
      container.querySelector('#main-image').src = thumb.dataset.src;
    });
  });
  container.querySelectorAll('.time-slot:not(:disabled)').forEach((slot) => {
    slot.addEventListener('click', () => {
      container.querySelectorAll('.time-slot').forEach((item) => item.classList.remove('selected'));
      slot.classList.add('selected');
    });
  });
  container.querySelector('[data-book]').addEventListener('click', () => {
    showModal('Coming Soon', 'Booking functionality will be available in a future update. No reservation has been made.');
  });
}

async function loadPitch() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) {
    showNotFound();
    return;
  }
  renderLoading();
  try {
    renderPitch(await getPitchById(id));
  } catch (error) {
    if (error.kind === 'not-found') {
      showNotFound();
      return;
    }
    showApiError(container, error.message, loadPitch);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadPitch();
  initNavigation();
  updateCopyrightYear();
});
