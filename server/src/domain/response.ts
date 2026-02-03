// Domain Entity - Response
// 외부 의존성 없는 순수 비즈니스 모델

export interface OracleResponse {
  id: string;
  requestId: string;
  answer: string;
  respondedAt: Date;
}

export interface NewOracleResponse {
  id: string;
  requestId: string;
  answer: string;
  respondedAt: Date;
}
