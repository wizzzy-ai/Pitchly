import Notification from '../models/Notification.js';

export function handleNotificationEvents(socket, io) {
  socket.on('notification:read', async (notificationId, callback) => {
    try {
      const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, recipient: socket.user._id },
        { isRead: true, readAt: new Date() },
        { new: true }
      );
      
      if (notification) {
        io.to(`user:${socket.user._id}`).emit('notification:updated', {
          id: notification._id.toString(),
          isRead: true,
        });
      }
      
      callback({ success: true });
    } catch (error) {
      callback({ success: false, error: error.message });
    }
  });

  socket.on('notification:read-all', async (callback) => {
    try {
      await Notification.updateMany(
        { recipient: socket.user._id, isRead: false },
        { isRead: true, readAt: new Date() }
      );
      
      io.to(`user:${socket.user._id}`).emit('notification:read-all');
      callback({ success: true });
    } catch (error) {
      callback({ success: false, error: error.message });
    }
  });
}
