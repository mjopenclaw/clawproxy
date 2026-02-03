// DI Container
import type { RequestRepository } from './repositories/request.repository.js';
import type { ResponseRepository } from './repositories/response.repository.js';
import { DrizzleRequestRepository, DrizzleResponseRepository } from './repositories/drizzle/index.js';

import type { CreateRequestPort } from './ports/requests/create-request.port.js';
import type { ListRequestsPort } from './ports/requests/list-requests.port.js';
import type { GetRequestPort } from './ports/requests/get-request.port.js';
import type { SubmitResponsePort } from './ports/requests/submit-response.port.js';
import type { GetResultPort } from './ports/requests/get-result.port.js';

import { CreateRequestUseCase } from './usecases/requests/create-request.usecase.js';
import { ListRequestsUseCase } from './usecases/requests/list-requests.usecase.js';
import { GetRequestUseCase } from './usecases/requests/get-request.usecase.js';
import { SubmitResponseUseCase } from './usecases/requests/submit-response.usecase.js';
import { GetResultUseCase } from './usecases/requests/get-result.usecase.js';

// Repositories
const requestRepository: RequestRepository = new DrizzleRequestRepository();
const responseRepository: ResponseRepository = new DrizzleResponseRepository();

// UseCases (Ports)
export const createRequest: CreateRequestPort = new CreateRequestUseCase(requestRepository);
export const listRequests: ListRequestsPort = new ListRequestsUseCase(requestRepository);
export const getRequest: GetRequestPort = new GetRequestUseCase(requestRepository, responseRepository);
export const submitResponse: SubmitResponsePort = new SubmitResponseUseCase(requestRepository, responseRepository);
export const getResult: GetResultPort = new GetResultUseCase(requestRepository, responseRepository);

// Container export
export const container = {
  requests: {
    create: createRequest,
    list: listRequests,
    get: getRequest,
    submitResponse,
    getResult,
  },
};
