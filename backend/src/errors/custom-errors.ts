/**
 * Custom Error Classes following Clean Code principles
 * Each error type has a specific purpose and clear naming
 */

export abstract class BaseError extends Error {
  abstract readonly statusCode: number;
  abstract readonly isOperational: boolean;

  constructor(message: string, public readonly context?: Record<string, any>) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this);
  }
}

// Authentication & Authorization Errors
export class AuthenticationError extends BaseError {
  readonly statusCode = 401;
  readonly isOperational = true;

  constructor(message: string = 'Authentication failed', context?: Record<string, any>) {
    super(message, context);
  }
}

export class AuthorizationError extends BaseError {
  readonly statusCode = 403;
  readonly isOperational = true;

  constructor(message: string = 'Access denied', context?: Record<string, any>) {
    super(message, context);
  }
}

// Validation Errors
export class ValidationError extends BaseError {
  readonly statusCode = 400;
  readonly isOperational = true;

  constructor(message: string, public readonly field?: string, context?: Record<string, any>) {
    super(message, context);
  }
}

// Resource Errors
export class NotFoundError extends BaseError {
  readonly statusCode = 404;
  readonly isOperational = true;

  constructor(resource: string, identifier?: string, context?: Record<string, any>) {
    const message = identifier 
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`;
    super(message, context);
  }
}

export class ConflictError extends BaseError {
  readonly statusCode = 409;
  readonly isOperational = true;

  constructor(message: string, context?: Record<string, any>) {
    super(message, context);
  }
}

// Business Logic Errors
export class BusinessRuleError extends BaseError {
  readonly statusCode = 422;
  readonly isOperational = true;

  constructor(rule: string, context?: Record<string, any>) {
    super(`Business rule violation: ${rule}`, context);
  }
}

export class RoomNotAvailableError extends BusinessRuleError {
  constructor(roomNumber: string, dates: { checkIn: Date; checkOut: Date }) {
    super(`Room ${roomNumber} is not available for the selected dates`, { roomNumber, dates });
  }
}

export class InsufficientFundsError extends BusinessRuleError {
  constructor(required: number, available: number) {
    super(`Insufficient funds: required ${required}, available ${available}`, { required, available });
  }
}

// System Errors
export class DatabaseError extends BaseError {
  readonly statusCode = 500;
  readonly isOperational = false;

  constructor(message: string, context?: Record<string, any>) {
    super(`Database error: ${message}`, context);
  }
}

export class ExternalServiceError extends BaseError {
  readonly statusCode = 502;
  readonly isOperational = true;

  constructor(service: string, message: string, context?: Record<string, any>) {
    super(`External service error (${service}): ${message}`, context);
  }
}

// Error Factory
export class ErrorFactory {
  static createValidationError(field: string, message: string): ValidationError {
    return new ValidationError(message, field);
  }

  static createNotFoundError(resource: string, id?: string): NotFoundError {
    return new NotFoundError(resource, id);
  }

  static createBusinessRuleError(rule: string): BusinessRuleError {
    return new BusinessRuleError(rule);
  }

  static createAuthenticationError(message?: string): AuthenticationError {
    return new AuthenticationError(message);
  }
}