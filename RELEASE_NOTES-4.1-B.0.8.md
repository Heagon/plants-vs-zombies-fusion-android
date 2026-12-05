# PvZ Fusion v4.1 — All-in-One Multi-Language (`CN + EN + VI`) · Build `B.0.8`

## Highlights / Điểm nổi bật

- **One Unified APK for All 3 Languages (`Tiếng Việt` · `English` · `简体中文`):** Single **`619.09 MiB` (`649.2 MB`)** APK merging all three v4.1 editions (including the Android 13 / Nubia `TalentNode` `SIGTRAP` hotfix and full v4.1 EN/VI localization) via Pure-Java UnityFS v8 Streaming Delta Engine (<16 MB RAM) + Unity OBB mounting + 0-byte CN symlink.
- **In-Game Settings (`设置` / `Settings` / `Cài Đặt`) 2-Step Language Picker + Confirm/Cancel (`UnityPlayerActivity`):**
  - Removed the draggable floating corner language pill for a clean gameplay board.
  - Inside **Settings**, tap the top-bar active-language button (`语言：简体中文`, `Language: English`, or `Ngôn ngữ: Tiếng Việt`) to open **Popup 1** (active marked `✓` + Cancel) followed by **Popup 2 (Confirm / Cancel)**.
  - Cancelling returns cleanly to Settings; confirming triggers clean `:relaunch` with **zero Android BAL aborts** and applies the target language cleanly.
- **100% Save-Safe In-Place Update (`adb install -r`):** Same package ID (`com.LanPiaoPiao.PlantsVsZombiesRH`), `versionCode=1`, and unified Release Keystore — update directly over `B.0.3` / `B.0.4` without losing `playerData.json`.
- **Hardware QA Verified (`TECNO LG8n`, Android 12):** Verified zero floating pill, Settings active-language button, Popup 1, Popup 2 Cancel, and Confirm `CN -> VI` clean `:relaunch` into `Cài Đặt` / `Ngôn ngữ: Tiếng Việt`.

## Checksum & File Info

| File | Exact Byte Size | Size | SHA-256 |
| :--- | :---: | :---: | :--- |
| `PvZ-Fusion-4.1-CN-EN-VI-B.0.8.apk` | `649,164,524` B | `619.09 MiB` (`649.2 MB`) | `ec6537eaf86912ae665871e1d9597dcdd3c7b991962df3a99e2f6feb7faae1f3` |

- **Unified Signing Certificate SHA-256:** `0240760843400889e49e0030ea741eace8e6e97d64b47c560d609438943339f2`

## Credits & Copyright Notice / Ghi công & Bản quyền

- **Full Credits & Official Sources:** [`CREDITS.md`](https://github.com/Heagon/plants-vs-zombies-fusion-android/blob/main/CREDITS.md)
- **Original Game (*Plants vs. Zombies: Fusion* / 植物大战僵尸融合版):** **LanPiaoPiaofly (蓝飘飘fly)** ([Official Bilibili](https://space.bilibili.com/3546619314178489) · [Fusion 4.1 Announcement](https://www.bilibili.com/opus/1265408295867252759)), **Gfishtus (机鱼吐司)**, **LanDie (蓝蝶)**, **MengLuo (梦珞)** & original team.
- **English & Multi-Language Translation (*PVZF-Translation*):** [PVZF-Translation](https://github.com/Teyliu/PVZF-Translation) · [Translator Mod Source](https://github.com/Teyliu/PVZFusionTranslation) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
- **Vietnamese Localization:** **Team CBD & Team Bloom** · `Shion`, `Cryda`, `JustNull` · Android v4.0.5.2 / v4.1 completion & unified multi-language packaging by **Heagon** (<https://github.com/Heagon>)
- **Open-Source Tools:** [UnityPy](https://github.com/K0lb3/UnityPy) · [fontTools](https://github.com/fonttools/fonttools) · [Pillow](https://python-pillow.org/) · [Liberation Fonts](https://github.com/liberationfonts/liberation-fonts) · [uber-apk-signer](https://github.com/patrickfav/uber-apk-signer)
- **Trademark & Non-Commercial Notice:** *Plants vs. Zombies* is a registered trademark of **PopCap Games, Inc. / Electronic Arts Inc.** (<https://www.ea.com/games/plants-vs-zombies>). This is a **100% free, ad-free, non-commercial** fan localization; all original rights remain with their respective owners.
