// Simple in-memory sliding-window rate limiter.
// Suitable for a single-instance API (Render). For multi-instance deploys,
// back this with Redis instead.
const buckets = new Map();

// Periodically drop stale buckets so the map can't grow unbounded.
const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
        if (now - bucket.start > bucket.windowMs) {
            buckets.delete(key);
        }
    }
}, 5 * 60 * 1000);
sweeper.unref?.();

export const rateLimit = ({
    windowMs = 60 * 1000,
    max = 30,
    keyFn = (req) => req.user?._id?.toString() || req.ip,
    message = "Too many requests, please slow down",
} = {}) => {
    return (req, res, next) => {
        const key = keyFn(req);
        const now = Date.now();

        let bucket = buckets.get(key);
        if (!bucket || now - bucket.start > windowMs) {
            bucket = { start: now, count: 0, windowMs };
            buckets.set(key, bucket);
        }

        bucket.count += 1;

        if (bucket.count > max) {
            return res.status(429).json({
                success: false,
                message,
            });
        }

        next();
    };
};
