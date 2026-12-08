# 企鵝動畫去背圖片

使用內建 image_gen 圖片編輯工具，依使用者提供的四張企鵝截圖分別製作透明背景 PNG。原始截圖仍保存在 `penguin-1.png` 至 `penguin-4.png`，網站使用 `penguin-1-cutout.png` 至 `penguin-4-cutout.png`。AI 編輯可能造成細節變化，並非逐像素原樣擷取。

## 四張圖片共同使用的提示詞

Use case: background-extraction. Edit target: the single attached penguin animation frame. Make a precise transparent cutout of the existing penguin character only, keeping its exact pose, face, red Santa clothing, black flippers, white body, forehead talisman with 大吉, wreath, and the gift packs attached behind it. Remove ALL game scenery, colored UI borders, black bars, white backdrop, floating hearts/rays, the sleigh/chair and ropes, circular YOUR AVATAR platform, and all text outside the character. Do not redesign or repaint the character. Preserve original proportions, original visual style, expression, pose, and edge details as faithfully as possible. Isolate the full visible character with genuine alpha transparency, not a checkerboard drawing. This will be one of four animation frames: use a square canvas, center body at x=50%, fit full character and gift packs within x=10..90%, top at y=5%, bottom at y=95%; transparent padding. No background, no shadows, no added objects.

每張另加：`Keep frame N's own exact pose. Return one frame only.`（N 為 1～4）。

第一張再進行一次針對性修正：移除企鵝腰部後方殘留的紅金色椅子／雪橇，保留企鵝、服裝、肩後禮物與姿勢，維持相同畫布、比例與透明背景。
