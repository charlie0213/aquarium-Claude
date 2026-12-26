# 部署說明

Made by Claude

## 一、讓遊戲上線（GitHub Pages）

1. 打開 <https://github.com/charlie0213/aquarium-Claude/settings/pages>
2. 「Source」選 **GitHub Actions**
3. 到「Actions」分頁，打開最新一次「測試並發布」，按「Re-run failed jobs」

之後每次推送到 `main` 都會自動測試、建置並發布。完成後網址是 <https://charlie0213.github.io/aquarium-Claude/>。

## 二、登入、雲端存檔與好友（Cloudflare，已經上線）

- 後端網址：<https://aquarium-claude-api.pages.dev>（Cloudflare Pages 專案 `aquarium-claude-api`）
- 進度資料庫：D1 `aquarium-claude-db`
- **帳號、密碼與好友和貓咪小鎮共用**：綁定 `ACCOUNTS` 指向貓咪小鎮的 `cat-town-claude-db`。水族館只使用裡面的 `users`、`sessions`、`friendships`，查好友代碼和名字時會讀 `profiles`，不會動到貓咪小鎮的進度。**刪除貓咪小鎮的資料庫，水族館也會不能登入**
- 任一邊換密碼，兩邊的舊登入都會失效；任一邊移除好友，兩邊都會移除

允許連線的遊戲網址寫在 `cloudflare/wrangler.jsonc` 的 `ORIGINS`，換網域時要一起改。網頁使用的後端網址寫在 `.github/workflows/deploy.yml`，也可以用 GitHub 的 Actions 變數 `CLOUD_URL` 覆蓋。

### 修改後端後重新部署（在自己的電腦）

```bash
npm ci && npm run build:api
npx wrangler login
cd cloudflare
npx wrangler d1 migrations apply aquarium-claude-db --remote   # 有新增資料表時才需要
npx wrangler pages deploy --branch main
```
