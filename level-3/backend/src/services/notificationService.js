import Notification from '../models/Notification.js';
import { getIO } from '../sockets/index.js';

export async function createNotification(recipientId, data) {
  const existing = await Notification.findOne({
    recipient: recipientId,
    eventId: data.eventId,
  });
  
  if (existing) return existing;
  
  const notification = await Notification.create({
    recipient: recipientId,
    ...data,
  });
  
  const io = getIO();
  if (io) {
    io.to(`user:${recipientId}`).emit('notification:new', {
      id: notification._id.toString(),
      type: notification.type,
      title: notification.title,
      message: notification.message,
      relatedResourceType: notification.relatedResourceType,
      relatedResourceId: notification.relatedResourceId?.toString(),
      actionPath: notification.actionPath,
      isRead: notification.isRead,
      priority: notification.priority,
      createdAt: notification.createdAt,
    });
  }
  
  return notification;
}

export async function getUnreadCount(userId) {
  return await Notification.countDocuments({ recipient: userId, isRead: false });
}