const httpStatuses = require('../constants/http-statuses');

class ApiError extends Error {
  constructor({ httpStatus, code, message }) {
    super(message);
    this.httpStatus = httpStatus;
    this.code = code;
    this.message = message;
  }
}

class BadRequest extends ApiError {
  constructor(message) {
    super({
      httpStatus: httpStatuses.BAD_REQUEST,
      code: 'BAD_REQUEST',
      message: message ?? 'Malformed request syntax',
    });
  }
}

class NotFound extends ApiError {
  constructor(message) {
    super({
      httpStatus: httpStatuses.NOT_FOUND,
      code: 'NOT_FOUND',
      message: message ?? "The requested entity is unavailable or doesn't exist",
    });
  }
}

class InternalError extends ApiError {
  constructor(message) {
    super({
      httpStatus: httpStatuses.INTERNAL_ERROR,
      code: 'INTERNAL_ERROR',
      message: message ?? 'Internal unexpected server error',
    });
  }
}


module.exports = {
  ApiError,
  BadRequest,
  NotFound,
  InternalError,
};
