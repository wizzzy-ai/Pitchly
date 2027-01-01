import { getMatches } from './api.js';
import {
  escapeHTML,
  formatPrice,
  initNavigation,
  showApiError,
  teamBadge,
  updateCopyrightYear,
} from './components.js';

const itemsPerPage = 5;
let currentPage = 1;
let requestController;
let requestVersion = 0;
let searchTimer;
let lastQuery = {};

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

function formatKickoff(match) {
  const date = new Date(`${match.matchDate}T${match.kickoffTime}:00+01:00`);
  if (Number.isNaN(date.getTime())) return `${escapeHTML(match.kickoffTime)} WAT`;
  return `${new Intl.DateTimeFormat('en-NG', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Africa/Lagos',
  }).format(date)} WAT`;
}

function showLoading() {
  const list = document.getElementById('matches-list');
  list.innerHTML = Array.from({ length: 3 }, () =>
    '<div class="match-list-card loading-card" aria-label="Loading match"><div class="skeleton skeleton-circle"></div><div class="skeleton skeleton-line"></div><div class="skeleton skeleton-line short"></div></div>').join('');
  document.getElementById('match-results-count').textContent = 'Loading matches...';
  document.getElementById('match-pagination').innerHTML = '';
}

function renderPagination(pagination) {
  const container = document.getElementById('match-pagination');
  if (!pagination || pagination.totalPages <= 1) {
    container.innerHTML = '';
    return;
  }
  const { page, totalPages } = pagination;
  container.innerHTML = `
    <button class="pagination-btn" ${page === 1 ? 'disabled' : ''} data-page="${page - 1}" aria-label="Previous page">&lt;</button>
    ${Array.from({ length: totalPages }, (_, index) => index + 1).map((number) =>
    `<button class="pagination-btn ${number === page ? 'active' : ''}" ${number === page ? 'aria-current="page"' : ''} data-page="${number}">${number}</button>`).join('')}
    <button class="pagination-btn" ${page === totalPages ? 'disabled' : ''} data-page="${page + 1}" aria-label="Next page">&gt;</button>
  `;
  container.querySelectorAll('[data-page]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextPage = Number(button.dataset.page);
      if (nextPage !== currentPage) {
        currentPage = nextPage;
        loadMatches();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}

function renderMatches(matches, pagination) {
  const list = document.getElementById('matches-list');
  if (!matches.length) {
    list.innerHTML = `
      <div class="empty-state">
        <h3 class="empty-state-title">No matches found</h3>
        <p class="empty-state-description">Try adjusting your filters to see more results.</p>
        <button class="btn btn-primary" type="button" id="empty-clear-match-filters">Clear Filters</button>
      </div>
    `;
    document.getElementById('empty-clear-match-filters').addEventListener('click', clearFilters);
    document.getElementById('match-results-count').textContent = 'No matches found';
    renderPagination(null);
    return;
  }
  list.innerHTML = matches.map((match) => {
    const lowestPrice = (match.ticketCategories || [])
      .filter((category) => category.availableQuantity > 0)
      .reduce((lowest, category) => Math.min(lowest, category.price), Infinity);
    return `
      <a class="match-list-card match-list-card-link" href="match-details.html?id=${encodeURIComponent(match.id)}">
        <div class="match-list-teams">
          <div class="match-list-badge">${teamBadge(match.homeTeam)}</div>
          <p class="match-list-team-name">${escapeHTML(match.homeTeam)}</p>
          <div class="match-list-vs">VS</div>
          <p class="match-list-team-name">${escapeHTML(match.awayTeam)}</p>
          <div class="match-list-badge">${teamBadge(match.awayTeam)}</div>
        </div>
        <div class="match-list-info">
          <p class="match-list-date">${formatMatchDate(match)}</p>
          <p class="match-list-time">${formatKickoff(match)}</p>
          <p class="match-list-stadium">${escapeHTML(match.stadium)}</p>
          <p class="match-list-time">${escapeHTML(match.status)}</p>
        </div>
        <div class="match-list-price">
          <p class="match-list-price-label">Tickets from</p>
          <p class="match-list-price-value">${Number.isFinite(lowestPrice) ? formatPrice(lowestPrice) : 'Sold out'}</p>
          <span class="btn btn-primary btn-sm">View match</span>
        </div>
      </a>
    `;
  }).join('');
  document.getElementById('match-results-count').textContent =
    `Showing ${matches.length} of ${pagination.total} matches`;
  renderPagination(pagination);
}

function readFilters() {
  return {
    search: document.getElementById('team-search').value.trim(),
    competition: document.getElementById('competition-select').value,
    location: document.getElementById('location-select').value,
    status: document.getElementById('status-select').value,
    matchDate: document.getElementById('match-date-filter').value,
  };
}

async function loadMatches() {
  requestController?.abort();
  requestController = new AbortController();
  const version = ++requestVersion;
  showLoading();
  try {
    const { data, pagination } = await getMatches({
      ...lastQuery,
      page: currentPage,
      limit: itemsPerPage,
    }, { signal: requestController.signal });
    if (version !== requestVersion) return;
    renderMatches(data, pagination);
  } catch (error) {
    if (version !== requestVersion || error.kind === 'cancelled') return;
    showApiError(document.getElementById('matches-list'), error.message, loadMatches);
    document.getElementById('match-results-count').textContent = 'Matches could not be loaded';
  }
}

function applyFilters() {
  lastQuery = readFilters();
  currentPage = 1;
  loadMatches();
}

function clearFilters() {
  document.getElementById('team-search').value = '';
  document.getElementById('competition-select').value = '';
  document.getElementById('location-select').value = '';
  document.getElementById('status-select').value = '';
  document.getElementById('match-date-filter').value = '';
  lastQuery = readFilters();
  currentPage = 1;
  loadMatches();
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  updateCopyrightYear();
  lastQuery = readFilters();
  loadMatches();
  document.getElementById('apply-match-filters').addEventListener('click', applyFilters);
  document.getElementById('clear-match-filters').addEventListener('click', clearFilters);
  document.getElementById('competition-select').addEventListener('change', applyFilters);
  document.getElementById('location-select').addEventListener('change', applyFilters);
  document.getElementById('status-select').addEventListener('change', applyFilters);
  document.getElementById('match-date-filter').addEventListener('change', applyFilters);
  document.getElementById('team-search').addEventListener('input', () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(applyFilters, 300);
  });
  document.getElementById('team-search').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      window.clearTimeout(searchTimer);
      applyFilters();
    }
  });
});
