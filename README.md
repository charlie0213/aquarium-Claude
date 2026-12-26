# 泡泡水族館

Made by Claude

日式港邊小鎮的 3D 水族館遊戲：專心一會兒，水族館就熱鬧一點。養真實的魚蝦蟹、布置魚缸、轉扭蛋、孵化，還能換上潛水裝游進自己的缸裡。手機、平板、電腦的瀏覽器都能玩。

- 遊戲網址（要先開啟 GitHub Pages，見〈部署說明-Claude.md〉）：<https://charlie0213.github.io/aquarium-Claude/>
- 112 種生物、五個展區：淡水水草、日式金魚錦鯉、珊瑚礁、大洋、深海
- 12 種魚缸，從迷你玻璃罐到深 8.4 的黑潮主水槽；每種魚都要住進體型相配的缸
- 外海偶爾有海豚、座頭鯨、長鬚鯨、虎鯨、鯊魚、飛魚和鬼蝠魟經過
- 第一次用手機或平板打開時，會先教怎麼放到主畫面
- 不登入就能玩；帳號、雲端存檔和好友名單要等後端上線才會開放。不登入也能用「參觀連結」分享自己的水族館

## 開發

```bash
npm ci
npm run dev        # 開發
npm test           # 規則、存檔與後端測試
npm run build      # 建置到 dist/
npm run build:api  # 後端打包到 cloudflare/dist/
```

| 位置 | 內容 |
|---|---|
| `src/data/` | 生物、造景、展區、任務的資料 |
| `src/engine/` | 遊戲規則與存檔（前後端共用） |
| `src/world/`、`src/gfx/` | 3D 世界與繪圖 |
| `src/game/`、`src/ui/` | 流程與介面 |
| `backend/`、`cloudflare/` | 帳號、雲端存檔、好友 |
| `tools/models/` | 產生 3D 模型的程式 |

其他文件：〈部署說明-Claude.md〉、〈模型清單-Claude.md〉、〈素材來源-Claude.md〉
