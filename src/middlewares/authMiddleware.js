import jwt from 'jsonwebtoken';
import ApiError from '../utils/apiError.js';

const getToken = (authorization) => {
    if (typeof authorization !== 'string') {
        return null;
    }

    const match = authorization.match(/^Bearer\s+(.+)$/i);
    return match ? match[1].trim() : null;
};

const getUserId = (payload) => payload?.id ?? payload?.userId ?? payload?.sub ?? payload?._id;

export const protect = async (req, res, next) => {
    try {
        const header =
            req.get?.('Authorization') ??
            req.headers?.authorization ??
            req.headers?.Authorization;
        const token = getToken(header);

        if (!token) {
            throw ApiError.unauthorized('Authentication token is required', 'TOKEN_REQUIRED');
        }

        const secret = process.env.JWT_SECRET ?? process.env.JWT_ACCESS_SECRET;
        if (!secret) {
            throw ApiError.internal(
                'Server authentication configuration is missing',
                'AUTH_CONFIGURATION_ERROR'
            );
        }

        let payload;
        try {
            payload = jwt.verify(token, secret);
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) {
                throw ApiError.unauthorized('Authentication token has expired', 'TOKEN_EXPIRED');
            }
            if (error instanceof jwt.JsonWebTokenError) {
                throw ApiError.unauthorized('Authentication token is invalid', 'TOKEN_INVALID');
            }
            throw error;
        }

        const userId = getUserId(payload);
        if (!userId) {
            throw ApiError.unauthorized('Authentication token is invalid', 'TOKEN_INVALID');
        }

        // Supports the Admin model once it is implemented, while remaining usable
        // for token-based authentication in the meantime.
        let user = payload;
        const adminModule = await import('../models/Admin.js');
        const Admin = adminModule.default;

        if (Admin && typeof Admin.findById === 'function') {
            const foundUser = await Admin.findById(userId).select('-password');
            if (!foundUser) {
                throw ApiError.unauthorized(
                    'User associated with this token no longer exists',
                    'USER_NOT_FOUND'
                );
            }
            user = foundUser;
        }

        req.user = user;
        req.auth = payload;
        return next();
    } catch (error) {
        return next(error);
    }
};

export const authorize = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        return next(ApiError.unauthorized('Authentication required', 'UNAUTHORIZED'));
    }

    const roles = Array.isArray(allowedRoles[0]) ? allowedRoles[0] : allowedRoles;
    if (roles.length === 0) {
        return next();
    }

    const role = req.user.role ?? req.auth?.role;
    if (!role || !roles.map(String).includes(String(role))) {
        return next(ApiError.forbidden('You do not have permission to perform this action', 'FORBIDDEN'));
    }

    return next();
};

export const authenticate = protect;
export const isAuthenticated = protect;
export const restrictTo = authorize;
export const requireRole = authorize;

export default protect;