// Application error with an HTTP status and a stable machine-readable code.
// Throw it anywhere and the error middleware can convert it to a JSON response.

export class ApiError extends Error {
    constructor(statusCode, message = 'An unexpected error occurred', code = 'ERROR', details) {
        super(message);

        if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
            throw new TypeError('ApiError statusCode must be an integer between 400 and 599');
        }

        this.name = 'ApiError';
        this.statusCode = statusCode;
        // Backward-compatible alias for callers that use statuscode.
        this.statuscode = statusCode;
        this.code = code || 'ERROR';
        this.details = details;
        this.isOperational = true;

        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, this.constructor);
        }
    }

    static badRequest(message = 'Bad request', code = 'BAD_REQUEST', details) {
        return new ApiError(400, message, code, details);
    }

    static unauthorized(message = 'Authentication required', code = 'UNAUTHORIZED', details) {
        return new ApiError(401, message, code, details);
    }

    static forbidden(message = 'You do not have permission to perform this action', code = 'FORBIDDEN', details) {
        return new ApiError(403, message, code, details);
    }

    static notFound(message = 'Resource not found', code = 'NOT_FOUND', details) {
        return new ApiError(404, message, code, details);
    }

    static conflict(message = 'Conflict', code = 'CONFLICT', details) {
        return new ApiError(409, message, code, details);
    }

    static unprocessable(message = 'Unprocessable entity', code = 'UNPROCESSABLE_ENTITY', details) {
        return new ApiError(422, message, code, details);
    }

    static internal(message = 'Internal server error', code = 'INTERNAL_ERROR', details) {
        return new ApiError(500, message, code, details);
    }
}

export default ApiError;
