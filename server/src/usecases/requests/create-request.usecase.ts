// UseCase - Create Oracle Request
import type { CreateRequestPort, CreateRequestInput, CreateRequestOutput } from '../../ports/requests/create-request.port.js';
import type { RequestRepository } from '../../repositories/request.repository.js';
import { Errors } from '../../lib/errors.js';
import { randomUUID } from 'crypto';

export class CreateRequestUseCase implements CreateRequestPort {
  constructor(private readonly requestRepo: RequestRepository) {}

  async execute(input: CreateRequestInput): Promise<CreateRequestOutput> {
    const { type, content, options, requiredResponses = 1, deadline } = input;

    // Validation
    if (!type || !content) {
      throw Errors.validation('type and content are required');
    }

    if (!['approval', 'choice', 'text'].includes(type)) {
      throw Errors.validation('type must be approval, choice, or text');
    }

    if (type === 'choice' && (!options || !Array.isArray(options) || options.length < 2)) {
      throw Errors.validation('choice type requires options array with at least 2 items');
    }

    const id = randomUUID();
    const now = new Date();

    await this.requestRepo.create({
      id,
      type,
      content,
      options: options || null,
      requiredResponses,
      deadline: deadline || null,
      status: 'open',
      createdAt: now,
    });

    return { id, status: 'created' };
  }
}
