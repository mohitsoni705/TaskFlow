import type { NextFunction, Request, Response } from "express";

interface UserRateWindow {
  count: number;
  resetAt: number;
}

const userWindows = new Map<string, UserRateWindow>();
let requestsUntilCleanup = 100;

const positiveInteger = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const aiRateLimit = (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as Request & { userId?: string }).userId;
  if (!userId) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  const maxRequests = positiveInteger(process.env.AI_RATE_LIMIT_MAX, 10);
  const windowMs = positiveInteger(process.env.AI_RATE_LIMIT_WINDOW_MS, 60_000);
  const now = Date.now();
  let userWindow = userWindows.get(userId);

  if (!userWindow || userWindow.resetAt <= now) {
    userWindow = { count: 0, resetAt: now + windowMs };
    userWindows.set(userId, userWindow);
  }

  res.setHeader("RateLimit-Limit", maxRequests);
  res.setHeader("RateLimit-Remaining", Math.max(0, maxRequests - userWindow.count - 1));
  res.setHeader("RateLimit-Reset", Math.ceil((userWindow.resetAt - now) / 1000));

  if (userWindow.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((userWindow.resetAt - now) / 1000));
    res.setHeader("Retry-After", retryAfterSeconds);
    return res.status(429).json({
      success: false,
      message: "You have reached your AI request limit. Please try again shortly.",
      retryAfterSeconds,
    });
  }

  userWindow.count += 1;

  requestsUntilCleanup -= 1;
  if (requestsUntilCleanup <= 0) {
    for (const [key, window] of userWindows) {
      if (window.resetAt <= now) userWindows.delete(key);
    }
    requestsUntilCleanup = 100;
  }

  return next();
};

export default aiRateLimit;
