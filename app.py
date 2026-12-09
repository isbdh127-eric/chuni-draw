"""Flask HTTP 入口：提供畫面、曲庫及抽選 API。"""

from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from werkzeug.exceptions import HTTPException

from backend.catalogue import Catalogue, InvalidSelection

ROOT = Path(__file__).resolve().parent


def create_app(catalogue=None):
    app = Flask(__name__, static_folder=None)
    app.config.update(MAX_CONTENT_LENGTH=2 * 1024 * 1024)
    app.json.ensure_ascii = False
    catalogue = catalogue if catalogue is not None else Catalogue(ROOT)

    @app.get("/")
    def index():
        return send_from_directory(ROOT, "index.html")

    @app.get("/<filename>")
    def frontend_file(filename):
        # 明確限定公開檔案，不能藉此下載 Python 程式、環境檔或 .git。
        if filename not in {"app.js", "video-links.js", "style.css", "favicon.ico"}:
            return jsonify(error="找不到檔案。"), 404
        return send_from_directory(ROOT, filename)

    @app.get("/assets/<path:filename>")
    def asset(filename):
        if any(part.startswith(".") for part in Path(filename).parts):
            return jsonify(error="找不到檔案。"), 404
        return send_from_directory(ROOT / "assets", filename)

    @app.get("/api/health")
    def health():
        return jsonify(status="ok", runtime="python-flask", charts=len(catalogue.charts))

    @app.get("/api/catalog")
    def catalog():
        return jsonify(catalogue.metadata())

    @app.post("/api/pool")
    def pool():
        return jsonify(catalogue.pool(request.get_json()))

    @app.post("/api/draw")
    def draw():
        result = catalogue.draw(request.get_json())
        return jsonify(result), 200 if result["selected"] else 409

    @app.errorhandler(InvalidSelection)
    def invalid_selection(error):
        return jsonify(error=str(error)), 400

    @app.errorhandler(HTTPException)
    def http_error(error):
        messages = {400: "JSON 格式不正確。", 404: "找不到指定資源。", 405: "不支援此請求方法。",
                    413: "請求內容過大。", 415: "請使用 application/json 格式。"}
        return jsonify(error=messages.get(error.code, error.description)), error.code

    @app.after_request
    def headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        if request.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        return response

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=4173, debug=False)
