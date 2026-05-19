export class ApiError extends Error {
  constructor(statusCode, message, errorCode = 'INTERNAL_ERROR', data = null) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.success = false;
    this.data = data;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, errorCode = 'BAD_REQUEST', data = null) {
    return new ApiError(400, message, errorCode, data);
  }

  static unauthorized(message = 'Unauthorized', errorCode = 'UNAUTHORIZED', data = null) {
    return new ApiError(401, message, errorCode, data);
  }

  static forbidden(message = 'Forbidden', errorCode = 'FORBIDDEN', data = null) {
    return new ApiError(403, message, errorCode, data);
  }

  static notFound(message = 'Not Found', errorCode = 'NOT_FOUND', data = null) {
    return new ApiError(404, message, errorCode, data);
  }

  static conflict(message, errorCode = 'CONFLICT', data = null) {
    return new ApiError(409, message, errorCode, data);
  }

  static internal(message = 'Internal Server Error', errorCode = 'INTERNAL_ERROR', data = null) {
    return new ApiError(500, message, errorCode, data);
  }
}
