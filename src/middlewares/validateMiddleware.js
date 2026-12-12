import { validationResult } from 'express-validator';
import ApiError from '../utils/apiError.js';

export const handleValidationErrors = (req, res, next) => {
    const result = validationResult(req);

    if (result.isEmpty()) {
        return next();
    }

    const details = result.array().map((error) => ({
        field: error.path ?? error.param ?? 'request',
        message: error.msg,
        location: error.location
    }));

    return next(ApiError.unprocessable('Validation failed', 'VALIDATION_ERROR', details));
};

export const validate = (validations = []) => {
    if (!Array.isArray(validations) || validations.length === 0) {
        throw new TypeError('validate requires a non-empty array of validation chains');
    }

    if (validations.some((validation) => typeof validation !== 'function')) {
        throw new TypeError('Each validation must be an express-validator middleware');
    }

    return [...validations, handleValidationErrors];
};

export const validateRequest = validate;

export default validate;