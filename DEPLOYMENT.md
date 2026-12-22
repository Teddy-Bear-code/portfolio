# 部署指南

## 📋 專案狀態

✅ **完成項目**
- Vite + React 19 + TypeScript 專案架構
- Tailwind CSS 4 樣式系統
- 響應式單頁設計（桌面 + 手機）
- 錨點導航系統
- 所有區塊元件（Hero, About, Skills, Experience, Projects, Footer）
- 模組化資料結構（`src/data/`）
- SEO Meta tags 和 Open Graph 標籤
- Favicon 設定
- 建置成功（`npm run build` → `dist/`）

⚠️ **待補充項目**
- 實際履歷內容（目前為預留位置）
- 專案圖片（呱呱帳的三張截圖：01.png, 02.png, 05.png）
- Open Graph 分享圖片（og-image.png）

詳見 `CONTENT_TODO.md` 了解需要更新的內容。

## 🚀 Cloudflare Pages 部署

### 方式一：透過 Cloudflare Dashboard（推薦）

1. **登入 Cloudflare Dashboard**
   - 前往 https://dash.cloudflare.com/
   - 選擇你的帳號

2. **建立新專案**
   - 點擊左側選單的 **Pages**
   - 點擊 **Create a project**
   - 選擇 **Connect to Git**

3. **連接 Git Repository**
   - 授權 Cloudflare 存取你的 Git 提供者（GitHub、GitLab 等）
   - 選擇此專案的 repository
   - 點擊 **Begin setup**

4. **設定建置配置**
   ```
   Project name:        teddy-portfolio （或自訂名稱）
   Production branch:   main
   Build command:       npm run build
   Build output dir:    dist
   Root directory:      / （保持空白或填 /）
   ```

5. **環境變數與綁定**（頁尾瀏覽次數需要）
   - 見下方「瀏覽次數計數器（Cloudflare 設定）」；未綁定時網站仍可運作，計數器會隱藏

6. **完成部署**
   - 點擊 **Save and Deploy**
   - 等待首次建置完成（約 1-2 分鐘）
   - 部署完成後會獲得一個 `*.pages.dev` 網址

## 👁 瀏覽次數計數器（Cloudflare 設定）

程式碼已包含 `functions/api/views.ts`（Pages Function）、`public/_routes.json` 與頁尾 UI。
**此 repo 不會自動建立 D1 / Rate Limit 資源**；合併 PR 前後請由帳號擁有者在 Cloudflare 完成下列步驟。
目標專案：`teddylee`（帳號 `dc6872391471a539c2c5bc4cda8784e0`）。
**不要**改動或刪除既有的 `teddy-portfolio` Pages 專案。

### 檢查清單

1. **建立 D1 database**
   - Database name：`teddylee-page-views`
   - Dashboard：Workers & Pages → D1 → Create database  
   - 或 API / Wrangler：
     ```bash
     npx wrangler d1 create teddylee-page-views
     # 或
     curl -X POST "https://api.cloudflare.com/client/v4/accounts/dc6872391471a539c2c5bc4cda8784e0/d1/database" \
       -H "Authorization: Bearer $CF_API_TOKEN" \
       -H "Content-Type: application/json" \
       --data '{"name":"teddylee-page-views"}'
     ```
   - 記下回傳的 `uuid` / `database_id`（以下稱 `$D1_DATABASE_ID`）

2. **套用 schema（migration）**
   - 檔案：`migrations/0001_create_page_views.sql`
   - 表：`page_views (id TEXT PRIMARY KEY, n INTEGER NOT NULL)`；計數列 `id = 'site'`
   - Wrangler：
     ```bash
     npx wrangler d1 execute teddylee-page-views --remote \
       --file=./migrations/0001_create_page_views.sql
     ```
   - 或 API：
     ```bash
     curl -X POST "https://api.cloudflare.com/client/v4/accounts/dc6872391471a539c2c5bc4cda8784e0/d1/database/$D1_DATABASE_ID/query" \
       -H "Authorization: Bearer $CF_API_TOKEN" \
       -H "Content-Type: application/json" \
       --data '{"sql":"CREATE TABLE IF NOT EXISTS page_views (id TEXT PRIMARY KEY NOT NULL, n INTEGER NOT NULL DEFAULT 0 CHECK (n >= 0));"}'
     ```

