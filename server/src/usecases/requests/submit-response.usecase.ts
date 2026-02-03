// UseCase - Submit Response to Oracle Request
import type { SubmitResponsePort, SubmitResponseInput, SubmitResponseOutput } from '../../ports/requests/submit-response.port.js';
import type { RequestRepository } from '../../repositories/request.repository.js';
import type { ResponseRepository } from '../../repositories/response.repository.js';
import { Errors } from '../../lib/errors.js';
import { isRequestOpen, validateAnswer, checkConsensus } from '../../domain/request.js';
import { randomUUID } from 'crypto';

export class SubmitResponseUseCase implements SubmitResponsePort {
  constructor(
    private readonly requestRepo: RequestRepository,
    private readonly responseRepo: ResponseRepository
  ) {}

  async execute(input: SubmitResponseInput): Promise<SubmitResponseOutput> {
    const { requestId, answer } = input;

    if (!answer) {
      throw Errors.validation('answer is required');
    }

    const request = await this.requestRepo.findById(requestId);

    if (!request) {
      throw Errors.notFound('Request');
    }

    if (!isRequestOpen(request)) {
      throw Errors.badRequest('Request is already closed');
    }

    // Validate answer based on type
    const validation = validateAnswer(request, answer);
    if (!validation.valid) {
      throw Errors.validation(validation.error!);
    }

    // Normalize answer for approval type
    const normalizedAnswer = request.type === 'approval' ? answer.toLowerCase() : answer;

    const responseId = randomUUID();
    const now = new Date();

    await this.responseRepo.create({
      id: responseId,
      requestId,
      answer: normalizedAnswer,
      respondedAt: now,
    });

    // Check consensus
    const allResponses = await this.responseRepo.findByRequestId(requestId);

    if (allResponses.length >= request.requiredResponses) {
      const consensus = checkConsensus(allResponses.map(r => r.answer));
      if (consensus) {
        await this.requestRepo.updateStatus(requestId, 'closed', consensus);
        return { id: responseId, status: 'submitted', consensus: true, finalAnswer: consensus };
      }
    }

    return { id: responseId, status: 'submitted', consensus: false };
  }
}
