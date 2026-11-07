import { Hono } from 'hono';
import {
  getBanners,
  getAllBannersAdmin,
  createBanner,
  updateBanner,
  deleteBanner,
  reorderBanners
} from '../controllers/bannerController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { adaptHandler } from '../utils/honoAdapter.js';

const router = new Hono();

// Public: get all active banners
router.get('/', adaptHandler(getBanners));

// Protected: Only Admin and Master Admin can manage banners
router.get('/admin', protect, authorize('admin', 'master_admin'), adaptHandler(getAllBannersAdmin));
router.post('/', protect, authorize('admin', 'master_admin'), adaptHandler(createBanner));
router.put('/reorder', protect, authorize('admin', 'master_admin'), adaptHandler(reorderBanners));
router.put('/:id', protect, authorize('admin', 'master_admin'), adaptHandler(updateBanner));
router.delete('/:id', protect, authorize('admin', 'master_admin'), adaptHandler(deleteBanner));

export default router;

