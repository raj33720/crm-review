import { usersService } from './users.service.js';
import { ApiError } from '../../utils/ApiError.js';

export const usersController = {
  async getAllUsers(req, res, next) {
    try {
      const users = await usersService.getAllUsers();
      res.status(200).json({
        success: true,
        message: 'Users retrieved successfully',
        data: users,
      });
    } catch (err) {
      next(err);
    }
  },

  async getUserById(req, res, next) {
    try {
      const { id } = req.params;

      if (req.user.id !== id && req.user.role !== 'admin') {
        throw ApiError.forbidden('You can only view your own profile');
      }

      const user = await usersService.getUserById(id);
      res.status(200).json({
        success: true,
        message: 'User retrieved successfully',
        data: user,
      });
    } catch (err) {
      next(err);
    }
  },

  async updateUser(req, res, next) {
    try {
      const { id } = req.params;

      if (req.user.id !== id && req.user.role !== 'admin') {
        throw ApiError.forbidden('You can only update your own profile');
      }

      const user = await usersService.updateUser(id, req.body);
      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: user,
      });
    } catch (err) {
      next(err);
    }
  },

  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      await usersService.deleteUser(id);
      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  },

  async changeRole(req, res, next) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!role) {
        throw ApiError.badRequest('Role is required');
      }

      const user = await usersService.changeUserRole(id, role);
      res.status(200).json({
        success: true,
        message: 'User role updated successfully',
        data: user,
      });
    } catch (err) {
      next(err);
    }
  },
};
