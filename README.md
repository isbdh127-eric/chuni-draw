# CHUNI DRAW — Python＋Flask 版

CHUNITHM 國際版歌曲與段位三首抽選器。正式專案由 **Python＋Flask 後端**讀取資料、篩選譜面及隨機抽選；HTML／CSS／JavaScript 負責畫面和操作。

**[直接使用 Python＋Flask 線上版](https://chuni-draw-python.onrender.com/)**（Render 免費方案）。課堂展示可使用此網址或本機 Python 版。 [GitHub Pages](https://isbdh127-eric.github.io/chuni-draw/) 與 [Sites](https://chuni-draw-intl-1208.aptnook3.chatgpt.site/) 保留為純前端展示版，它們不會執行 Python，不能用來證明 Python 後端已上線。

## 本機啟動（Python 版）

1. 安裝 Python 3.10 以上（開發測試使用 Python 3.13），以及 VS Code。
2. 下載或 clone 此儲存庫，解壓縮後在 VS Code 開啟含有 `app.py` 的資料夾。
3. 在 VS Code 終端機執行下列 Windows PowerShell 指令：

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

4. 開啟 **http://127.0.0.1:4173**。按 Ctrl+C 停止服務。

首次安裝完成後，之後只需執行 `./.venv/Scripts/python.exe app.py`，或雙擊 `start.bat`。不需要 ChatGPT 帳號、API Key、資料庫、Node.js 或 npm。

若 `python` 顯示找不到，請先安裝 Python，重新開啟 VS Code；也可改用 `py -3 -m venv .venv`。不必啟用 PowerShell 腳本執行權限，因為上述方式直接呼叫虛擬環境的 Python。

macOS／Linux：

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```

在 VS Code 安裝 Microsoft Python 擴充套件、選擇 `.venv` 解譯器後，可使用 F5 的「CHUNI DRAW：Python Flask」設定。

**不要直接開啟 `index.html` 或使用 Live Server 來執行 Python 版。** 它需要本機 Flask API；若後端無法連線，網頁會顯示錯誤及重新連線按鈕，不會偷偷改回 JavaScript 抽選。

## 功能

- Class 1～5、Class ∞：每次依 Track 1～3 的指定等級各抽一首。
- 自訂單曲：譜面難度、等級範圍、分類、曲名／作者關鍵字篩選。
- 預設允許重複；勾選「不重複抽到同一首歌曲」後排除本輪及過往相同歌曲。
- 歌曲封面、定數、同難度譜面影片；影片優先流速 9.0，再選 8.0。
- 透明背景企鵝四幀動畫、設定區圖片、手機與鍵盤操作支援。
- 紀錄存在個別瀏覽器的 localStorage，重新整理後可恢復上一輪結果；不同使用者的紀錄不共用。
- 不包含 WORLD’S END；曲庫不代表機台或帳號已解禁。

## Python 負責什麼

```mermaid
flowchart LR
  A[瀏覽器畫面與操作] -->|HTTP JSON| B[app.py：Flask API]
  B --> C[backend/catalogue.py：篩選與抽選]
  C --> D[music.json / chart-details.js 資料檔]
  C -->|三首或單首結果| B
  B -->|JSON| A
```

| 檔案 | 用途 |
| --- | --- |
| `app.py` | Flask 路由、輸入錯誤處理、公開靜態資源 |
| `backend/catalogue.py` | Python 曲庫、段位規則、等級排序、篩選、隨機抽選、不重複處理 |
| `index.html` / `style.css` / `app.js` | 畫面、動畫、fetch API、操作狀態與瀏覽器紀錄 |
| `video-links.js` | 封面點擊的影片網址顯示輔助；不負責抽選 |
| `music.json` / `chart-details.js` | 後端讀取的歌曲、定數與影片資料快照；後者僅解析 JSON 內容，不執行 JS |
| `serve.py` | 正式 WSGI 服務入口（Waitress） |
| `tests/test_api.py` | Python API、曲池、錯誤與抽選規則測試 |
| `demo/app.js` / `engine.js` | 保留的舊版純前端展示功能；Flask 正式畫面不載入此抽選引擎 |
| `scripts/export-demo.mjs` | 匯出可放到靜態主機的展示版本 |
| `scripts/update-data.mjs` | 可選的資料維護工具（需要 Node.js 22+） |

## API

| 方法與路徑 | 功能 |
| --- | --- |
| `GET /api/health` | 確認 Python 服務與曲庫數量 |
| `GET /api/catalog` | 譜面、段位、難度、等級及分類 |
| `POST /api/pool` | 依條件計算可抽數量與最多 100 張預覽 |
| `POST /api/draw` | Python 執行抽選，回傳完整一首或三首 |

抽選請求範例：

```json
{"courseId":"1","settings":{"unique":false},"history":[]}
```

`courseId` 可為 `1`～`5`、`infinity`、`custom`。`history` 是過往譜面的 `key` 陣列，例如 `"3041:mas"`；不存在的舊 key 會忽略。API 不儲存個人紀錄。

自訂模式另提供 `settings.difficulties`、`min`、`max`、`genre`、`query`。無效條件回傳 JSON 與 HTTP 400；曲池無法抽選回傳 409，且不會產生部分結果。前端會取消過期篩選請求，抽選期間鎖住設定以避免競態與重複送出。

## 段位規則

| 段位 | Track 1 | Track 2 | Track 3 |
| --- | --- | --- | --- |
| Class 1 | 10 | 10+ | 11 |
| Class 2 | 11+ | 12 | 12+ |
| Class 3 | 12+ | 13 | 13+ |
| Class 4 | 13+ | 14 | 14+ |
| Class 5 | 14 | 14+ | 15 |
| Class ∞ | 14+ | 15 | 15+ |

採 Mate Random 的顯示等級，從國際版曲庫抽選。不模擬機台 LIFE 或解禁條件；「+」只參與顯示等級排序，不等於定數加 0.5。

## 測試與更新資料

只測 Python 版（不需要 Node.js）：

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -p "test_*.py" -v
```

Python 測試涵蓋六個段位共 600 次抽選、各 Track 的精確等級、重複設定、曲池耗盡、單曲篩選、資料載入、HTTP 錯誤及不公開原始碼等行為。

若另有 Node.js 22 以上，可執行 `npm test` 同時測試 Python 與舊展示引擎；`npm run dev` 會啟動 Python 版。`npm run data:update` 用於重新取得來源快照；請檢查差異及測試後再提交。封面及影片不會被下載。

## 部署與線上展示的區別

Python 版需要支援 Python／WSGI 的主機。已提供 Waitress 與 Docker 設定：

```powershell
.\.venv\Scripts\python.exe serve.py
```

預設只監聽本機 4173；主機可透過 `HOST`、`PORT` 指定監聽位址和連接埠。正式部署使用 `serve.py`，不要將 Flask 開發伺服器或除錯器公開到網路。沒有登入或持久化資料庫。

Docker（需自行安裝 Docker；目前只提供設定）：

```sh
docker build -t chuni-draw .
docker run --rm -p 4173:8080 chuni-draw
```

GitHub Pages 和目前 Sites 網址只支援這個專案的靜態展示。GitHub Actions 會先跑 Python 與 JavaScript 測試，再匯出並部署純前端展示頁；頁面會註明其版本。**這不是 Python 後端的線上部署。** Python 版目前已在 [Render](https://chuni-draw-python.onrender.com/) 使用免費方案部署，採 Waitress 啟動 `serve.py`，會隨 `main` 分支更新自動部署。詳細設定見 [DEPLOYMENT.md](DEPLOYMENT.md)。

本機匯出展示檔：`npm run demo:build`，輸出在 `build/static-demo/`。勿將 Python 原始專案根目錄直接當作靜態網站部署。

## 授權與資料限制

原創程式採 [MIT License](LICENSE)。第三方歌曲資料、定數、封面、影片、企鵝圖像及商標不包含於 MIT 授權，見 [THIRD_PARTY.md](THIRD_PARTY.md)。畫面上的「定數」來自日版參考表，可能與國際版不同；資料與影片連結不保證永久有效。
