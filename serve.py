"""用 Waitress 啟動正式 WSGI 服務；PORT 可由部署平台提供。"""
import os

from waitress import serve

from app import app

if __name__ == "__main__":
    serve(app, host=os.environ.get("HOST", "127.0.0.1"), port=int(os.environ.get("PORT", "4173")))