3. **把 D1 綁到 Pages 專案 `teddylee`（production 與 preview）**
   - Binding **variable name** 必須是：`DB`
   - Dashboard：Workers & Pages → `teddylee` → Settings → Bindings → Add → D1 database  
     - Variable name: `DB`  
     - D1 database: `teddylee-page-views`  
     - 對 **Production** 與 **Preview** 各加一次（或依 UI 套用到兩個環境）
   - 或 API（先 GET project 再合併後 PUT；token 需 `Account.Cloudflare Pages:Edit` + `Account.D1:Edit`）：
     ```bash
     curl "https://api.cloudflare.com/client/v4/accounts/dc6872391471a539c2c5bc4cda8784e0/pages/projects/teddylee" \
       -H "Authorization: Bearer $CF_API_TOKEN"
     # production / preview 的 d1_databases 皆需包含：
     # { "DB": { "id": "$D1_DATABASE_ID" } }
     ```

4. **確認 `_routes.json` 會進建置產物**
   - 來源：`public/_routes.json`（Vite 會複製到 `dist/_routes.json`）
   - 內容：`include: ["/api/views"]` only → **只有** `/api/views` 會觸發 Pages Function；其餘靜態資產維持免費 static requests
   - 部署後可在 Pages 部署詳情的 Functions / Routes 確認

5. **（選用）設定起始值 `VIEWS_SEED`**
   - 僅在 `page_views` 尚無 `id = 'site'` 列時使用（例如對齊 Web Analytics 約 120 次）
   - Dashboard：`teddylee` → Settings → Environment variables → `VIEWS_SEED=120`（Production）
   - 第一次成功計數寫入後可刪除；或在 migration 手動 `INSERT OR IGNORE … ('site', 120)`

6. **Rate limiting binding（目前 Pages 不支援 — 僅作說明）**
   - Cloudflare 相容表：**Rate Limiting binding 僅 Workers ✅，Pages ❌**
   - 程式會先檢查可選 binding 名稱 `VIEWS_RATE_LIMIT`；若存在（例如未來 Pages 支援，或改部署為 Worker）則用它做 per-IP limit
   - **現況不必、也無法**在 `teddylee` Pages 專案掛 Rate Limiting binding
   - **內建後備（已實作）**：以 `caches.default` 做 per-IP、每 colo 約 60 秒內最多 5 次寫入嘗試；超限只回傳總數、不寫 D1
   - 若日後遷到 Workers，可在 wrangler 加：
     ```toml
     [[ratelimits]]
     name = "VIEWS_RATE_LIMIT"
     namespace_id = "1001"   # 帳號內自訂正整數字串
       [ratelimits.simple]
       limit = 5
       period = 60
     ```

7. **合併本 PR 後重新部署**
   - 推到 `main` 觸發 Pages 建置，或 Dashboard 手動 Retry deployment
   - Binding / 環境變數變更後通常需要 **重新部署** 才會生效

8. **驗證**
   - 開啟 https://teddylee.pages.dev ，捲到頁尾應見「瀏覽次數 N」／「Page views N」
   - 瀏覽器同日再整理：應走 GET（或 POST 但 `counted: false`），數字不應每次 +1
   - 無 Origin 的 `curl -X POST https://teddylee.pages.dev/api/views` → `counted: false`（不寫入）
   - 模擬瀏覽器寫入：
     ```bash
     curl -X POST https://teddylee.pages.dev/api/views \
       -H "Origin: https://teddylee.pages.dev" \
       -H "User-Agent: Mozilla/5.0 (test)"
     # → counted: true（首次）
     ```
   - `curl https://teddylee.pages.dev/api/views` → 只讀；回應含 `Cache-Control` / ~60s edge cache
   - 本地 `npm run dev` / `npm run build` **不需** D1；API 失敗時計數器隱藏

### 防濫用行為摘要

