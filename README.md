# CHUNI DRAW

CHUNITHM 國際版歌曲抽選器，支援一次三首的段位挑戰、歌曲封面、日版參考定數及對應譜面影片。純 HTML、CSS、JavaScript，免登入、免 API Key、無第三方套件依賴。

[使用網站](https://chuni-draw-intl-1208.aptnook3.chatgpt.site/) · [GitHub Pages](https://isbdh127-eric.github.io/chuni-draw/)

## 功能

- 選擇 Class 1～5、Class ∞，按 Track 順序各抽一首符合等級的譜面。
- 自訂單曲模式：難度、等級範圍、分類及曲名／作者關鍵字篩選。
- 可切換是否排除已抽過的歌曲；紀錄保存在使用者自己的瀏覽器。
- 顯示歌曲封面與 Qman 日版參考定數。
- 點擊封面開啟同曲同難度的譜面影片，優先流速 9.0，其次 8.0；沒有影片對照時提供指定頻道搜尋。
- 頁首企鵝四幀循環動畫；設定區附企鵝圖片。點擊歌曲封面即可開啟影片。
- 支援手機、鍵盤操作及減少動畫偏好。不包含 WORLD’S END。

## 段位規則

| 段位 | Track 1 | Track 2 | Track 3 |
| --- | --- | --- | --- |
| Class 1 | 10 | 10+ | 11 |
| Class 2 | 11+ | 12 | 12+ |
| Class 3 | 12+ | 13 | 13+ |
| Class 4 | 13+ | 14 | 14+ |
| Class 5 | 14 | 14+ | 15 |
| Class ∞ | 14+ | 15 | 15+ |

上述是 Mate Random 的顯示等級規則，抽選來源為國際版歌曲快照，不模擬機台的 LIFE 或解禁狀態。不重複功能開啟時，本輪及歷次抽選排除相同歌曲；關閉後允許重複。

## 本機執行

直接用瀏覽器開啟 `index.html` 即可使用；外部封面、字型及影片連結需要網路。也可安裝 Node.js 22 以上並執行：

```sh
git clone https://github.com/isbdh127-eric/chuni-draw.git
cd chuni-draw
npm run dev
```

開啟終端機顯示的 `http://127.0.0.1:4173`。不需要 `npm install`。按 Ctrl+C 停止服務。

```sh
npm test
npm run data:update
```

資料更新會讀取 SEGA、Qman 與譜面保管所的公開資料，重新產生 `music.json`、`songs-data.js`、`chart-details.js` 與 `data-metadata.json`。請審閱更新差異後再提交；來源改版、連線受限或資料格式變動時，指令可能失敗。更新工具不會下載封面或影片。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| `index.html` / `style.css` | 畫面及響應式樣式 |
| `app.js` | 表單、三首結果、封面、影片連結與紀錄 |
| `engine.js` | 篩選、段位抽選與影片網址邏輯 |
| `music.json` / `songs-data.js` | 國際版歌曲資料快照 |
| `chart-details.js` | 日版參考定數與影片 ID 對照 |
| `scripts/` / `tests/` | 本機服務、資料更新與行為測試 |

## 部署

本專案可部署到任何靜態網站主機。GitHub Pages 使用 `main` 分支根目錄；不需後端、帳號系統、環境變數或 OpenAI 服務。將整個根目錄放到靜態網站主機即可。

## 授權與資料限制

原創程式採 [MIT License](LICENSE)。第三方歌曲資料、定數、封面、影片及商標不包含於 MIT 授權，詳細來源及限制見 [THIRD_PARTY.md](THIRD_PARTY.md)。定數是日版參考值，不能當作國際版官方定數；對照資料不保證涵蓋每張譜面，也不保證影片永久可用。
