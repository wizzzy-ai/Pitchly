import { getPitches } from './api.js';
import {
  bindImageFallbacks,
  escapeHTML,
  formatPrice,
  initNavigation,
  safeImageUrl,
  showApiError,
  updateCopyrightYear,
} from './components.js';

const itemsPerPage = 6;
let currentPage = 1;
let requestController;
let searchTimer;
let requestVersion = 0;
let lastQuery = {};

function showLoading() {
  const grid = document.getElementById('pitches-grid');
  grid.innerHTML = Array.from({ length: 6 }, () =>
    '<div class="card loading-card" aria-label="Loading pitch"><div class="card-image skeleton"></div><div class="card-content"><div class="skeleton skeleton-line"></div><div class="skeleton skeleton-line short"></div></div></div>').join('');
  document.getElementById('results-count').textContent = 'Loading pitches...';
  document.getElementById('pagination').innerHTML = '';
}

function renderPagination(pagination) {
  const container = document.getElementById('pagination');
  if (!pagination || pagination.totalPages <= 1) {
    container.innerHTML = '';
    return;
  }
  const { page, totalPages } = pagination;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  container.innerHTML = `
    <button class="pagination-btn" ${page === 1 ? 'disabled' : ''} data-page="${page - 1}" aria-label="Previous page">&lt;</button>
    ${pages.map((number) => `<button class="pagination-btn ${number === page ? 'active' : ''}" ${number === page ? 'aria-current="page"' : ''} data-page="${number}">${number}</button>`).join('')}
    <button class="pagination-btn" ${page === totalPages ? 'disabled' : ''} data-page="${page + 1}" aria-label="Next page">&gt;</button>
  `;
  container.querySelectorAll('[data-page]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextPage = Number(button.dataset.page);
      if (nextPage !== currentPage) {
        currentPage = nextPage;
        loadPitches();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}

function renderPitches(pitches, pagination) {
  const grid = document.getElementById('pitches-grid');
  if (!pitches.length) {
    const onlyAvailable = lastQuery.isAvailable === 'true';
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <h3 class="empty-state-title">${onlyAvailable ? 'No available pitches' : 'No pitches found'}</h3>
        <p class="empty-state-description">Try adjusting your filters to see more results.</p>
        <button class="btn btn-primary" type="button" id="empty-clear-filters">Clear Filters</button>
      </div>
    `;
    document.getElementById('empty-clear-filters').addEventListener('click', clearFilters);
    document.getElementById('results-count').textContent = onlyAvailable ? 'No available pitches' : 'No pitches found';
    renderPagination(null);
    return;
  }

  grid.innerHTML = pitches.map((pitch) => `
    <article class="card pitch-card">
      <a class="card-image" href="pitch-details.html?id=${encodeURIComponent(pitch.id)}" aria-label="View ${escapeHTML(pitch.name)}">
        <img src="${escapeHTML(safeImageUrl(pitch.images?.[0]))}" data-fallback="assets/images/pitch-placeholder.svg" alt="${escapeHTML(pitch.name)}" loading="lazy">
      </a>
      <div class="card-content pitch-card-content">
        <div class="pitch-availability">
          <span class="badge ${pitch.isAvailable ? 'badge-available' : 'badge-unavailable'}">${pitch.isAvailable ? 'Available' : 'Unavailable'}</span>
        </div>
        <h3 class="card-title">${escapeHTML(pitch.name)}</h3>
        <p class="card-subtitle"><img src="assets/icons/map-pin.svg" alt="" class="icon icon-sm">${escapeHTML(pitch.city)}, ${escapeHTML(pitch.state)}</p>
        <p class="card-price">${formatPrice(pitch.pricePerHour)}/hr</p>
        <p class="pitch-type">${escapeHTML(pitch.pitchType)} &bull; ${escapeHTML(pitch.surfaceType)}</p>
        <p class="pitch-type">Capacity: ${Number(pitch.capacity)} players</p>
        <p class="pitch-type">Facilities: ${escapeHTML((pitch.facilities || []).join(', ') || 'Not specified')}</p>
        <a href="pitch-details.html?id=${encodeURIComponent(pitch.id)}" class="pitch-details-link">View details <img src="assets/icons/arrow-right.svg" alt="" class="icon icon-sm"></a>
      </div>
    </article>
  `).join('');
  bindImageFallbacks(grid);
  document.getElementById('results-count').textContent =
    `Showing ${pitches.length} of ${pagination.total} pitches`;
  renderPagination(pagination);
}

function readFilters() {
  const minPrice = document.getElementById('min-price').value;
  const maxPrice = document.getElementById('max-price').value;
  return {
    search: document.getElementById('search-input').value.trim(),
    city: document.getElementById('city-select').value,
    pitchType: document.getElementById('type-select').value,
    surfaceType: document.getElementById('surface-select').value,
    minPrice,
    maxPrice,
    isAvailable: document.getElementById('availability-select').value,
    sort: document.getElementById('sort-select').value,
  };
}

async function loadPitches() {
  requestController?.abort();
  requestController = new AbortController();
  const version = ++requestVersion;
  showLoading();
  const filters = lastQuery;
  const query = {
    ...filters,
    isAvailable: filters.isAvailable === '' ? undefined : filters.isAvailable,
    page: currentPage,
    limit: itemsPerPage,
  };

  try {
    const result = await getPitches(query, { signal: requestController.signal });
    if (version !== requestVersion) return;
    renderPitches(result.data, result.pagination);
  } catch (error) {
    if (version !== requestVersion || error.kind === 'cancelled') return;
    showApiError(document.getElementById('pitches-grid'), error.message, loadPitches);
    document.getElementById('results-count').textContent = 'Pitches could not be loaded';
  }
}

function applyFilters() {
  lastQuery = readFilters();
  currentPage = 1;
  loadPitches();
}

function clearFilters() {
  document.getElementById('search-input').value = '';
  document.getElementById('city-select').value = '';
  document.getElementById('type-select').value = '';
  document.getElementById('surface-select').value = '';
  document.getElementById('min-price').value = '';
  document.getElementById('max-price').value = '';
  document.getElementById('availability-select').value = '';
  document.getElementById('sort-select').value = 'name-asc';
  lastQuery = readFilters();
  currentPage = 1;
  loadPitches();
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  updateCopyrightYear();
  lastQuery = readFilters();
  loadPitches();

  document.getElementById('apply-filters').addEventListener('click', applyFilters);
  document.getElementById('clear-filters').addEventListener('click', clearFilters);
  document.getElementById('sort-select').addEventListener('change', applyFilters);
  document.getElementById('search-input').addEventListener('input', () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(applyFilters, 300);
  });
  document.getElementById('search-input').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      window.clearTimeout(searchTimer);
      applyFilters();
    }
  });
});
