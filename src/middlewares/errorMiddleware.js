import ApiError from '../utils/apiError.js';

const formatDetails = (details) => {
    if (details === undefined || details === null) {
        return undefined;
    }
    return details;
};

const normalizeError = (error) => {
    if (error instanceof ApiError) {
        return error;
    }

    if (error?.name === 'CastError') {
        return ApiError.badRequest(
            `Invalid ${error.path ?? 'resource'} value`,
            'INVALID_RESOURCE_ID',
            { field: error.path, value: error.value }
        );
    }

    if (error?.code === 11000) {
        const fields = Object.keys(error.keyValue ?? error.keyPattern ?? {});
        const field = fields[0] ?? 'field';
        const value = error.keyValue?.[field];

        return ApiError.conflict(
            `${field} already exists`,
            'DUPLICATE_FIELD',
            value === undefined ? { field } : { field, value }
        );
    }

    if (error?.name === 'ValidationError') {
        const details = Object.values(error.errors ?? {}).map((item) => ({
            field: item.path,
            message: item.message,
            value: item.value
        }));

        return ApiError.badRequest(
            'Validation failed',
            'VALIDATION_ERROR',
            details
        );
    }

    if (error?.name === 'TokenExpiredError') {
        return ApiError.unauthorized(
            'Authentication token has expired',
            'TOKEN_EXPIRED'
        );
    }

    if (error?.name === 'JsonWebTokenError') {
        return ApiError.unauthorized(
            'Authentication token is invalid',
            'TOKEN_INVALID'
        );
    }

    if (error?.type === 'entity.parse.failed') {
        return ApiError.badRequest(
            'Request body contains invalid JSON',
            'INVALID_JSON'
        );
    }

    if (Array.isArray(error?.errors)) {
        const details = error.errors.map((item) => ({
            field: item.path,
            message: item.msg ?? item.message
        }));

        return ApiError.badRequest(
            'Validation failed',
            'VALIDATION_ERROR',
            details
        );
    }

    const statusCode =
        Number.isInteger(error?.statusCode) && error.statusCode >= 400 && error.statusCode <= 599
            ? error.statusCode
            : Number.isInteger(error?.status) && error.status >= 400 && error.status <= 599
                ? error.status
                : 500;

    if (statusCode >= 400 && statusCode <= 599) {
        const safeMessage =
            statusCode >= 500 && process.env.NODE_ENV === 'production'
                ? 'An unexpected server error occurred'
                : error?.message || (statusCode >= 500 ? 'An unexpected server error occurred' : 'Request failed');

        return new ApiError(
            statusCode,
            safeMessage,
            error?.code && typeof error.code === 'string' ? error.code : 'REQUEST_ERROR',
            formatDetails(error?.details)
        );
    }
 
    return ApiError.internal();
};

export const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const normalized = normalizeError(error);
    const payload = {
        success: false,
        message: normalized.message,
        code: normalized.code
    };

    if (normalized.details !== undefined) {
        payload.details = normalized.details;
    }

    if (process.env.NODE_ENV !== 'production' && normalized.statusCode >= 500) {
        payload.stack = normalized.stack;
    }

    res.status(normalized.statusCode).json(payload);
};

export const notFoundHandler = (req, res, next) => {
    if (res.headersSent) {
        return next();
    }

    return res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.originalUrl} not found`,
        code: 'ROUTE_NOT_FOUND'
    });
};

export const errorMiddleware = errorHandler;
export const routeNotFoundHandler = notFoundHandler;

export default errorHandler;