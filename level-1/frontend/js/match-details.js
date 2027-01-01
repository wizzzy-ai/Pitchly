import { getMatchById } from './api.js';
import {
  bindImageFallbacks,
  escapeHTML,
  formatPrice,
  initNavigation,
  safeImageUrl,
  showApiError,
  showModal,
  teamBadge,
  updateCopyrightYear,
} from './components.js';

const container = document.getElementById('match-details-content');

function showNotFound() {
  container.innerHTML = `
    <div class="empty-state">
      <h3 class="empty-state-title">Match not found</h3>
      <p class="empty-state-description">This match may have been removed or the link may be incorrect.</p>
      <a href="matches.html" class="btn btn-primary">Browse Matches</a>
    </div>
  `;
}

function renderLoading() {
  container.innerHTML = '<div class="detail-loading" role="status"><span class="spinner"></span><p>Loading match details...</p></div>';
}

function getMatchDateTime(match) {
  return new Date(`${match.matchDate}T${match.kickoffTime}:00+01:00`);
}

function formatMatchDate(match) {
  const date = getMatchDateTime(match);
  if (Number.isNaN(date.getTime())) return escapeHTML(match.matchDate);
  return new Intl.DateTimeFormat('en-NG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Lagos',
  }).format(date);
}

function formatKickoff(match) {
  const date = getMatchDateTime(match);
  if (Number.isNaN(date.getTime())) return `${escapeHTML(match.kickoffTime)} WAT`;
  return `${new Intl.DateTimeFormat('en-NG', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Africa/Lagos',
  }).format(date)} WAT`;
}

