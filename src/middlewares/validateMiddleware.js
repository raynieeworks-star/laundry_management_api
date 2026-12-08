import { validationResult } from 'express-validator';
import ApiError from '../utils/apiError.js';

export const validate = (req, res, next) => {
    const result = validationResult(req);

    if (result.isEmpty()) {
        return next();
    }

    const details = result.array({ onlyFirstError: true }).map((error) => ({
        field: error.path ?? error.param ?? 'unknown',
        message: error.msg ?? 'Invalid value',
        location: error.location ?? 'body'
    }));

    return next(
        ApiError.badRequest(
            'Validation failed',
            'VALIDATION_ERROR',
            details
        )
    );
};

export const validateRequest = validate;

export default validate;