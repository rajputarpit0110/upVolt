import { Hono } from 'hono';
import {
  submitApplication,
  getApplications,
  getAmbassadorStats,
  getApplicationById,
  updateApplicationStatus,
  exportApplications
} from '../controllers/ambassadorController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { adaptHandler } from '../utils/honoAdapter.js';

const router = new Hono();

// Public: Submit Ambassador Application
router.post('/apply', adaptHandler(submitApplication));

// Admin Protected Routes
router.get('/', protect, authorize('admin', 'master_admin'), adaptHandler(getApplications));
router.get('/stats', protect, authorize('admin', 'master_admin'), adaptHandler(getAmbassadorStats));
router.get('/export', protect, authorize('admin', 'master_admin'), adaptHandler(exportApplications));
router.get('/:id', protect, authorize('admin', 'master_admin'), adaptHandler(getApplicationById));
router.patch('/:id/status', protect, authorize('admin', 'master_admin'), adaptHandler(updateApplicationStatus));

export default router;