| 防護 | 說明 |
|------|------|
| `_routes.json` | 僅 `/api/views` 計入 Functions 用量；靜態頁面不觸發 Function |
| 每日一次（瀏覽器） | `localStorage` + cookie `teddylee_views_day`；當日再訪只 GET |
| POST 寫入條件 | 須有 `teddylee.pages.dev` / `*.teddylee.pages.dev`（或同 host）的 Origin/Referer；已知 bot UA / prefetch 不寫入 |
| Per-IP rate limit | 優先 `VIEWS_RATE_LIMIT`（Pages 尚不支援）；否則 Cache API 後備（5 次 / 60s / IP / colo） |
| 讀取快取 | GET（與未寫入的回應）經 `Cache-Control` + `caches.default` 約 60 秒，降低 D1 讀壓 |
| 儲存 | D1 `UPDATE … SET n = n + 1 RETURNING n` |
| 失敗 | Function 503；前端隱藏數字 |

### 方式二：使用 Wrangler CLI

```bash
# 1. 安裝 Wrangler（如尚未安裝）
npm install -g wrangler

# 2. 登入 Cloudflare
wrangler login

# 3. 建置專案
npm run build

# 4. 部署到 Cloudflare Pages
wrangler pages deploy dist --project-name=teddy-portfolio

# 5. 後續更新
# 修改內容後重複步驟 3-4 即可
```

## 🌐 自訂網域

部署後可設定自訂網域：

1. 在 Cloudflare Pages 專案中點擊 **Custom domains**
2. 點擊 **Set up a custom domain**
3. 輸入你的網域名稱（例如：`teddy.dev`）
4. 依照指示設定 DNS 記錄
5. 等待 DNS 傳播（通常幾分鐘內完成）

## 🔄 自動部署

連接 Git 後，每次推送到 `main` 分支都會自動觸發新的部署：

```bash
# 修改內容
git add .
git commit -m "update: 更新專案內容"
git push

# Cloudflare Pages 會自動偵測並部署
```

## 📊 建置設定詳解

### 建置命令：`npm run build`

此命令執行：
1. TypeScript 編譯檢查（`tsc -b`）
2. Vite 建置優化（壓縮、tree-shaking）
3. 輸出靜態檔案到 `dist/` 目錄

### 輸出目錄：`dist/`

建置後的目錄結構：
```
dist/
├── index.html          # 主頁面
├── assets/            # 建置後的 CSS 和 JS（帶 hash）
├── favicon-32x32.png  # 網站圖示
└── images/           # 專案圖片（需手動放入 public/images/）
```

## 🎯 部署檢查清單

在部署前確認：

- [x] `npm run build` 成功執行
- [x] `dist/` 目錄已生成
- [x] 所有必要檔案已提交到 Git
- [ ] 已填入實際履歷內容（見 CONTENT_TODO.md）
- [ ] 專案截圖已放入 `public/images/`
- [ ] 在本地測試過桌面和手機版本

## 🐛 常見問題

### Q: 建置失敗顯示 "command not found"

A: 確認 `package.json` 中的 scripts 正確：
```json
{
  "scripts": {
    "build": "tsc -b && vite build"
  }
}
```

### Q: 樣式沒有正確載入

A: 檢查 Tailwind CSS 是否正確設定：
- `postcss.config.js` 包含 `@tailwindcss/postcss`
- `src/index.css` 包含 `@import "tailwindcss";`

### Q: 圖片無法顯示

A: 確認圖片路徑正確：
- 圖片應放在 `public/images/` 目錄
- 在程式碼中使用 `/images/filename.png` 引用（開頭的 `/` 很重要）

### Q: 更新後網站沒有變化

A: 可能是快取問題：
- 在 Cloudflare Dashboard 清除快取
- 或在瀏覽器使用無痕模式/硬重新整理（Ctrl+Shift+R）

## 📱 效能優化

Cloudflare Pages 自動提供：
- ✅ 全球 CDN 分發
- ✅ 自動 SSL/TLS 憑證
- ✅ HTTP/3 支援
- ✅ 自動壓縮（Gzip, Brotli）
- ✅ 快取優化

## 📞 技術支援

遇到問題？
- 查看 [Cloudflare Pages 文件](https://developers.cloudflare.com/pages/)
- 檢查 [Vite 文件](https://vitejs.dev/)
- 參考 `README.md` 的本地開發說明

## 🎉 部署完成後

1. 訪問你的網站（`https://your-project.pages.dev`）
2. 測試所有區塊和連結
3. 在不同裝置上檢查響應式設計
4. 使用 [PageSpeed Insights](https://pagespeed.web.dev/) 檢查效能
5. 分享你的作品集！🚀
