import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Deadline', 'Meeting Alert', 'Announcement', 'System Update'],
    default: 'Announcement'
  },
  targetRole: {
    type: String,
    enum: ['All', 'Admin', 'IT Officer', 'Registrar', 'Staff', 'Frontend Developer Intern'],
    default: 'All'
  },
  sender: {
    type: String,
    default: 'System Administration'
  },
  readBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
