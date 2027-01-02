import { pitchService } from '../services/pitchService.js';
export const listPitches = async (req, res, next) => {
  try {
  const { data, pagination } = await pitchService.list(req.filters);
  res.status(200).json({ success: true, message: 'Pitches retrieved successfully', data, pagination });
  } catch (error) { next(error); }
};
export const getPitch = async (req, res, next) => {
  try {
  const pitch = await pitchService.getById(req.params.id);
  if (!pitch) return res.status(404).json({ success: false, message: 'Pitch not found' });
  res.status(200).json({ success: true, message: 'Pitch retrieved successfully', data: pitch });
  } catch (error) { next(error); }
};
export const createPitch = async (req, res, next) => {
  try {
  const pitch = await pitchService.create(req.body);
  res.status(201).json({ success: true, message: 'Pitch created successfully', data: pitch });
  } catch (error) { next(error); }
};
export const updatePitch = async (req, res, next) => {
  try {
  const pitch = await pitchService.update(req.params.id, req.body);
  if (!pitch) return res.status(404).json({ success: false, message: 'Pitch not found' });
  res.status(200).json({ success: true, message: 'Pitch updated successfully', data: pitch });
  } catch (error) { next(error); }
};
export const deletePitch = async (req, res, next) => {
  try {
  const removed = await pitchService.remove(req.params.id);
  if (!removed) return res.status(404).json({ success: false, message: 'Pitch not found' });
  res.status(200).json({ success: true, message: 'Pitch deleted successfully' });
  } catch (error) { next(error); }
};
