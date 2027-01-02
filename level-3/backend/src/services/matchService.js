import Match from '../models/Match.js';

const serializeMatch = (match) => {
  if (!match) return null;
  const value = match.toObject ? match.toObject() : match;
  const kickoff = value.kickoffAt ? new Date(value.kickoffAt) : null;
  return {
    ...value,
    id: value._id?.toString(),
    homeTeam: value.homeTeam?.name || '',
    awayTeam: value.awayTeam?.name || '',
    homeBadge: value.homeTeam?.logo || '',
    awayBadge: value.awayTeam?.logo || '',
    matchDate: kickoff ? kickoff.toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' }) : '',
    kickoffTime: kickoff ? kickoff.toLocaleTimeString('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit', hour12: false }) : '',
  };
};

export const matchService = {
  async list(filters = {}) {
    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 10;
    const query = {};
    if (filters.competition) query.competition = { $regex: `^${filters.competition}$`, $options: 'i' };
    if (filters.location) query.location = { $regex: `^${filters.location}$`, $options: 'i' };
    if (filters.status) query.status = filters.status;
    if (filters.matchDate) {
      const start = new Date(`${filters.matchDate}T00:00:00+01:00`);
      const end = new Date(`${filters.matchDate}T23:59:59+01:00`);
      query.kickoffAt = { $gte: start, $lte: end };
    }
    if (filters.search) {
      const Team = (await import('../models/Team.js')).default;
      const teams = await Team.find({ name: { $regex: filters.search, $options: 'i' } }).select('_id');
      const teamIds = teams.map((team) => team._id);
      query.$or = [{ homeTeam: { $in: teamIds } }, { awayTeam: { $in: teamIds } }];
    }
    const [rows, total] = await Promise.all([
      Match.find(query).populate('homeTeam awayTeam').sort({ kickoffAt: 1 }).skip((page - 1) * limit).limit(limit),
      Match.countDocuments(query),
    ]);
    return { data: rows.map(serializeMatch), pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  },
  async getById(id) {
    const match = await Match.findById(id).populate('homeTeam awayTeam');
    return serializeMatch(match);
  },
  async create(payload) {
    const match = await Match.create(payload);
    return serializeMatch(await Match.findById(match._id).populate('homeTeam awayTeam'));
  },
  async update(id, payload) {
    const match = await Match.findById(id);
    if (!match) return null;
    Object.entries(payload).forEach(([key, value]) => {
      if (key !== 'matchDate' && key !== 'kickoffTime') match[key] = value;
    });
    await match.save();
    return serializeMatch(await Match.findById(match._id).populate('homeTeam awayTeam'));
  },
  async remove(id) {
    return Boolean(await Match.findByIdAndDelete(id));
  },
};
