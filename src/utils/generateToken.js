import jwt from 'jsonwebtoken';

const getUserId = (user) => {
    if (typeof user === 'string' || typeof user === 'number') {
        return String(user);
    }

    return user?.id ?? user?._id ?? user?.userId;
};

export const generateToken = (user, options = {}) => {
    if (options === null || typeof options !== 'object' || Array.isArray(options)) {
        throw new TypeError('Token options must be an object');
    }

    if (!user) {
        throw new TypeError('A user is required to generate a JWT');
    }

    const userId = getUserId(user);
    if (!userId) {
        throw new TypeError('A user id is required to generate a JWT');
    }

    const secret = options.secret ?? process.env.JWT_SECRET ?? process.env.JWT_ACCESS_SECRET;
    if (!secret) {
        throw new TypeError('JWT_SECRET is not configured');
    }

    const role = options.role ?? user?.role;
    const payload = {
        id: String(userId),
        ...(role ? { role: String(role) } : {})
    };

    return jwt.sign(
        payload,
        secret,
        {
            expiresIn: options.expiresIn ?? process.env.JWT_EXPIRES_IN ?? '1d',
            ...(options.issuer ? { issuer: options.issuer } : {})
        }
    );
};

export const createToken = generateToken;
export default generateToken;