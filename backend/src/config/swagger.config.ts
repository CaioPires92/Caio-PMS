import swaggerJsdoc from 'swagger-jsdoc';
import { Options } from 'swagger-jsdoc';

const options: Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Hotel Property Management System API',
      version: '1.0.0',
      description: 'Comprehensive API documentation for Hotel PMS backend system',
      contact: {
        name: 'API Support',
        email: 'support@hotel-pms.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3002',
        description: 'Development server'
      },
      {
        url: 'https://api.hotel-pms.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for API authentication'
        }
      },
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Indicates if the request was successful'
            },
            message: {
              type: 'string',
              description: 'Response message'
            },
            data: {
              type: 'object',
              description: 'Response data'
            },
            error: {
              type: 'string',
              description: 'Error message (only present when success is false)'
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Response timestamp'
            }
          }
        },
        ValidationError: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              example: 'Validation failed'
            },
            timestamp: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        UnauthorizedError: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              example: 'Unauthorized access'
            },
            timestamp: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        NotFoundError: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              example: 'Resource not found'
            },
            timestamp: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'User unique identifier'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address'
            },
            fullName: {
              type: 'string',
              description: 'User full name'
            },
            role: {
              type: 'string',
              enum: ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPER'],
              description: 'User role in the system'
            },
            hotelId: {
              type: 'string',
              description: 'Associated hotel ID'
            },
            isActive: {
              type: 'boolean',
              description: 'Whether the user account is active'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address'
            },
            password: {
              type: 'string',
              minLength: 6,
              description: 'User password'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: {
              $ref: '#/components/schemas/User'
            },
            accessToken: {
              type: 'string',
              description: 'JWT access token'
            },
            refreshToken: {
              type: 'string',
              description: 'JWT refresh token'
            }
          }
        },
        Room: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Room unique identifier'
            },
            number: {
              type: 'string',
              description: 'Room number'
            },
            name: {
              type: 'string',
              description: 'Room name or title'
            },
            category: {
              type: 'string',
              enum: ['STANDARD', 'SUPERIOR', 'SUITE', 'CHALET', 'APARTMENT'],
              description: 'Room category'
            },
            maxOccupancy: {
              type: 'integer',
              minimum: 1,
              description: 'Maximum number of guests'
            },
            description: {
              type: 'string',
              description: 'Room description'
            },
            amenities: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'List of room amenities'
            },
            status: {
              type: 'string',
              enum: ['AVAILABLE', 'OCCUPIED', 'OUT_OF_ORDER', 'MAINTENANCE', 'DIRTY'],
              description: 'Current room status'
            },
            isActive: {
              type: 'boolean',
              description: 'Whether the room is active'
            },
            hotelId: {
              type: 'string',
              description: 'Associated hotel ID'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        CreateRoomRequest: {
          type: 'object',
          required: ['number', 'category', 'maxOccupancy'],
          properties: {
            number: {
              type: 'string',
              description: 'Room number'
            },
            name: {
              type: 'string',
              description: 'Room name or title'
            },
            category: {
              type: 'string',
              enum: ['STANDARD', 'SUPERIOR', 'SUITE', 'CHALET', 'APARTMENT'],
              description: 'Room category'
            },
            maxOccupancy: {
              type: 'integer',
              minimum: 1,
              description: 'Maximum number of guests'
            },
            description: {
              type: 'string',
              description: 'Room description'
            },
            amenities: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'List of room amenities'
            }
          }
        },
        Guest: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Guest unique identifier'
            },
            fullName: {
              type: 'string',
              description: 'Guest full name'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Guest email address'
            },
            cpf: {
              type: 'string',
              description: 'Brazilian CPF document'
            },
            rg: {
              type: 'string',
              description: 'Brazilian RG document'
            },
            passport: {
              type: 'string',
              description: 'Passport number'
            },
            birthDate: {
              type: 'string',
              format: 'date',
              description: 'Guest birth date'
            },
            gender: {
              type: 'string',
              enum: ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'],
              description: 'Guest gender'
            },
            phone: {
              type: 'string',
              description: 'Guest phone number'
            },
            address: {
              type: 'string',
              description: 'Guest address'
            },
            preferences: {
              type: 'object',
              description: 'Guest preferences and special requests'
            },
            notes: {
              type: 'string',
              description: 'Additional notes about the guest'
            },
            hotelId: {
              type: 'string',
              description: 'Associated hotel ID'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: [
    './src/routes/*.ts',
    './src/controllers/*.ts'
  ]
};

const specs = swaggerJsdoc(options);

export default specs;