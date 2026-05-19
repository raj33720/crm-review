import jwt from 'jsonwebtoken';
import { User } from '../users/users.model.js';
import { ENV } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

export const authService = {
  async register(name, email, password) {
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      throw ApiError.conflict('Email already registered', 'EMAIL_EXISTS');
    }

    const user = await User.create({ name, email, password });
    return user.toJSON();
  },

  async login(email, password) {
    const user = await User.findByEmail(email).select('+password');
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    user.lastLogin = new Date();
    await user.save();

    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken,
    };
  },

  generateAccessToken(user) {
    return jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRE }
    );
  },

  generateRefreshToken(user) {
    return jwt.sign(
      { id: user._id },
      ENV.JWT_SECRET,
      { expiresIn: '30d' }
    );
  },

  async refreshToken(refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, ENV.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) {
        throw ApiError.unauthorized('User not found');
      }
      return this.generateAccessToken(user);
    } catch (err) {
      throw ApiError.unauthorized('Invalid refresh token');
    }
  },
};
