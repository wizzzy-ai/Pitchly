import { getMatches, getPitches } from './api.js';
import {
  bindImageFallbacks,
  escapeHTML,
  formatPrice,
  initFAQ,
  initNavigation,
  initScrollReveal,
  initSmoothScroll,
  safeImageUrl,
  showApiError,
  teamBadge,
  updateCopyrightYear,
} from './components.js';

const pitchGrid = document.getElementById('pitches-grid');
const matchGrid = document.getElementById('matches-grid');

function renderPitchLoading() {
  pitchGrid.innerHTML = Array.from({ length: 3 }, () =>
    '<div class="card loading-card" aria-label="Loading pitch"><div class="card-image skeleton"></div><div class="card-content"><div class="skeleton skeleton-line"></div><div class="skeleton skeleton-line short"></div></div></div>').join('');
}

function renderMatchLoading() {
  matchGrid.innerHTML = '<div class="loading-card skeleton" aria-label="Loading matches"></div>';
}

function formatMatchDate(match) {
  const date = new Date(`${match.matchDate}T${match.kickoffTime}:00+01:00`);
  if (Number.isNaN(date.getTime())) return escapeHTML(match.matchDate);
  return new Intl.DateTimeFormat('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Lagos',
  }).format(date);
}

async function loadPitches() {
  renderPitchLoading();
  try {
    const { data } = await getPitches({ isAvailable: true, limit: 3, sort: 'name-asc' });
    if (!data.length) {
      pitchGrid.innerHTML = '<div class="api-state"><h3 class="empty-state-title">No available pitches</h3><p class="empty-state-description">Please check back soon for available venues.</p></div>';
      return;
    }
    pitchGrid.innerHTML = data.map((pitch) => `
      <article class="card pitch-card">
        <a class="card-image" href="pitch-details.html?id=${encodeURIComponent(pitch.id)}" aria-label="View ${escapeHTML(pitch.name)}">
          <img src="${escapeHTML(safeImageUrl(pitch.images?.[0]))}" data-fallback="assets/images/pitch-placeholder.svg" alt="${escapeHTML(pitch.name)}" loading="lazy">
        </a>
        <div class="card-content pitch-card-content">
          <div class="pitch-availability"><span class="badge badge-available">Available</span></div>
          <h3 class="card-title">${escapeHTML(pitch.name)}</h3>
          <p class="card-subtitle"><img src="assets/icons/map-pin.svg" alt="" class="icon icon-sm">${escapeHTML(pitch.city)}, ${escapeHTML(pitch.state)}</p>
          <p class="card-price">${formatPrice(pitch.pricePerHour)}/hr</p>
          <p class="pitch-type">${escapeHTML(pitch.pitchType)} &bull; ${escapeHTML(pitch.surfaceType)}</p>
          <a href="pitch-details.html?id=${encodeURIComponent(pitch.id)}" class="pitch-details-link">View details <img src="assets/icons/arrow-right.svg" alt="" class="icon icon-sm"></a>
        </div>
      </article>
    `).join('');
    bindImageFallbacks(pitchGrid);
  } catch (error) {
    showApiError(pitchGrid, error.message, loadPitches);
  }
}

async function loadMatches() {
  renderMatchLoading();
  try {
    const { data } = await getMatches({ status: 'upcoming', limit: 2 });
    if (!data.length) {
      matchGrid.innerHTML = '<div class="api-state"><h3 class="empty-state-title">No upcoming matches</h3><p class="empty-state-description">Please check back soon for upcoming fixtures.</p></div>';
      return;
    }
    matchGrid.innerHTML = data.map((match) => {
      const lowestPrice = match.ticketCategories
        .filter((category) => category.availableQuantity > 0)
        .reduce((lowest, category) => Math.min(lowest, category.price), Infinity);
      return `
        <a class="match-card match-card-link" href="match-details.html?id=${encodeURIComponent(match.id)}">
          <div class="team-badge">${teamBadge(match.homeTeam)}</div>
          <div class="team-info"><p class="team-name">${escapeHTML(match.homeTeam)}</p></div>
          <div class="match-vs">VS</div>
          <div class="team-info"><p class="team-name">${escapeHTML(match.awayTeam)}</p></div>
          <div class="team-badge">${teamBadge(match.awayTeam)}</div>
          <div class="match-details">
            <p class="match-date">${formatMatchDate(match)}</p>
            <p class="match-stadium">${escapeHTML(match.stadium)}</p>
            <p class="match-price">${Number.isFinite(lowestPrice) ? `From ${formatPrice(lowestPrice)}` : 'Sold out'}</p>
            <span class="btn btn-primary btn-sm">View match</span>
          </div>
        </a>
      `;
    }).join('');
  } catch (error) {
    showApiError(matchGrid, error.message, loadMatches);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadPitches();
  loadMatches();
  initNavigation();
  initFAQ();
  initSmoothScroll();
  initScrollReveal();
  updateCopyrightYear();
});
