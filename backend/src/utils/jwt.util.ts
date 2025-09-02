import jwt from 'jsonwebtoken';
import { TokenPayload } from '../types';

export const jwtUtil = {
  generateAccessToken: (payload: TokenPayload): string => {
    return jwt.sign(
      payload,
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );
  },

  generateRefreshToken: (userId: string): string => {
    return jwt.sign(
      { userId },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: '7d' }
    );
  },

  verifyAccessToken: (token: string): TokenPayload => {
    return jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;
  },

  verifyRefreshToken: (token: string): { userId: string } => {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as { userId: string };
  }
};