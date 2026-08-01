"""Rate limiting middleware using Redis"""

import time
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from app.core.config import settings
from app.core.security import decode_token


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Token-bucket rate limiter backed by Redis.
    Falls back gracefully if Redis is unavailable.
    """

    def __init__(self, app):
        super().__init__(app)
        self._redis = None

    async def _get_redis(self):
        if self._redis is None:
            try:
                import redis.asyncio as aioredis
                self._redis = aioredis.from_url(settings.REDIS_URL, decode_responses=True)
            except Exception:
                pass
        return self._redis

    async def dispatch(self, request: Request, call_next) -> Response:
        # Skip rate limiting for health check
        if request.url.path in ["/health", "/"]:
            return await call_next(request)

        redis = await self._get_redis()
        if not redis:
            return await call_next(request)

        # Determine limit based on user type
        auth = request.headers.get("authorization", "")
        is_admin = False
        is_authenticated = False

        if auth.startswith("Bearer "):
            payload = decode_token(auth[7:])
            if payload:
                is_authenticated = True
                roles = payload.get("roles", [])
                is_admin = any(r in roles for r in ["system_administrator", "general_manager"])

        if is_admin:
            limit = settings.RATE_LIMIT_ADMIN
            key_prefix = "rl:admin"
        elif is_authenticated:
            limit = settings.RATE_LIMIT_AUTHENTICATED
            key_prefix = "rl:auth"
        else:
            limit = settings.RATE_LIMIT_ANONYMOUS
            key_prefix = "rl:anon"

        ip = request.client.host if request.client else "unknown"
        key = f"{key_prefix}:{ip}"
        window = 3600  # 1 hour

        try:
            pipe = redis.pipeline()
            now = int(time.time())
            window_start = now - window

            await pipe.zremrangebyscore(key, 0, window_start)
            await pipe.zadd(key, {str(now): now})
            await pipe.zcard(key)
            await pipe.expire(key, window)
            results = await pipe.execute()
            count = results[2]

            remaining = max(0, limit - count)
            reset_time = now + window

            response = await call_next(request)
            response.headers["X-RateLimit-Limit"] = str(limit)
            response.headers["X-RateLimit-Remaining"] = str(remaining)
            response.headers["X-RateLimit-Reset"] = str(reset_time)

            if count > limit:
                return JSONResponse(
                    status_code=429,
                    content={
                        "success": False,
                        "error": {
                            "code": "RATE_LIMIT_EXCEEDED",
                            "message": "Too many requests. Please try again later.",
                        },
                    },
                    headers={
                        "X-RateLimit-Limit": str(limit),
                        "X-RateLimit-Remaining": "0",
                        "X-RateLimit-Reset": str(reset_time),
                        "Retry-After": str(window),
                    },
                )

            return response
        except Exception:
            return await call_next(request)
