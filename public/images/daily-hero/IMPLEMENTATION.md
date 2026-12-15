# GroupCart 日常訂購 Hero — 實作交接

## 資產與限制
- hero-reference.png 是唯一視覺母版；hero-composite.png 與母版 RGB 像素逐一比對完全相同。
- assets/reference-base.png 是原圖挖除可見遮罩的剩餘像素（含左側文案），僅用於重組驗證，不應直接當正式頁面的 HTML。
- assets/*.png 是手動輪廓擷取的透明 PNG；遮罩可能包含少量相鄰背景像素，並未補畫遮住的部分。
- hero-right-reference.png 是右側裁切參考，可能包含左欄文字邊緣；hero-right-clipped.png 是粗輪廓透明裁切，適合作為試排，不是精修去背。
- hero-right-motion-base.png 只對兩顆星的背景做近似補全，非逐像素母版。

## Codex 實作
1. 原團購 Hero、素材、動畫移到探索團購頁並保持原樣。首頁改為日常訂購。保留 /design-system。
2. 左側 Logo、導覽、標題、內文與 CTA 全部 HTML；右側插畫用母版對照定位。不要重畫角色或更改配色。
3. layout.json 座標以原圖 1672×941 為基準；heroX/heroY 相對 heroCrop。用百分比 left/top/width 與固定 aspect-ratio 做縮放；不可拉伸。
4. preview.html 可直接開啟確認原始素材重組。右側正式呈現應優先靜態一致，若需動畫先整組微浮動或星星微動；重疊角色、卡片、便當獨立大幅移動會露出缺口，須先精修補全被遮區域。
5. 裝飾圖 aria-hidden、alt 空字串；真正按鈕必須在 HTML。提供 prefers-reduced-motion。
6. 桌面與手機依現有容器尺寸調整，保持原有比例，不將主視覺放大到壓過下方內容。
7. 驗收：用 reference 疊圖比對，靜態構圖一致；RWD 無水平溢出；舊團購圖未改；不把示範訂單當真實資料。