function renderMatch(match) {
  const categories = Array.isArray(match.ticketCategories) ? match.ticketCategories : [];
  const checkoutBlocked = ['cancelled', 'completed'].includes(match.status);
  const quantities = categories.map(() => 0);

  container.innerHTML = `
    <div class="match-banner">
      <img src="${escapeHTML(safeImageUrl(match.bannerImage))}" data-fallback="assets/images/pitch-placeholder.svg" alt="${escapeHTML(match.homeTeam)} versus ${escapeHTML(match.awayTeam)}">
      <div class="match-banner-overlay">
        <h1>${escapeHTML(match.homeTeam)} vs ${escapeHTML(match.awayTeam)}</h1>
        <p>${escapeHTML(match.competition)}</p>
      </div>
    </div>
    <div class="match-header">
      <div class="match-header-badge">${teamBadge(match.homeTeam)}</div>
      <p class="match-header-name">${escapeHTML(match.homeTeam)}</p>
      <div class="match-header-vs">VS</div>
      <p class="match-header-name">${escapeHTML(match.awayTeam)}</p>
      <div class="match-header-badge">${teamBadge(match.awayTeam)}</div>
    </div>
    <div class="match-info-grid">
      <div class="info-card"><p class="info-card-label">Date</p><p class="info-card-value">${formatMatchDate(match)}</p></div>
      <div class="info-card"><p class="info-card-label">Kickoff</p><p class="info-card-value">${formatKickoff(match)}</p></div>
      <div class="info-card"><p class="info-card-label">Stadium</p><p class="info-card-value">${escapeHTML(match.stadium)}</p></div>
      <div class="info-card"><p class="info-card-label">Location</p><p class="info-card-value">${escapeHTML(match.location)}</p></div>
      <div class="info-card"><p class="info-card-label">Status</p><p class="info-card-value">${escapeHTML(match.status)}</p></div>
    </div>
    <div class="match-description">
      <h3>About this match</h3>
      <p>${escapeHTML(match.description || 'Match details have not been provided yet.')}</p>
    </div>
    <h3>Select Tickets</h3>
    <div class="ticket-categories" id="ticket-categories">
      ${categories.map((category, index) => {
    const available = Math.max(0, Number(category.availableQuantity) || 0);
    const soldOut = available === 0;
    return `
        <div class="ticket-category ${soldOut ? 'sold-out' : ''}" data-index="${index}">
          <div class="ticket-name">
            <h4>${escapeHTML(category.name)}</h4>
            <p class="ticket-availability">${soldOut ? 'Sold out' : `${available} available`}</p>
          </div>
          <p class="ticket-price">${formatPrice(category.price)}</p>
          <div class="ticket-quantity">
            <button type="button" class="qty-btn qty-minus" data-index="${index}" disabled aria-label="Remove one ${escapeHTML(category.name)} ticket">-</button>
            <span class="qty-value" data-index="${index}" aria-live="polite">0</span>
            <button type="button" class="qty-btn qty-plus" data-index="${index}" ${soldOut || checkoutBlocked ? 'disabled' : ''} aria-label="Add one ${escapeHTML(category.name)} ticket">+</button>
          </div>
        </div>
      `;
  }).join('')}
    </div>
    ${checkoutBlocked ? '<p class="ticket-notice" role="status">Ticket checkout is unavailable for cancelled or completed matches.</p>' : ''}
    <div class="booking-card order-card">
      <h3>Order Summary</h3>
      <div class="booking-summary" id="order-summary">
        <div class="summary-row"><span>Subtotal</span><span id="subtotal">${formatPrice(0)}</span></div>
        <div class="summary-row"><span>Service fee</span><span>${formatPrice(0)}</span></div>
        <div class="summary-total"><span>Total</span><span id="total">${formatPrice(0)}</span></div>
      </div>
      <button class="btn btn-primary" type="button" style="width: 100%; margin-top: 1.5rem;" id="checkout-btn" ${checkoutBlocked ? 'disabled' : ''}>
        ${checkoutBlocked ? 'Checkout unavailable' : 'Proceed to Checkout'}
      </button>
      <p class="demo-note">Checkout is a demonstration only. No payment or ticket order will be created.</p>
    </div>
  `;

  bindImageFallbacks(container);
  container.querySelectorAll('.qty-plus:not(:disabled)').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.index);
      const available = Math.max(0, Number(categories[index].availableQuantity) || 0);
      if (quantities[index] < available) {
        quantities[index] += 1;
        updateQuantities();
      }
    });
  });
  container.querySelectorAll('.qty-minus').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.index);
      if (quantities[index] > 0) {
        quantities[index] -= 1;
        updateQuantities();
      }
    });
  });
  function updateQuantities() {
    container.querySelectorAll('.qty-value').forEach((value) => {
      const index = Number(value.dataset.index);
      const quantity = quantities[index];
      value.textContent = String(quantity);
      value.closest('.ticket-category').classList.toggle('selected', quantity > 0);
      const minus = container.querySelector(`.qty-minus[data-index="${index}"]`);
      const plus = container.querySelector(`.qty-plus[data-index="${index}"]`);
      minus.disabled = quantity <= 0;
      plus.disabled = checkoutBlocked || quantity >= Math.max(0, Number(categories[index].availableQuantity) || 0);
    });
    const subtotal = categories.reduce((total, category, index) =>
      total + (Number(category.price) || 0) * quantities[index], 0);
    container.querySelector('#subtotal').textContent = formatPrice(subtotal);
    container.querySelector('#total').textContent = formatPrice(subtotal);
    const hasTickets = quantities.some((quantity) => quantity > 0);
    container.querySelector('#checkout-btn').disabled = checkoutBlocked || !hasTickets;
  }
  container.querySelector('#checkout-btn').addEventListener('click', () => {
    showModal('Coming Soon', 'Ticket purchasing will be available in a future update. No payment has been taken.');
  });
}

async function loadMatch() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) {
    showNotFound();
    return;
  }
  renderLoading();
  try {
    renderMatch(await getMatchById(id));
  } catch (error) {
    if (error.kind === 'not-found') {
      showNotFound();
      return;
    }
    showApiError(container, error.message, loadMatch);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadMatch();
  initNavigation();
  updateCopyrightYear();
});
