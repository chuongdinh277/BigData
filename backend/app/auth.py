"""Phân quyền hai cổng: cổng NGƯỜI DÙNG (dự đoán, giải thích) mở; cổng QUẢN TRỊ (hàng đợi review chứa đầu vào
ca bệnh, nhật ký kiểm toán, danh mục mô hình, cấu hình) cần khoá quản trị trong header `X-Admin-Token`.

ADMIN_TOKEN đặt trong .env khi triển khai. Để trống (máy cá nhân, test) thì không khoá, và /admin/whoami báo rõ
điều đó. Đây là kiểm soát truy cập tối thiểu cho nguyên mẫu nghiên cứu, không thay cho đăng nhập theo người dùng.
"""
from __future__ import annotations

import hmac

from fastapi import Header, HTTPException

from .config import settings


def require_admin(x_admin_token: str | None = Header(default=None)) -> str:
    expected = settings.admin_token
    if not expected:
        return "admin (chưa bật khoá)"
    if not x_admin_token or not hmac.compare_digest(x_admin_token.encode(), expected.encode()):
        raise HTTPException(401, "Cần khoá quản trị hợp lệ (header X-Admin-Token)")
    return "admin"
