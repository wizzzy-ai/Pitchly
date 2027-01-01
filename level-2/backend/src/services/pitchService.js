import { randomUUID } from 'node:crypto';
import { pitches as seedPitches } from '../data/pitches.js';

// In-memory store for Level 1. Data resets when the server restarts.
const store = [...seedPitches];

const now = () => new Date().toISOString();

const matchesSearch = (pitch, search) => {
  if (!search) return true;
  const term = search.toLowerCase();
  return (
    pitch.name.toLowerCase().includes(term) ||
    pitch.location.toLowerCase().includes(term)
  );
};

const applyFilters = (list, filters) => {
  return list.filter((pitch) => {
    if (!matchesSearch(pitch, filters.search)) return false;
    if (filters.city && pitch.city.toLowerCase() !== filters.city.toLowerCase()) return false;
    if (filters.pitchType && pitch.pitchType !== filters.pitchType) return false;
    if (filters.surfaceType && pitch.surfaceType !== filters.surfaceType) return false;
    if (filters.isAvailable !== undefined && pitch.isAvailable !== filters.isAvailable) return false;
    if (filters.minPrice !== undefined && pitch.pricePerHour < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && pitch.pricePerHour > filters.maxPrice) return false;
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

export const pitchService = {
  list(filters = {}) {
    const { page = 1, limit = 10, sort = 'name-asc', ...rest } = filters;
    const filtered = applyFilters(store, rest);
    const [field, direction] = sort.split('-');
    const sorted = filtered.sort((a, b) => {
      const comparison = field === 'price'
        ? a.pricePerHour - b.pricePerHour
        : a.name.localeCompare(b.name);
      return direction === 'desc' ? -comparison : comparison;
    });
    return paginate(sorted, page, limit);
  },

  getById(id) {
    return store.find((pitch) => pitch.id === id) || null;
  },

  create(payload) {
    const timestamp = now();
    const pitch = {
      id: randomUUID(),
      description: '',
      facilities: [],
      images: [],
      isAvailable: true,
      createdAt: timestamp,
      updatedAt: timestamp,
      ...payload,
    };
    store.push(pitch);
    return pitch;
  },

  update(id, payload) {
    const index = store.findIndex((pitch) => pitch.id === id);
    if (index === -1) return null;

    store[index] = {
      ...store[index],
      ...payload,
      id: store[index].id,
      createdAt: store[index].createdAt,
      updatedAt: now(),
    };
    return store[index];
  },

  remove(id) {
    const index = store.findIndex((pitch) => pitch.id === id);
    if (index === -1) return false;
    store.splice(index, 1);
    return true;
  },
};
