import { User } from './users.model.js';
import { ApiError } from '../../utils/ApiError.js';

export const usersService = {
  async getAllUsers() {
    return await User.find({ isActive: true }).select('-password');
  },

  async getUserById(userId) {
    const user = await User.findOne({ _id: userId, isActive: true });
    if (!user) {
      throw ApiError.notFound('User not found');
    }
    return user;
  },

  async updateUser(userId, updateData) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await User.findByEmail(updateData.email);
      if (existingUser) {
        throw ApiError.conflict('Email already in use');
      }
    }

    if (updateData.name) user.name = updateData.name;
    if (updateData.email) user.email = updateData.email;
    if (updateData.password) user.password = updateData.password;

    await user.save();
    return user.toJSON();
  },

  async deleteUser(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    user.isActive = false;
    await user.save();
    return { message: 'User deleted successfully' };
  },

  async changeUserRole(userId, role) {
    const validRoles = ['admin', 'manager', 'sales_rep'];
    if (!validRoles.includes(role)) {
      throw ApiError.badRequest('Invalid role');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    user.role = role;
    await user.save();
    return user.toJSON();
  },
};
