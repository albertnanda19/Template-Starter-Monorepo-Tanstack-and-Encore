export type ApiResponse<T = null> = {
  status: number;
  message: string;
  data: T;
};

export type ApiSuccess<T = null> = ApiResponse<T> & {
  status: 200 | 201 | 204;
};

export type ApiError = ApiResponse<null> & {
  status: 400 | 401 | 403 | 404 | 422 | 500;
};
