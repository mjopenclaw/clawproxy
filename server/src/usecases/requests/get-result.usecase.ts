// UseCase - Get Request Result (for polling)
import type { GetResultPort, GetResultInput, GetResultOutput } from '../../ports/requests/get-result.port.js';
import type { RequestRepository } from '../../repositories/request.repository.js';
import type { ResponseRepository } from '../../repositories/response.repository.js';
import { Errors } from '../../lib/errors.js';

export class GetResultUseCase implements GetResultPort {
  constructor(
    private readonly requestRepo: RequestRepository,
    private readonly responseRepo: ResponseRepository
  ) {}

  async execute(input: GetResultInput): Promise<GetResultOutput> {
    const request = await this.requestRepo.findById(input.id);

    if (!request) {
      throw Errors.notFound('Request');
    }

    const responseCount = await this.responseRepo.countByRequestId(input.id);

    return {
      id: request.id,
      status: request.status,
      finalAnswer: request.finalAnswer,
      responseCount,
      requiredResponses: request.requiredResponses,
    };
  }
}
