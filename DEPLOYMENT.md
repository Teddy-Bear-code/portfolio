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

5. **環境變數**（選填）
   - 此專案目前不需要環境變數
   - 未來如需要可在 Settings > Environment variables 新增

6. **完成部署**
   - 點擊 **Save and Deploy**
   - 等待首次建置完成（約 1-2 分鐘）
   - 部署完成後會獲得一個 `*.pages.dev` 網址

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
├── favicon.svg        # 網站圖示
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
