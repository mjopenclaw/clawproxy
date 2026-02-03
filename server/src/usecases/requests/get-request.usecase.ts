// UseCase - Get Oracle Request
import type { GetRequestPort, GetRequestInput, GetRequestOutput } from '../../ports/requests/get-request.port.js';
import type { RequestRepository } from '../../repositories/request.repository.js';
import type { ResponseRepository } from '../../repositories/response.repository.js';
import { Errors } from '../../lib/errors.js';

export class GetRequestUseCase implements GetRequestPort {
  constructor(
    private readonly requestRepo: RequestRepository,
    private readonly responseRepo: ResponseRepository
  ) {}

  async execute(input: GetRequestInput): Promise<GetRequestOutput> {
    const request = await this.requestRepo.findById(input.id);

    if (!request) {
      throw Errors.notFound('Request');
    }

    const responses = await this.responseRepo.findByRequestId(input.id);

    return { ...request, responses };
  }
}
