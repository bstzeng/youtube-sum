# YouTube 大綱筆記庫 (`bstzeng/youtube-sum`)

線上閱讀網址：**https://bstzeng.github.io/youtube-sum/**

專為 GitHub Pages 打造的純靜態 YouTube 影片摘要與大綱閱讀網頁：

- **主網頁影片清單**：支援關鍵字即時搜尋、分類篩選，以及「卡片 / 清單」檢視切換。
- **切割分頁閱讀模式**：點選任一部影片即可進入左右（或上下）切割畫面，左邊同步播放嵌入式 YouTube 影片、右邊獨立捲動瀏覽核心摘要與結構化大綱。
- **互動式時間軸跳轉**：點擊大綱或金句旁的任一時間戳（如 `07:49`），左側播放器立即跳轉至該秒數播放。
- **多分頁切換與拖曳調整**：支援同時保留多部已開啟影片分頁、拖曳中間分隔線調整寬度，並提供一鍵複製 Markdown 大綱。

## 目前收錄影片（8 支，最新加入置頂）

| 分類 | 影片標題 | 頻道 | 片長 | 發布日期 |
|---|---|---|---|---|
| AI 工具 | [太疯狂了！仅需 3GB 显存，满血运行 MiniMax H3！h3-ncnn-vulkan](https://youtu.be/wG3glmFVzC4) | 零度解说 | 08:22 | 2026-12-03 |
| AI 趨勢與管理 | [【大師對談】李開復x簡立峰：面對AI浪潮，企業該如何佈局才不踩雷？《AI未來已來》](https://www.youtube.com/watch?v=1xsDhApBGbw) | 天下文化 | 50:08 | 2026-11-12 |
| AI 工具 | [Claude Artifacts 重磅更新，Anthropic 再次重拳出擊 SaaS](https://youtu.be/tE-ahWIDFIs) | Gary Chen | 11:28 | 2026-11-26 |
| AI 工具 | [你一直在用错 Gemini 入口！换这个工具，才算真正释放全部能力！](https://youtu.be/h0sTMf7Aee4) | 科技猎奇 | 05:18 | 2026-11-28 |
| AI 工具 | [谷歌放出大招！无门槛免费领取15GB显卡，实测流程跑AI模型！Google Colab使用教程](https://youtu.be/dEz8LRWOJV0) | Tuo Wen | 07:23 | 2026-11-23 |
| 動漫解析 | [《HUNTER×HUNTER 獵人》從小島到地圖邊緣：逐格攤開小傑的世界究竟有多大？（含原作漫畫劇透）](https://youtu.be/Yb_dqlQRgWs) | 動漫是科學 · Servokind | 13:16 | 2026-11-17 |
| 動漫解析 | [初號機沒電才最恐怖？EVA 20大名梗：人類橙汁計畫、絕對領域一次看懂！](https://youtu.be/t4vbV07h8Fk) | 漫漫说动漫 | 09:13 | 2026-11-26 |
| 政治新聞 | [民眾黨「翻倍擴張」！誰還敢說黃國昌是關燈手？(選後記者會字幕精華)](https://youtu.be/i1nUahL367s) | 洛狗 | 15:56 | 2026-11-28 |

## 如何新增下一部影片大綱

編輯 [`data/videos.js`](./data/videos.js)，在 `window.YOUTUBE_NOTES` 陣列中新增一筆影片物件即可自動呈現在主頁清單與切割分頁介面中。

## GitHub Pages 部署設定

1. 前往 GitHub 專案頁面的 **Settings → Pages**。
2. **Source** 選擇 **Deploy from a branch**，分支選擇 `main`、資料夾選擇 `/ (root)` 後點擊 **Save**。
3. 等待約 1 分鐘即可透過 `https://bstzeng.github.io/youtube-sum/` 瀏覽。
