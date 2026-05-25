import express from 'express';
import { getStaff, getStaffById, createStaff, updateStaff, deleteStaff } from '../controllers/staffController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getStaff)
  .post(protect, authorize('Admin', 'IT Officer', 'Registrar'), createStaff);

router.route('/:id')
  .get(protect, getStaffById)
  .put(protect, authorize('Admin', 'IT Officer', 'Registrar'), updateStaff)
  .delete(protect, authorize('Admin', 'IT Officer'), deleteStaff);

export default router;
