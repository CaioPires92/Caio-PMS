import { jwtUtil } from '../../src/utils/jwt.util';
import { responseUtil } from '../../src/utils/response.util';
import { validateInput, validationSchemas } from '../../src/utils/validation.util';
import { Response } from 'express';
import { TokenPayload } from '../../src/types';

describe('Utility Functions', () => {
  describe('JWT Util', () => {
    const testPayload: TokenPayload = {
      userId: 'test-user-id',
      email: 'test@example.com',
      role: 'ADMIN' as const,
      hotelId: 'test-hotel-id'
    };

    describe('Access Token', () => {
      it('should generate a valid access token', () => {
        const token = jwtUtil.generateAccessToken(testPayload);
        
        expect(token).toBeTruthy();
        expect(typeof token).toBe('string');
        expect(token.split('.')).toHaveLength(3); // JWT structure: header.payload.signature
      });

      it('should verify and decode access token correctly', () => {
        const token = jwtUtil.generateAccessToken(testPayload);
        const decoded = jwtUtil.verifyAccessToken(token);
        
        expect(decoded.userId).toBe(testPayload.userId);
        expect(decoded.email).toBe(testPayload.email);
        expect(decoded.role).toBe(testPayload.role);
        expect(decoded.hotelId).toBe(testPayload.hotelId);
      });

      it('should reject invalid access token', () => {
        expect(() => {
          jwtUtil.verifyAccessToken('invalid.jwt.token');
        }).toThrow();
      });

      it('should reject tampered access token', () => {
        const token = jwtUtil.generateAccessToken(testPayload);
        const tamperedToken = token.slice(0, -10) + 'tampered123';
        
        expect(() => {
          jwtUtil.verifyAccessToken(tamperedToken);
        }).toThrow();
      });
    });

    describe('Refresh Token', () => {
      it('should generate a valid refresh token', () => {
        const token = jwtUtil.generateRefreshToken(testPayload.userId);
        
        expect(token).toBeTruthy();
        expect(typeof token).toBe('string');
        expect(token.split('.')).toHaveLength(3);
      });

      it('should verify and decode refresh token correctly', () => {
        const token = jwtUtil.generateRefreshToken(testPayload.userId);
        const decoded = jwtUtil.verifyRefreshToken(token);
        
        expect(decoded.userId).toBe(testPayload.userId);
      });

      it('should reject invalid refresh token', () => {
        expect(() => {
          jwtUtil.verifyRefreshToken('invalid.jwt.token');
        }).toThrow();
      });
    });

    describe('Token Validation', () => {
      it('should validate different user roles', () => {
        const roles = ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING', 'CASHIER'] as const;
        
        roles.forEach(role => {
          const payload = { ...testPayload, role };
          const token = jwtUtil.generateAccessToken(payload);
          const decoded = jwtUtil.verifyAccessToken(token);
          
          expect(decoded.role).toBe(role);
        });
      });
    });
  });

  describe('Response Util', () => {
    let mockResponse: Partial<Response>;
    let mockJson: jest.Mock;
    let mockStatus: jest.Mock;

    beforeEach(() => {
      mockJson = jest.fn();
      mockStatus = jest.fn().mockReturnValue({ json: mockJson });
      
      mockResponse = {
        status: mockStatus,
        json: mockJson
      };
    });

    describe('Success Responses', () => {
      it('should create success response with data', () => {
        const testData = { id: 1, name: 'Test' };
        
        responseUtil.success(mockResponse as Response, testData);
        
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith({
          success: true,
          message: 'Success',
          data: testData,
          timestamp: expect.any(String)
        });
      });

      it('should create success response with message', () => {
        const testData = { id: 1 };
        const message = 'Operation successful';
        
        responseUtil.success(mockResponse as Response, testData, message);
        
        expect(mockJson).toHaveBeenCalledWith({
          success: true,
          data: testData,
          message,
          timestamp: expect.any(String)
        });
      });

      it('should create success response with custom status code', () => {
        const testData = { id: 1 };
        const message = 'Created';
        const statusCode = 201;
        
        responseUtil.success(mockResponse as Response, testData, message, statusCode);
        
        expect(mockStatus).toHaveBeenCalledWith(statusCode);
        expect(mockJson).toHaveBeenCalledWith({
          success: true,
          data: testData,
          message,
          timestamp: expect.any(String)
        });
      });

      it('should handle null data', () => {
        responseUtil.success(mockResponse as Response, null);
        
        expect(mockJson).toHaveBeenCalledWith({
          success: true,
          message: 'Success',
          data: null,
          timestamp: expect.any(String)
        });
      });

      it('should handle empty array data', () => {
        responseUtil.success(mockResponse as Response, []);
        
        expect(mockJson).toHaveBeenCalledWith({
          success: true,
          message: 'Success',
          data: [],
          timestamp: expect.any(String)
        });
      });
    });

    describe('Error Responses', () => {
      it('should create error response with default status', () => {
        const errorMessage = 'Something went wrong';
        
        responseUtil.error(mockResponse as Response, errorMessage);
        
        expect(mockStatus).toHaveBeenCalledWith(500);
        expect(mockJson).toHaveBeenCalledWith({
          success: false,
          error: errorMessage,
          timestamp: expect.any(String)
        });
      });

      it('should create error response with custom status code', () => {
        const errorMessage = 'Not found';
        const statusCode = 404;
        
        responseUtil.error(mockResponse as Response, errorMessage, statusCode);
        
        expect(mockStatus).toHaveBeenCalledWith(statusCode);
        expect(mockJson).toHaveBeenCalledWith({
          success: false,
          error: errorMessage,
          timestamp: expect.any(String)
        });
      });

      it('should handle different error status codes', () => {
        const testCases = [
          { status: 400, message: 'Bad Request' },
          { status: 401, message: 'Unauthorized' },
          { status: 403, message: 'Forbidden' },
          { status: 404, message: 'Not Found' },
          { status: 422, message: 'Validation Error' },
          { status: 500, message: 'Internal Server Error' }
        ];

        testCases.forEach(({ status, message }) => {
          mockStatus.mockClear();
          mockJson.mockClear();
          
          responseUtil.error(mockResponse as Response, message, status);
          
          expect(mockStatus).toHaveBeenCalledWith(status);
          expect(mockJson).toHaveBeenCalledWith({
            success: false,
            error: message,
            timestamp: expect.any(String)
          });
        });
      });
    });

    describe('Timestamp Format', () => {
      it('should include valid ISO timestamp', () => {
        responseUtil.success(mockResponse as Response, {});
        
        const callArgs = mockJson.mock.calls[0][0];
        const timestamp = callArgs.timestamp;
        
        expect(timestamp).toBeTruthy();
        expect(new Date(timestamp).toISOString()).toBe(timestamp);
      });

      it('should have consistent timestamp format for errors', () => {
        responseUtil.error(mockResponse as Response, 'Test error');
        
        const callArgs = mockJson.mock.calls[0][0];
        const timestamp = callArgs.timestamp;
        
        expect(timestamp).toBeTruthy();
        expect(new Date(timestamp).toISOString()).toBe(timestamp);
      });
    });
  });

  describe('Validation Util', () => {
    describe('Login Validation', () => {
      it('should validate correct login data', () => {
        const validLogin = {
          email: 'test@example.com',
          password: 'password123'
        };

        expect(() => {
          validateInput(validationSchemas.login, validLogin);
        }).not.toThrow();
      });

      it('should reject invalid email', () => {
        const invalidLogin = {
          email: 'invalid-email',
          password: 'password123'
        };

        expect(() => {
          validateInput(validationSchemas.login, invalidLogin);
        }).toThrow();
      });

      it('should reject short password', () => {
        const invalidLogin = {
          email: 'test@example.com',
          password: '123'
        };

        expect(() => {
          validateInput(validationSchemas.login, invalidLogin);
        }).toThrow();
      });

      it('should require both email and password', () => {
        expect(() => {
          validateInput(validationSchemas.login, { email: 'test@example.com' });
        }).toThrow();

        expect(() => {
          validateInput(validationSchemas.login, { password: 'password123' });
        }).toThrow();
      });
    });

    describe('Room Validation', () => {
      it('should validate correct room data', () => {
        const validRoom = {
          number: '101',
          category: 'STANDARD',
          maxOccupancy: 2
        };

        expect(() => {
          validateInput(validationSchemas.createRoom, validRoom);
        }).not.toThrow();
      });

      it('should reject invalid category', () => {
        const invalidRoom = {
          number: '101',
          category: 'INVALID',
          maxOccupancy: 2
        };

        expect(() => {
          validateInput(validationSchemas.createRoom, invalidRoom);
        }).toThrow();
      });

      it('should reject negative occupancy', () => {
        const invalidRoom = {
          number: '101',
          category: 'STANDARD',
          maxOccupancy: -1
        };

        expect(() => {
          validateInput(validationSchemas.createRoom, invalidRoom);
        }).toThrow();
      });
    });

    describe('Guest Validation', () => {
      it('should validate correct guest data', () => {
        const validGuest = {
          fullName: 'John Doe',
          email: 'john@example.com'
        };

        expect(() => {
          validateInput(validationSchemas.createGuest, validGuest);
        }).not.toThrow();
      });

      it('should require full name', () => {
        const invalidGuest = {
          email: 'john@example.com'
        };

        expect(() => {
          validateInput(validationSchemas.createGuest, invalidGuest);
        }).toThrow();
      });

      it('should validate email format when provided', () => {
        const invalidGuest = {
          fullName: 'John Doe',
          email: 'invalid-email'
        };

        expect(() => {
          validateInput(validationSchemas.createGuest, invalidGuest);
        }).toThrow();
      });

      it('should validate gender enum when provided', () => {
        const invalidGuest = {
          fullName: 'John Doe',
          gender: 'INVALID_GENDER'
        };

        expect(() => {
          validateInput(validationSchemas.createGuest, invalidGuest);
        }).toThrow();
      });
    });

    describe('Reservation Validation', () => {
      it('should validate correct reservation data', () => {
        const validReservation = {
          guestId: 'guest-123',
          roomId: 'room-123',
          checkInDate: new Date('2025-09-10'),
          checkOutDate: new Date('2025-09-12'),
          adultsCount: 2,
          totalAmount: 300,
          salesChannel: 'WALK_IN'
        };

        expect(() => {
          validateInput(validationSchemas.createReservation, validReservation);
        }).not.toThrow();
      });

      it('should reject check-out before check-in', () => {
        const invalidReservation = {
          guestId: 'guest-123',
          roomId: 'room-123',
          checkInDate: new Date('2025-09-12'),
          checkOutDate: new Date('2025-09-10'), // Before check-in
          adultsCount: 2,
          totalAmount: 300,
          salesChannel: 'WALK_IN'
        };

        expect(() => {
          validateInput(validationSchemas.createReservation, invalidReservation);
        }).toThrow();
      });

      it('should reject zero adults', () => {
        const invalidReservation = {
          guestId: 'guest-123',
          roomId: 'room-123',
          checkInDate: new Date('2025-09-10'),
          checkOutDate: new Date('2025-09-12'),
          adultsCount: 0, // Invalid
          totalAmount: 300,
          salesChannel: 'WALK_IN'
        };

        expect(() => {
          validateInput(validationSchemas.createReservation, invalidReservation);
        }).toThrow();
      });

      it('should reject negative total amount', () => {
        const invalidReservation = {
          guestId: 'guest-123',
          roomId: 'room-123',
          checkInDate: new Date('2025-09-10'),
          checkOutDate: new Date('2025-09-12'),
          adultsCount: 2,
          totalAmount: -100, // Invalid
          salesChannel: 'WALK_IN'
        };

        expect(() => {
          validateInput(validationSchemas.createReservation, invalidReservation);
        }).toThrow();
      });
    });
  });
});