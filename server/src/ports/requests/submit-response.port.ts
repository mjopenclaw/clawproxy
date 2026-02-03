// Port Interface - Submit Response to Oracle Request

export interface SubmitResponsePort {
  execute(input: SubmitResponseInput): Promise<SubmitResponseOutput>;
}

export interface SubmitResponseInput {
  requestId: string;
  answer: string;
}

export interface SubmitResponseOutput {
  id: string;
  status: 'submitted';
  consensus: boolean;
  finalAnswer?: string;
}
