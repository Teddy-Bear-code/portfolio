# Teddy Lee - 個人作品集

Full-Stack Engineer 的個人作品集網站，使用現代化技術棧打造的單頁應用程式。

## 🚀 技術棧

- **前端框架**: React 19 + TypeScript
- **構建工具**: Vite 8
- **樣式**: Tailwind CSS 4
- **部署**: Cloudflare Pages

## 📦 專案結構

```
├── src/
│   ├── components/     # React 元件
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── About.tsx
│   │   ├── Skills.tsx
│   │   ├── Experience.tsx
│   │   ├── Projects.tsx
│   │   └── Footer.tsx
│   ├── data/          # 內容資料
│   │   ├── profile.ts
│   │   ├── skills.ts
│   │   ├── experience.ts
│   │   └── projects.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
│   ├── images/        # 專案圖片
│   ├── favicon-32x32.png
│   └── site.webmanifest
└── index.html
```

## 🛠️ 本地開發

### 安裝依賴

```bash
npm install
```

### 啟動開發伺服器

```bash
npm run dev
```

開發伺服器會啟動在 `http://localhost:5173`

### 建置生產版本

```bash
npm run build
```

建置輸出會存放在 `dist/` 目錄

### 預覽生產版本

```bash
npm run preview
```

## 🌐 部署至 Cloudflare Pages

### 方式一：透過 Cloudflare Dashboard

1. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 選擇 **Pages** > **Create a project**
3. 連接你的 Git repository
4. 設定建置設定：
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/` (保持預設)
5. 點擊 **Save and Deploy**

### 方式二：使用 Wrangler CLI

```bash
# 安裝 Wrangler CLI
npm install -g wrangler

# 登入 Cloudflare
wrangler login

# 建置專案
npm run build

# 部署到 Cloudflare Pages
wrangler pages deploy dist
```

## 📝 內容更新

所有網站內容都集中在 `src/data/` 目錄中，方便維護和更新：

- `profile.ts` - 個人資訊和聯絡方式
- `skills.ts` - 技術能力列表
- `experience.ts` - 工作經歷
- `projects.ts` - 專案作品集

更新內容後，只需重新建置即可。

## 🖼️ 圖片管理

專案圖片應放在 `public/images/` 目錄中：

- 支援格式：PNG, JPG, SVG
- 建議尺寸：專案截圖建議寬度 1200px 以上
- 在 `projects.ts` 中使用相對路徑引用：`/images/your-image.png`

## 📱 響應式設計

網站已針對以下裝置優化：

- 📱 手機 (< 768px)
- 💻 平板 (768px - 1024px)
- 🖥️ 桌面 (> 1024px)

## ⚡ 效能優化

- 使用 Vite 進行快速建置
- 靜態資源優化和壓縮
- 圖片懶載入
- CSS 按需載入 (Tailwind CSS)

## 🔧 自訂設定

### Tailwind CSS

修改 `tailwind.config.js` 來自訂主題、顏色、字型等。

### TypeScript

TypeScript 設定位於：
- `tsconfig.json` - 專案主要設定
- `tsconfig.app.json` - 應用程式設定
- `tsconfig.node.json` - Node.js 環境設定

## 📄 授權

© 2026 Teddy Lee. All rights reserved.
