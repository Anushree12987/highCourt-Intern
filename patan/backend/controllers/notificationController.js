import Notification from '../models/Notification.js';

// @desc    Get notifications for logged in user based on role
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  try {
    const userRole = req.user.role;
    
    // Find notifications matching the user's specific role OR targeted at "All"
    const notifications = await Notification.find({
      $or: [
        { targetRole: 'All' },
        { targetRole: userRole }
      ]
    }).sort({ createdAt: -1 });

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Add user ID to readBy array if not already present
    if (!notification.readBy.includes(req.user.id)) {
      notification.readBy.push(req.user.id);
      await notification.save();
    }

    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a notification announcement
// @route   POST /api/notifications
// @access  Private/Admin/IT Officer/Registrar
export const createNotification = async (req, res) => {
  const { title, message, type, targetRole } = req.body;

  try {
    const newNotification = await Notification.create({
      title,
      message,
      type,
      targetRole,
      sender: req.user.fullName || req.user.username
    });

    res.status(201).json(newNotification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private/Admin
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
