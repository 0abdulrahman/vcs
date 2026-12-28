export interface ErrorResponse {
  status: false;
  code: number;
  message: string;
}

export interface SuccessResponse<T> {
  status: true;
  code: number;
  payload: T;
}

export type ApiResponse<T> = ErrorResponse | SuccessResponse<T>;
