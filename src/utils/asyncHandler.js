export const asyncHandler = (handler) => (req, res, next) => {
    if (typeof handler !== 'function') {
        throw new TypeError('asyncHandler requires a middleware function');
    }

    return Promise.resolve()
        .then(() => handler(req, res, next))
        .catch(next);
};

export default asyncHandler;