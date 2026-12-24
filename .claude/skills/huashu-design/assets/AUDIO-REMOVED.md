# 音樂與音效已移除（本專案自行調整）

上游 huashu-design 附帶的 6 首背景音樂（`assets/bgm-*.mp3`，Suno 生成）和 37 個音效（`assets/sfx/`，ElevenLabs 生成）沒有放進這個 repo：
這兩家服務只有付費方案生成的內容可以商用，上游沒有說明當時用的方案，無法確認能否轉散佈與商用。

使用這個 skill 做影片時：

- 配樂一律請使用者提供自己有授權的音樂檔，改用 `--music=<檔案>`（add-music.sh）或 `--bgm=<檔案>`（mix-voiceover.sh、render-narration.sh），不要用 `--mood` / `--bgm-mood`，因為預設音樂庫已不存在。
- `sfx-cues.sh` 讀 `assets/sfx/`；需要音效時請使用者提供，放在那個資料夾後再用。沒有音效就不要加音效。
- `references/sfx-library.md`、`references/audio-design-rules.md` 裡列的檔名只當設計參考，檔案本身不在這裡。
