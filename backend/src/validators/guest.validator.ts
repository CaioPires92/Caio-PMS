/**
 * Guest Validators following Single Responsibility Principle
 */

import { ValidationError } from '../errors/custom-errors';
import { CreateGuestData } from '../types';

export class GuestValidator {
  static validateCreateGuestData(data: CreateGuestData): void {
    this.validateRequiredFields(data);
    this.validateOptionalFields(data);
  }

  static validateUpdateGuestData(data: Partial<CreateGuestData>): void {
    if (Object.keys(data).length === 0) {
      throw new ValidationError('At least one field must be provided for update');
    }
    this.validateOptionalFields(data);
  }

  private static validateRequiredFields(data: CreateGuestData): void {
    if (!data.fullName || data.fullName.trim().length === 0) {
      throw new ValidationError('Full name is required', 'fullName');
    }

    if (data.fullName.length < 2) {
      throw new ValidationError('Full name must be at least 2 characters long', 'fullName');
    }
  }

  private static validateOptionalFields(data: Partial<CreateGuestData>): void {
    if (data.email) {
      this.validateEmail(data.email);
    }

    if (data.cpf) {
      this.validateCPF(data.cpf);
    }

    if (data.phone) {
      this.validatePhone(data.phone);
    }

    if (data.birthDate) {
      this.validateBirthDate(data.birthDate);
    }
  }

  private static validateEmail(email: string): void {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ValidationError('Invalid email format', 'email');
    }
  }

  private static validateCPF(cpf: string): void {
    // Remove non-numeric characters
    const cleanCPF = cpf.replace(/\D/g, '');
    
    if (cleanCPF.length !== 11) {
      throw new ValidationError('CPF must have 11 digits', 'cpf');
    }

    // Check if all digits are the same
    if (/^(\d)\1{10}$/.test(cleanCPF)) {
      throw new ValidationError('Invalid CPF format', 'cpf');
    }
  }

  private static validatePhone(phone: string): void {
    // Remove non-numeric characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (cleanPhone.length < 10 || cleanPhone.length > 11) {
      throw new ValidationError('Phone must have 10 or 11 digits', 'phone');
    }
  }

  private static validateBirthDate(birthDate: Date): void {
    const today = new Date();
    const birth = new Date(birthDate);
    
    if (birth > today) {
      throw new ValidationError('Birth date cannot be in the future', 'birthDate');
    }

    const age = today.getFullYear() - birth.getFullYear();
    if (age > 150) {
      throw new ValidationError('Invalid birth date', 'birthDate');
    }
  }

  static validateSearchParameters(search?: string, limit?: number, offset?: number): void {
    if (limit !== undefined) {
      if (limit < 1 || limit > 100) {
        throw new ValidationError('Limit must be between 1 and 100', 'limit');
      }
    }

    if (offset !== undefined) {
      if (offset < 0) {
        throw new ValidationError('Offset must be non-negative', 'offset');
      }
    }
  }
}