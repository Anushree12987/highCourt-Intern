import express from 'express';
import { getCases, getCaseById, createCase, updateCase, deleteCase, uploadCaseDocument } from '../controllers/caseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getCases)
  .post(protect, createCase);

router.route('/:id')
  .get(protect, getCaseById)
  .put(protect, updateCase)
  .delete(protect, authorize('Admin', 'IT Officer', 'Registrar'), deleteCase);

router.post('/:id/documents', protect, uploadCaseDocument);

export default router;
