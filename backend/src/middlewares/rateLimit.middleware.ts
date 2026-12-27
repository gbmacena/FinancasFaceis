import rateLimit from "express-rate-limit";

const limit = {
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts" },
};

/** Só as tentativas que falham contam. */
export const loginLimiter = rateLimit({ ...limit, skipSuccessfulRequests: true });

export const registerLimiter = rateLimit(limit);
