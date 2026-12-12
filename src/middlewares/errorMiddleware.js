import ApiError from '../utils/apiError.js';

export const notFoundMiddleware = (req, res, next) => {
    next(ApiError.notFound(`Route not found: ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
};

export const errorMiddleware = (err, req, res, next) => {
    let error = err;

    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        error = ApiError.badRequest('Request body contains invalid JSON', 'INVALID_JSON');
    } else if (error?.name === 'CastError') {
        error = ApiError.badRequest('Invalid resource identifier', 'INVALID_IDENTIFIER');
    } else if (error?.name === 'ValidationError') {
        const details = Object.values(error.errors ?? {}).map((item) => ({
            field: item.path,
            message: item.message
        }));
        error = ApiError.unprocessable('Validation failed', 'VALIDATION_ERROR', details);
    } else if (error?.code === 11000) {
        const fields = Object.keys(error.keyValue ?? {});
        error = ApiError.conflict(
            'A record with that value already exists',
            'DUPLICATE_RESOURCE',
            fields.map((field) => ({ field, message: `${field} must be unique` }))
        );
    } else if (!error?.statusCode) {
        error = ApiError.internal(
            process.env.NODE_ENV === 'production'
                ? 'Internal server error'
                : (error?.message || 'Internal server error')
        );
    }

    const response = {
        success: false,
        message: error.message,
        code: error.code || 'ERROR'
    };

    if (error.details) {
        response.details = error.details;
    }

    res.status(error.statusCode || 500).json(response);
};

export { notFoundMiddleware as notFound };
export { errorMiddleware as errorHandler };
export default errorMiddleware;