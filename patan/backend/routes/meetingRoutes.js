import express from 'express';
import { getMeetings, createMeeting, updateMeeting, deleteMeeting } from '../controllers/meetingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getMeetings)
  .post(protect, createMeeting);

router.route('/:id')
  .put(protect, updateMeeting)
  .delete(protect, authorize('Admin', 'IT Officer'), deleteMeeting);

export default router;
