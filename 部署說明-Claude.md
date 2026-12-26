# 部署說明

Made by Claude

## 一、讓遊戲上線（GitHub Pages）

1. 打開 <https://github.com/charlie0213/aquarium-Claude/settings/pages>
2. 「Source」選 **GitHub Actions**
3. 到「Actions」分頁，打開最新一次「測試並發布」，按「Re-run failed jobs」

之後每次推送到 `main` 都會自動測試、建置並發布。完成後網址是 <https://charlie0213.github.io/aquarium-Claude/>。

## 二、開放登入、雲端存檔與好友（Cloudflare，可以晚點再做）

還沒設定以前，遊戲會顯示「雲端登入尚未啟用」，訪客模式不受影響。這幾步需要你自己的 Cloudflare 帳號：

1. 登入並建立資料庫

   ```bash
   npx wrangler login
   npx wrangler d1 create aquarium-claude-db
   ```

2. 把顯示出來的 `database_id` 填進 `cloudflare/wrangler.jsonc`
3. 建立資料表並部署

   ```bash
   npm ci && npm run build:api
   cd cloudflare
   npx wrangler d1 migrations apply aquarium-claude-db --remote
   npx wrangler pages deploy
   ```

4. 記下部署完成後顯示的網址（`https://….pages.dev`）。到 GitHub 專案的 Settings → Secrets and variables → Actions → **Variables**，新增 `CLOUD_URL`，值填這個網址，結尾不要加斜線
5. 重新執行一次「測試並發布」

沒有設定 `CLOUD_URL` 時不會開放登入，密碼不會送到不屬於你的網址。允許連線的遊戲網址寫在 `wrangler.jsonc` 的 `ORIGINS`，換網域時要一起改。

這一段的程式有自動測試（用本機資料庫），但還沒有在真正的 Cloudflare 上跑過。
