import { pitchService } from '../services/pitchService.js';

export const listPitches = (req, res) => {
  const { data, pagination } = pitchService.list(req.filters);
  res.status(200).json({
    success: true,
    message: 'Pitches retrieved successfully',
    data,
    pagination,
  });
};

export const getPitch = (req, res) => {
  const pitch = pitchService.getById(req.params.id);
  if (!pitch) {
    return res.status(404).json({ success: false, message: 'Pitch not found' });
  }
  res.status(200).json({ success: true, message: 'Pitch retrieved successfully', data: pitch });
};

export const createPitch = (req, res) => {
  const pitch = pitchService.create(req.body);
  res.status(201).json({ success: true, message: 'Pitch created successfully', data: pitch });
};

export const updatePitch = (req, res) => {
  const pitch = pitchService.update(req.params.id, req.body);
  if (!pitch) {
    return res.status(404).json({ success: false, message: 'Pitch not found' });
  }
  res.status(200).json({ success: true, message: 'Pitch updated successfully', data: pitch });
};

export const deletePitch = (req, res) => {
  const removed = pitchService.remove(req.params.id);
  if (!removed) {
    return res.status(404).json({ success: false, message: 'Pitch not found' });
  }
  res.status(200).json({ success: true, message: 'Pitch deleted successfully' });
};
