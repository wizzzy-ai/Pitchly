import Pitch from '../models/Pitch.js';

const serialize = (pitch) => {
  if (!pitch) return null;
  const value = pitch.toObject ? pitch.toObject() : pitch;
  return { ...value, id: value._id?.toString(), owner: value.owner?.toString() };
};

export const pitchService = {
  async list(filters = {}) {
    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 10;
    const query = {};
    if (filters.search) query.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { location: { $regex: filters.search, $options: 'i' } },
    ];
    if (filters.city) query.city = { $regex: `^${filters.city}$`, $options: 'i' };
    if (filters.pitchType) query.pitchType = filters.pitchType;
    if (filters.surfaceType) query.surfaceType = filters.surfaceType;
    if (filters.isAvailable !== undefined) query.isAvailable = filters.isAvailable;
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.pricePerHour = {};
      if (filters.minPrice !== undefined) query.pricePerHour.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) query.pricePerHour.$lte = filters.maxPrice;
    }
    const sort = filters.sort === 'price-desc' ? { pricePerHour: -1 }
      : filters.sort === 'price-asc' ? { pricePerHour: 1 }
      : filters.sort === 'name-desc' ? { name: -1 }
      : { name: 1 };
    const [rows, total] = await Promise.all([
      Pitch.find(query).sort(sort).skip((page - 1) * limit).limit(limit),
      Pitch.countDocuments(query),
    ]);
    return { data: rows.map(serialize), pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  },
  async getById(id) {
    return serialize(await Pitch.findById(id));
  },
  async create(payload) {
    return serialize(await Pitch.create(payload));
  },
  async update(id, payload) {
    const pitch = await Pitch.findById(id);
    if (!pitch) return null;
    Object.entries(payload).forEach(([key, value]) => {
      if (key !== 'owner') pitch[key] = value;
    });
    await pitch.save();
    return serialize(pitch);
  },
  async remove(id) {
    return Boolean(await Pitch.findByIdAndDelete(id));
  },
};
