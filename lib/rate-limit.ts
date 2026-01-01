/**
 * Simple in-memory rate limiter
 * For production, consider using Redis or a dedicated service
 */

interface RateLimitConfig {
  interval: number // milliseconds
  maxRequests: number
}

class RateLimiter {
  private requests: Map<string, number[]> = new Map()

  check(identifier: string, config: RateLimitConfig): {
    allowed: boolean
    remaining: number
    resetAt: Date
  } {
    const now = Date.now()
    const windowStart = now - config.interval

    // Get existing requests for this identifier
    const requestTimestamps = this.requests.get(identifier) || []

    // Filter out requests outside the current window
    const recentRequests = requestTimestamps.filter(
      timestamp => timestamp > windowStart
    )

    // Check if limit exceeded
    const allowed = recentRequests.length < config.maxRequests

    if (allowed) {
      // Add current request
      recentRequests.push(now)
      this.requests.set(identifier, recentRequests)
    }

    const remaining = Math.max(0, config.maxRequests - recentRequests.length)
    const resetAt = new Date(
      recentRequests.length > 0
        ? recentRequests[0] + config.interval
        : now + config.interval
    )

    // Cleanup old entries periodically
    if (Math.random() < 0.1) {
      this.cleanup(windowStart)
    }

    return { allowed, remaining, resetAt }
  }

  private cleanup(cutoff: number) {
    for (const [key, timestamps] of this.requests.entries()) {
      const validTimestamps = timestamps.filter(t => t > cutoff)
      if (validTimestamps.length === 0) {
        this.requests.delete(key)
      } else {
        this.requests.set(key, validTimestamps)
      }
    }
  }

  reset(identifier: string) {
    this.requests.delete(identifier)
  }
}

// Singleton instance
const rateLimiter = new RateLimiter()

// Preset configurations
export const RateLimitPresets = {
  // API routes - 60 requests per minute
  api: { interval: 60 * 1000, maxRequests: 60 },

  // Ingestion - 10 requests per hour (prevent abuse)
  ingestion: { interval: 60 * 60 * 1000, maxRequests: 10 },

  // Auth - 5 attempts per 15 minutes
  auth: { interval: 15 * 60 * 1000, maxRequests: 5 },
}

export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = RateLimitPresets.api
) {
  return rateLimiter.check(identifier, config)
}

export function resetRateLimit(identifier: string) {
  rateLimiter.reset(identifier)
}
