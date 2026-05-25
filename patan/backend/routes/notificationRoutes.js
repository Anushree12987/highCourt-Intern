import express from 'express';
import { getNotifications, markAsRead, createNotification, deleteNotification } from '../controllers/notificationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getNotifications)
  .post(protect, authorize('Admin', 'IT Officer', 'Registrar'), createNotification);

router.put('/:id/read', protect, markAsRead);
router.delete('/:id', protect, authorize('Admin', 'IT Officer'), deleteNotification);

export default router;
