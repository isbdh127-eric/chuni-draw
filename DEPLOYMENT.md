# Python 線上版部署

- 網址：https://chuni-draw-python.onrender.com/
- 健康檢查：https://chuni-draw-python.onrender.com/api/health
- 平台：Render Web Service；方案：Free；區域：Singapore。
- 來源：本儲存庫 `main` 分支，已啟用自動部署。
- Runtime：Python。Build command：`pip install -r requirements.txt`。
- Start command：`python serve.py`（Waitress WSGI）。
- 設定 `HOST=0.0.0.0`；`PORT` 由 Render 提供。
- 不使用付費資料庫、付費執行個體或 API Key。抽選紀錄仍僅存在各使用者自己的瀏覽器。

`/api/health` 回傳 `runtime: "python-flask"` 代表這是 Python 後端；GitHub Pages／Sites 的純前端展示網址沒有這個 API。

免費服務的閒置與資源限制依 Render 現行規則為準，首次喚醒可能需要等待。報告前可先開啟網站，並備妥本機 `app.py` 版本及 Demo 錄影。

推送程式後請到 Render 查看部署是否完成；不要把 GitHub Pages 工作流程成功當成 Python 後端部署成功。GitHub Pages 部署的是 `build/static-demo/`，並非 Flask 服務。

Dockerfile 已附在專案中，但目前 Render 使用原生 Python runtime，未使用或實測 Docker 部署。
