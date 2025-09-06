/**
 * User Repository Implementation
 * Implements IUserRepository interface following Dependency Inversion Principle
 */

import prisma from '../prisma';
import { IUserRepository } from '../interfaces/repositories.interface';
import { DatabaseError, NotFoundError } from '../errors/custom-errors';

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<any> {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
        include: { hotel: true }
      });

      return user;
    } catch (error) {
      throw new DatabaseError(`Failed to find user by email: ${error}`);
    }
  }

  async findById(id: string): Promise<any> {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          hotel: {
            select: {
              id: true,
              name: true,
              settings: true
            }
          }
        }
      });

      if (!user) {
        throw new NotFoundError('User', id);
      }

      return user;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(`Failed to find user by ID: ${error}`);
    }
  }

  async updateLastLogin(id: string): Promise<void> {
    try {
      await prisma.user.update({
        where: { id },
        data: { lastLogin: new Date() }
      });
    } catch (error) {
      throw new DatabaseError(`Failed to update last login: ${error}`);
    }
  }

  async isActive(id: string): Promise<boolean> {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
        select: { active: true }
      });

      return user?.active ?? false;
    } catch (error) {
      throw new DatabaseError(`Failed to check user active status: ${error}`);
    }
  }
}