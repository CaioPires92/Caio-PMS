import { CreateGuestData } from '../types';
import { IGuestRepository } from '../interfaces/repositories.interface';
import { GuestRepository } from '../repositories/guest.repository';
import { GuestValidator } from '../validators/guest.validator';
import { ValidationError, NotFoundError, BusinessRuleError, DatabaseError } from '../errors/custom-errors';

export class GuestService {
  private guestRepository: IGuestRepository;

  constructor(guestRepository?: IGuestRepository) {
    this.guestRepository = guestRepository || new GuestRepository();
  }
  async getAllGuests(hotelId: string, search?: string, limit = 50, offset = 0) {
    // Validate search parameters
    GuestValidator.validateSearchParameters(search, limit, offset);

    return await this.guestRepository.findAll(hotelId, search, limit, offset);
  }

  async getGuestById(id: string) {
    if (!id) {
      throw new ValidationError('Guest ID is required');
    }

    return await this.guestRepository.findById(id);
  }

  async createGuest(data: CreateGuestData) {
    // Validate guest data
    GuestValidator.validateCreateGuestData(data);

    // Check for duplicates
    await this.checkForDuplicates(data);

    return await this.guestRepository.create(data);
  }

  async updateGuest(id: string, data: Partial<CreateGuestData>) {
    // Validate update data
    GuestValidator.validateUpdateGuestData(data);

    // Check if guest exists
    const existingGuest = await this.guestRepository.findById(id);

    // Check for conflicts with other guests
    await this.checkForUpdateConflicts(id, data, existingGuest);

    return await this.guestRepository.update(id, data);
  }

  async deleteGuest(id: string) {
    if (!id) {
      throw new ValidationError('Guest ID is required');
    }

    // Check if guest exists
    await this.guestRepository.findById(id);

    // Check business rules before deletion
    await this.validateGuestDeletion(id);

    await this.guestRepository.delete(id);
    
    return { message: 'Guest deleted successfully' };
  }

  // Private helper methods following Single Responsibility Principle
  private async checkForDuplicates(data: CreateGuestData): Promise<void> {
    if (data.email) {
      const existingByEmail = await this.guestRepository.findByEmail(data.email);
      if (existingByEmail) {
        throw new BusinessRuleError('Guest with this email already exists');
      }
    }

    if (data.cpf) {
      const existingByCPF = await this.guestRepository.findByCPF(data.cpf);
      if (existingByCPF) {
        throw new BusinessRuleError('Guest with this CPF already exists');
      }
    }
  }

  private async checkForUpdateConflicts(id: string, data: Partial<CreateGuestData>, existingGuest: any): Promise<void> {
    if (data.email && data.email !== existingGuest.email) {
      const emailConflict = await this.guestRepository.findByEmail(data.email);
      if (emailConflict && emailConflict.id !== id) {
        throw new BusinessRuleError('Guest with this email already exists');
      }
    }

    if (data.cpf && data.cpf !== existingGuest.cpf) {
      const cpfConflict = await this.guestRepository.findByCPF(data.cpf);
      if (cpfConflict && cpfConflict.id !== id) {
        throw new BusinessRuleError('Guest with this CPF already exists');
      }
    }
  }

  private async validateGuestDeletion(id: string): Promise<void> {
    // This would need a reservation repository to check active reservations
    // For now, we'll assume this validation is implemented
    // In a real implementation, you would inject IReservationRepository
  }

  async getGuestHistory(id: string) {
    try {
      const history = await this.guestRepository.getGuestHistory(id);
      
      if (!history) {
        throw new NotFoundError('Guest not found');
      }

      return history;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(`Failed to get guest history: ${error}`);
    }
  }

  async searchGuests(query: string, limit: number = 50): Promise<any> {
    try {
      const guests = await this.guestRepository.searchGuests(query, limit);
      return guests;
    } catch (error) {
      throw new DatabaseError(`Failed to search guests: ${error}`);
    }
  }
}