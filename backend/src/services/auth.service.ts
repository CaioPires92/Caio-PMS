import bcrypt from 'bcrypt';
import { jwtUtil } from '../utils/jwt.util';
import { LoginCredentials, TokenPayload } from '../types';
import { IUserRepository } from '../interfaces/repositories.interface';
import { UserRepository } from '../repositories/user.repository';
import { AuthValidator } from '../validators/auth.validator';
import { AuthenticationError, NotFoundError, ValidationError } from '../errors/custom-errors';

export class AuthService {
  private userRepository: IUserRepository;

  constructor(userRepository?: IUserRepository) {
    this.userRepository = userRepository || new UserRepository();
  }
  async login(credentials: LoginCredentials) {
    const { email, password } = credentials;

    // Validate input
    AuthValidator.validateLoginCredentials(email, password);

    // Find user by email
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new AuthenticationError('Invalid credentials');
    }

    // Check if user is active
    const isActive = await this.userRepository.isActive(user.id);
    if (!isActive) {
      throw new AuthenticationError('Account is inactive');
    }

    // Verify password
    const isPasswordValid = await this.verifyPassword(password, user.password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid credentials');
    }

    // Update last login
    await this.userRepository.updateLastLogin(user.id);

    // Generate tokens
    const tokens = this.generateTokens(user);

    return {
      user: this.sanitizeUserData(user),
      ...tokens
    };
  }

  async refreshToken(refreshToken: string) {
    // Validate input
    AuthValidator.validateRefreshToken(refreshToken);

    try {
      const decoded = jwtUtil.verifyRefreshToken(refreshToken) as TokenPayload;
      
      // Verify user still exists and is active
      const user = await this.userRepository.findById(decoded.userId);
      const isActive = await this.userRepository.isActive(decoded.userId);
      
      if (!isActive) {
        throw new AuthenticationError('Account is inactive');
      }

      // Generate new access token
      const newAccessToken = jwtUtil.generateAccessToken({
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        hotelId: decoded.hotelId
      });

      return { accessToken: newAccessToken };
    } catch (error) {
      throw new AuthenticationError('Invalid refresh token');
    }
  }

  async getCurrentUser(userId: string) {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    return await this.userRepository.findById(userId);
  }

  // Private helper methods following Single Responsibility Principle
  private async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (error) {
      throw new AuthenticationError('Password verification failed');
    }
  }

  private generateTokens(user: any) {
    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      hotelId: user.hotel?.id
    };

    return {
      accessToken: jwtUtil.generateAccessToken(payload),
      refreshToken: jwtUtil.generateRefreshToken(payload.userId)
    };
  }

  private sanitizeUserData(user: any) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      hotel: user.hotel
    };
  }
}