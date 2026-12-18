"""Giới hạn tần suất các lệnh GHI (POST/PATCH/PUT): mỗi lần dự đoán ghi một dòng CSDL, nên một client gửi dồn dập
có thể làm phình CSDL và chiếm CPU của cả khoa. Cửa sổ trượt 60 giây theo IP, trong bộ nhớ (một tiến trình API).

IP lấy từ phần tử CUỐI của X-Forwarded-For (do nginx của chính hệ thống thêm vào), không lấy phần tử đầu vì
client tự đặt được. RATE_LIMIT_PER_MIN=0 để tắt (test).
"""
from __future__ import annotations

import os
import threading
import time
from collections import defaultdict, deque

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

WRITE = {"POST", "PATCH", "PUT", "DELETE"}


class RateLimit(BaseHTTPMiddleware):
    def __init__(self, app, per_min: int | None = None):
        super().__init__(app)
        self.per_min = int(os.getenv("RATE_LIMIT_PER_MIN", "120")) if per_min is None else per_min
        self.hits: dict[str, deque] = defaultdict(deque)
        self.lock = threading.Lock()

    @staticmethod
    def client(request) -> str:
        xff = request.headers.get("x-forwarded-for")
        if xff:
            return xff.split(",")[-1].strip()
        return request.client.host if request.client else "?"

    async def dispatch(self, request, call_next):
        if self.per_min <= 0 or request.method not in WRITE:
            return await call_next(request)
        ip, now = self.client(request), time.monotonic()
        with self.lock:
            q = self.hits[ip]
            while q and now - q[0] > 60:
                q.popleft()
            if len(q) >= self.per_min:
                retry = int(60 - (now - q[0])) + 1
                return JSONResponse({"detail": f"Quá {self.per_min} lệnh ghi mỗi phút từ địa chỉ này; thử lại sau {retry} giây"},
                                    status_code=429, headers={"Retry-After": str(retry)})
            q.append(now)
            if len(self.hits) > 10000:  # dọn IP cũ để bộ nhớ không phình
                for k in [k for k, v in self.hits.items() if not v or now - v[-1] > 60]:
                    del self.hits[k]
        return await call_next(request)
