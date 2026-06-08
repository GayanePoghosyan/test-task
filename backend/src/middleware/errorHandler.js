const { ApiError, InternalError, NotFound } = require('../errors/api-errors');

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function notFound(req, res, next) {
  next(new NotFound('Route Not Found'));
}

function handleError(err, req, res, next) {
  const apiError = err instanceof ApiError ? err : new InternalError(err.message);

  res.status(apiError.httpStatus).json({
    code: apiError.code,
    message: apiError.message,
  });
}

module.exports = { asyncHandler, notFound, handleError };
