import express from 'express';
import { getReports, createReport, deleteReport } from '../controllers/reportController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getReports)
  .post(protect, createReport);

router.route('/:id')
  .delete(protect, authorize('Admin', 'IT Officer', 'Registrar'), deleteReport);

export default router;
