// UseCase - List Oracle Requests
import type { ListRequestsPort, ListRequestsInput, ListRequestsOutput } from '../../ports/requests/list-requests.port.js';
import type { RequestRepository } from '../../repositories/request.repository.js';

export class ListRequestsUseCase implements ListRequestsPort {
  constructor(private readonly requestRepo: RequestRepository) {}

  async execute(input?: ListRequestsInput): Promise<ListRequestsOutput> {
    const statusFilter = input?.statusFilter ?? 'open';
    return this.requestRepo.findByStatus(statusFilter);
  }
}
