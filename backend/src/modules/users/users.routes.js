import express from 'express';
import { usersController } from './users.controller.js';
import { auth } from '../../middleware/auth.js';
import { authorize } from '../../middleware/rbac.js';
import { validate } from '../../middleware/validate.js';
import { updateUserSchema, getUserSchema, deleteUserSchema, changeRoleSchema } from './users.validation.js';

const router = express.Router();

router.use(auth);

router.get('/', usersController.getAllUsers);
router.get('/:id', validate(getUserSchema), usersController.getUserById);
router.put('/:id', validate(updateUserSchema), usersController.updateUser);
router.delete('/:id', authorize('admin'), validate(deleteUserSchema), usersController.deleteUser);
router.patch('/:id/role', authorize('admin'), validate(changeRoleSchema), usersController.changeRole);

export default router;
