/**
 * Authentication Validators following Single Responsibility Principle
 * Each validator has one specific validation responsibility
 */

import { ValidationError } from '../errors/custom-errors';

export class AuthValidator {
  static validateLoginCredentials(email: string, password: string): void {
    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    this.validateEmail(email);
    this.validatePassword(password);
  }

  static validateEmail(email: string): void {
    if (!email) {
      throw new ValidationError('Email is required', 'email');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ValidationError('Invalid email format', 'email');
    }
  }

  static validatePassword(password: string): void {
    if (!password) {
      throw new ValidationError('Password is required', 'password');
    }

    if (password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters long', 'password');
    }
  }

  static validateRefreshToken(refreshToken: string): void {
    if (!refreshToken) {
      throw new ValidationError('Refresh token is required', 'refreshToken');
    }

    if (typeof refreshToken !== 'string') {
      throw new ValidationError('Refresh token must be a string', 'refreshToken');
    }
  }
}