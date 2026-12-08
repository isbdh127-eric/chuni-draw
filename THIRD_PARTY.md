# 第三方資料與素材

MIT 授權適用於本專案自行撰寫的程式、樣式、測試及說明；不代表取得以下第三方資料、商標、歌曲封面或影片的再授權。相關權利及使用條件以原始提供者為準。

| 內容 | 來源 | 使用方式 |
| --- | --- | --- |
| 國際版歌曲、作者、難度及顯示等級 | [SEGA 國際版曲目](https://chunithm.sega.com/music/)；[公開 JSON](https://chunithm.sega.com/assets/data/music.json) | `music.json` 與 `songs-data.js` 的資料快照 |
| 日版參考定數 | [Qman 定數表](https://qman11010101.github.io/constant-table/chunithm.html) | 以圖片檔名、曲名及難度對應；保存在 `chart-details.js` |
| 歌曲封面 | [ChuniSupport](https://image.chunisupport.net/)、SEGA | 僅引用外部圖片網址；儲存庫不包含封面圖片 |
| 譜面影片對照 | [チュウニズム譜面保管所](https://www.sdvx.in/chunithm.html) | 公開 JSON 中的歌曲及 YouTube 影片 ID；保存在 `chart-details.js` |
| 譜面影片 | [チュウニズム譜面保管所 Mate 頻道](https://www.youtube.com/@chunithm_humen/playlists) | 僅連結到 YouTube，不下載或重新上傳影片 |
| Random 段位等級 | [CHUNITHM 攻略 Wiki：クラス認定](https://wikiwiki.jp/chunithmwiki/クラス認定)、使用者提供的 Class 1 規則 | 以顯示等級建立三首抽選條件 |
| 字型 | [Google Fonts：Noto Sans TC](https://fonts.google.com/noto/specimen/Noto+Sans+TC) | 外部 CSS 載入，無法連線時使用系統字型 |

本專案是玩家製作的非官方工具，與 SEGA、上述資料提供者及影片頻道無隸屬關係。日版參考定數可能與國際版不同，亦可能隨版本修訂。曲目存在於清單中不代表個別機台或帳號已解禁。

資料快照日期：2026-12-08。重新散布或商業使用第三方資料前，請另行確認其適用條件；本專案的 MIT 授權未涵蓋這些資料。若權利人需要修正或移除資料，請透過儲存庫 issue 聯絡維護者。

## 使用者提供的企鵝圖片

`assets/penguin-1.png` 至 `penguin-4.png` 及 `penguin-easy.png` 為使用者提供的遊戲截圖。網站動畫使用這四張截圖經 AI 圖片編輯去背的 `penguin-1-cutout.png` 至 `penguin-4-cutout.png`，依序切換；原圖另行保留。這些圖像不適用本專案程式的 MIT 授權；角色與畫面權利仍歸原權利人所有。
