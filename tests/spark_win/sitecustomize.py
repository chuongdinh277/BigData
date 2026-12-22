"""Chỉ nạp trên Windows khi chạy test (conftest thêm thư mục này vào PYTHONPATH).

PySpark 3.5 trên Windows không dùng daemon: mỗi worker Python ghi kết quả vào
socket rồi thoát mà không flush. Với Python 3.12, bộ đệm đó có thể bị bỏ khi
tắt trình thông dịch, JVM nhận EOF và báo "Python worker exited unexpectedly".
Ở đây chỉ flush các file socket trước khi thoát; Linux/EMR không bị ảnh hưởng.
"""
import os

if os.environ.get("PYTHON_WORKER_FACTORY_PORT"):
    import atexit
    import socket

    _files = []
    _makefile = socket.socket.makefile

    def _tracked_makefile(self, *args, **kwargs):
        f = _makefile(self, *args, **kwargs)
        _files.append(f)
        return f

    socket.socket.makefile = _tracked_makefile

    @atexit.register
    def _flush_sockets():
        for f in _files:
            try:
                f.flush()
            except Exception:
                pass
