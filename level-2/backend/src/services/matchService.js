import { randomUUID } from 'node:crypto';
import { matches as seedMatches } from '../data/matches.js';

// In-memory store for Level 1. Data resets when the server restarts.
const store = [...seedMatches];

const now = () => new Date().toISOString();

const matchesSearch = (match, search) => {
  if (!search) return true;
  const term = search.toLowerCase();
  return (
    match.homeTeam.toLowerCase().includes(term) ||
    match.awayTeam.toLowerCase().includes(term)
  );
};

const normalizeTicketCategory = (cat) => ({
  id: cat.id || randomUUID(),
  name: cat.name,
  price: cat.price,
  totalQuantity: cat.totalQuantity,
  availableQuantity: cat.availableQuantity ?? cat.totalQuantity,
});

const applyFilters = (list, filters) => {
  return list.filter((match) => {
    if (!matchesSearch(match, filters.search)) return false;
    if (filters.competition && match.competition.toLowerCase() !== filters.competition.toLowerCase()) return false;
    if (filters.location && match.location.toLowerCase() !== filters.location.toLowerCase()) return false;
    if (filters.matchDate && match.matchDate !== filters.matchDate) return false;
    if (filters.status && match.status !== filters.status) return false;
    return true;
  });
};

const paginate = (list, page, limit) => {
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return {
    data: list.slice(start, start + limit),
    pagination: { page, limit, total, totalPages },
  };
};

export const matchService = {
  list(filters = {}) {
    const { page = 1, limit = 10, ...rest } = filters;
    const filtered = applyFilters(store, rest);
    const chronological = filtered.sort((a, b) =>
      `${a.matchDate}T${a.kickoffTime}`.localeCompare(`${b.matchDate}T${b.kickoffTime}`));
    return paginate(chronological, page, limit);
  },

  getById(id) {
    return store.find((match) => match.id === id) || null;
  },

  create(payload) {
    const timestamp = now();
    const match = {
      id: randomUUID(),
      description: '',
      bannerImage: '',
      createdAt: timestamp,
      updatedAt: timestamp,
      ...payload,
      ticketCategories: payload.ticketCategories.map(normalizeTicketCategory),
    };
    store.push(match);
    return match;
  },

  update(id, payload) {
    const index = store.findIndex((match) => match.id === id);
    if (index === -1) return null;

    const merged = { ...store[index], ...payload };
    if (
      typeof merged.homeTeam === 'string' &&
      typeof merged.awayTeam === 'string' &&
      merged.homeTeam.trim().toLowerCase() === merged.awayTeam.trim().toLowerCase()
    ) {
      return { error: 'homeTeam and awayTeam cannot be identical' };
    }

    store[index] = {
      ...merged,
      id: store[index].id,
      createdAt: store[index].createdAt,
      updatedAt: now(),
      ticketCategories: payload.ticketCategories
        ? payload.ticketCategories.map(normalizeTicketCategory)
        : store[index].ticketCategories,
    };
    return store[index];
  },

  remove(id) {
    const index = store.findIndex((match) => match.id === id);
    if (index === -1) return false;
    store.splice(index, 1);
    return true;
  },
};
