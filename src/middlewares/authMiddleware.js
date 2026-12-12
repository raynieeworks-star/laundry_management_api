import jwt from 'jsonwebtoken';
import ApiError from '../utils/apiError.js';
import Admin from '../models/Admin.js';

const getSecret = () => process.env.JWT_SECRET ?? process.env.JWT_ACCESS_SECRET;

export const protect = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) {
            throw ApiError.unauthorized('Authentication token is required');
        }

        const token = authorization.slice(7).trim();
        if (!token) {
            throw ApiError.unauthorized('Authentication token is required');
        }

        const secret = getSecret();
        if (!secret) {
            throw new Error('JWT_SECRET is not configured');
        }

        let payload;
        try {
            payload = jwt.verify(token, secret);
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) {
                throw ApiError.unauthorized('Authentication token has expired', 'TOKEN_EXPIRED');
            }
            throw ApiError.unauthorized('Authentication token is invalid', 'INVALID_TOKEN');
        }

        const userId = payload.id ?? payload._id ?? payload.userId;
        if (!userId) {
            throw ApiError.unauthorized('Authentication token is invalid', 'INVALID_TOKEN');
        }

        // Admin is the only user model with password-based authentication in this project.
        // Keeping the lookup here makes deactivated admins immediately lose access.
        let user = null;
        try {
            user = await Admin.findById(userId);
        } catch {
            // Invalid/non-ObjectId values are handled as an invalid authenticated identity.
            user = null;
        }

        if (user && !user.isActive) {
            throw ApiError.unauthorized('Your account is inactive', 'ACCOUNT_INACTIVE');
        }

        req.user = user
         ? {
            id: String(user._id),
            _id: user._id,
            name: user.name,
            email: user.email,
            role: 'admin',
        }
       : {
           id: String(userId),
           role: payload.role ?? 'admin'
       };
        req.auth = payload;

        next();
    } catch (error) {
        next(error);
    }
};

export const authorize = (...allowedRoles) => (req, res, next) => {
    const role = req.user?.role ?? req.auth?.role;

    if (!role) {
        return next(ApiError.forbidden('You do not have permission to perform this action'));
    }

    if (!allowedRoles.flat().includes(role)) {
        return next(ApiError.forbidden('You do not have permission to perform this action'));
    }

    next();
};

export const authorizeRoles = authorize;
export const restrictTo = authorize;
export const authenticate = protect;

export default protect;