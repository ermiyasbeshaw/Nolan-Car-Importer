"""Audit logging middleware"""

import time
import uuid
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from app.db.base import AsyncSessionLocal
from app.models.audit import AuditLog
from app.core.security import decode_token


class AuditMiddleware(BaseHTTPMiddleware):
    """Middleware that logs write operations to audit log"""

    WRITE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        response: Response = await call_next(request)
        duration_ms = int((time.time() - start_time) * 1000)

        # Only audit write operations that succeeded
        if (
            request.method in self.WRITE_METHODS
            and response.status_code < 400
        ):
            try:
                user_id = None
                auth = request.headers.get("authorization", "")
                if auth.startswith("Bearer "):
                    payload = decode_token(auth[7:])
                    if payload:
                        user_id = payload.get("sub")

                async with AsyncSessionLocal() as db:
                    log = AuditLog(
                        user_id=user_id,
                        action=request.method,
                        resource_type=request.url.path.split("/")[3] if len(request.url.path.split("/")) > 3 else "unknown",
                        resource_id=None,
                        ip_address=request.client.host if request.client else None,
                        user_agent=request.headers.get("user-agent"),
                        metadata={
                            "path": str(request.url.path),
                            "status_code": response.status_code,
                            "duration_ms": duration_ms,
                        },
                    )
                    db.add(log)
                    await db.commit()
            except Exception:
                # Audit failures must never break the request
                pass

        return response
