import { Router } from 'express';
import { LeadsController } from './leads.controller.js';
import { validate } from '../../middleware/validate.js';
import { getLeadsSchema, createLeadSchema, updateLeadSchema, leadIdSchema } from './leads.validation.js';
import { auth } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';

const router = Router();

router.use(auth);
router.get('/', validate(getLeadsSchema), LeadsController.getLeads);
router.post('/', validate(createLeadSchema), LeadsController.createLead);
router.put('/:id', validate(updateLeadSchema), LeadsController.updateLead);
router.delete('/:id', validate(leadIdSchema), authorize('admin', 'manager'), LeadsController.deleteLead);

// Global search moved to /api/search module (search.routes.js)

export default router;
