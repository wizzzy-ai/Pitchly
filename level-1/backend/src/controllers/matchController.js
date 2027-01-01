import { matchService } from '../services/matchService.js';

export const listMatches = (req, res) => {
  const { data, pagination } = matchService.list(req.filters);
  res.status(200).json({
    success: true,
    message: 'Matches retrieved successfully',
    data,
    pagination,
  });
};

export const getMatch = (req, res) => {
  const match = matchService.getById(req.params.id);
  if (!match) {
    return res.status(404).json({ success: false, message: 'Match not found' });
  }
  res.status(200).json({ success: true, message: 'Match retrieved successfully', data: match });
};

export const createMatch = (req, res) => {
  const match = matchService.create(req.body);
  res.status(201).json({ success: true, message: 'Match created successfully', data: match });
};

export const updateMatch = (req, res) => {
  const result = matchService.update(req.params.id, req.body);
  if (result && result.error) {
    return res.status(400).json({ success: false, message: result.error });
  }
  if (!result) {
    return res.status(404).json({ success: false, message: 'Match not found' });
  }
  res.status(200).json({ success: true, message: 'Match updated successfully', data: result });
};

export const deleteMatch = (req, res) => {
  const removed = matchService.remove(req.params.id);
  if (!removed) {
    return res.status(404).json({ success: false, message: 'Match not found' });
  }
  res.status(200).json({ success: true, message: 'Match deleted successfully' });
};
