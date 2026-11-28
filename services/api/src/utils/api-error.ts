type ApiErrorOptions = {
  message: string;
  statusCode?: number;
  details?: unknown;
  code?: string;
};

export class ApiError extends Error {
  readonly statusCode: number;
  readonly details?: unknown;
  readonly code?: string;

  constructor({ message, statusCode = 500, details, code }: ApiErrorOptions) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
    this.code = code;
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  static badRequest(message: string, details?: unknown, code?: string) {
    return new ApiError({ message, statusCode: 400, details, code });
  }
  static unauthorized(message = "Unauthorized", code?: string) {
    return new ApiError({ message, statusCode: 401, code });
  }
  static forbidden(message = "Forbidden", code?: string) {
    return new ApiError({ message, statusCode: 403, code });
  }
  static notFound(message = "Not found", code?: string) {
    return new ApiError({ message, statusCode: 404, code });
  }
  static conflict(message = "Conflict", details?: unknown, code?: string) {
    return new ApiError({ message, statusCode: 409, details, code });
  }
  static internal(message = "Internal server error", code?: string) {
    return new ApiError({ message, statusCode: 500, code });
  }
}
