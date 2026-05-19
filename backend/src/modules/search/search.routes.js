import { Router } from 'express';
import { searchController } from './search.controller.js';
import { validate } from '../../middleware/validate.js';
import { saveSearchSchema, bulkUpdateSchema, bulkDeleteSchema, exportSchema } from './search.validation.js';
import { auth } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { globalSearchSchema } from '../leads/leads.validation.js';

const router = Router();

router.use(auth);

// Global search
router.get('/', validate(globalSearchSchema), searchController.globalSearch);

// Saved searches
router.post('/saved', validate(saveSearchSchema), searchController.saveSearch);
router.get('/saved', searchController.getSavedSearches);
router.delete('/saved/:id', searchController.deleteSavedSearch);

// Search history
router.get('/history', searchController.getSearchHistory);

// Bulk operations (manager/admin only)
router.patch('/bulk-update', authorize('admin', 'manager'), validate(bulkUpdateSchema), searchController.bulkUpdate);
router.post('/bulk-delete', authorize('admin', 'manager'), validate(bulkDeleteSchema), searchController.bulkDelete);

// Export
router.get('/export', validate(exportSchema), searchController.exportLeads);

export default router;
