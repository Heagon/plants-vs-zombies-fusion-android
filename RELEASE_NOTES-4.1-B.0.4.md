# PvZ Fusion v4.1 — All-in-One Multi-Language (`CN + EN + VI`) · Build `B.0.4`

## Highlights / Điểm nổi bật

- **One APK for All 3 Languages (`Tiếng Việt` · `English` · `简体中文`):** Merges all three verified `B.0.3` editions (including the Android 13 `TalentNode` `SIGTRAP` hotfix and full v4.1 EN/VI localization) into a single **`617.96 MB`** APK — only **+26.51 MB** over CN-Raw, saving **~1.16 GB** compared to downloading 3 separate APKs!
- **Pure-Java UnityFS v8 Streaming Delta Engine + Official Unity OBB Mounting:**
  - **简体中文 (CN):** Instant launch using a 0-byte POSIX symlink to the base APK — zero extra storage.
  - **Tiếng Việt (VI) & English (EN):** Streams the ~11.3 MB binary delta over the ~1.5 GB uncompressed UnityFS bundle using <16 MB RAM (~21s first-time patch on TECNO LG8n, bit-exact SHA-256 verified), caches locally, and opens instantly on subsequent launches.
  - Built-in dark-themed Language Picker + draggable translucent corner pill (`VI` / `EN` / `中文`) to switch languages anytime with clean process restart.
- **100% Save-Safe In-Place Update:** Same package ID (`com.LanPiaoPiao.PlantsVsZombiesRH`), `versionCode=1`, and unified Release Keystore — install directly over `B.0.3` (`EN`, `VI`, or `CN-Raw`) without losing `playerData.json` or `LevelData`.
- **Real-Device Verified (TECNO LG8n · Android 12):** Full `VI ↔ EN ↔ CN` round-trip, startup changelog + `global-metadata.dat` version check verified, `zipalign -p 4` & v1/v2/v3 signature verified, 0 crashes.

## Checksum & File Info

| File | Size | SHA-256 |
| :--- | ---: | :--- |
| `PvZ-Fusion-4.1-CN-EN-VI-B.0.4.apk` | `647,978,965` B (`617.96 MB`) | `3ea04f819e3edac19c495ad6db4e2e31f3c0356036bd8aca81fbdbfde41f0a2b` |

- **Unified Signing Certificate SHA-256:** `0240760843400889e49e0030ea741eace8e6e97d64b47c560d609438943339f2`

## Credits & Copyright Notice / Ghi công & Bản quyền

- **Full Credits & Official Sources:** [`CREDITS.md`](https://github.com/Heagon/plants-vs-zombies-fusion-android/blob/main/CREDITS.md)
- **Original Game (*Plants vs. Zombies: Fusion* / 植物大战僵尸融合版):** **LanPiaoPiaofly (蓝飘飘fly)** ([Official Bilibili](https://space.bilibili.com/3546619314178489) · [Fusion 4.1 Announcement](https://www.bilibili.com/opus/1265408295867252759)), **Gfishtus (机鱼吐司)**, **LanDie (蓝蝶)**, **MengLuo (梦珞)** & original team.
- **English & Multi-Language Translation (*PVZF-Translation*):** [PVZF-Translation](https://github.com/Teyliu/PVZF-Translation) · [Translator Mod Source](https://github.com/Teyliu/PVZFusionTranslation) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
- **Vietnamese Localization:** **Team CBD & Team Bloom** · `Shion`, `Cryda`, `JustNull` · Android v4.0.5.2 / v4.1 completion & unified multi-language packaging by **Heagon** ([GitHub](https://github.com/Heagon))
- **Open-Source Tools:** [UnityPy](https://github.com/K0lb3/UnityPy) · [fontTools](https://github.com/fonttools/fonttools) · [Pillow](https://python-pillow.org/) · [Liberation Fonts](https://github.com/liberationfonts/liberation-fonts) · [uber-apk-signer](https://github.com/patrickfav/uber-apk-signer)
- **Trademark & Non-Commercial Notice:** *Plants vs. Zombies* is a registered trademark of **PopCap Games, Inc. / Electronic Arts Inc.** (<https://www.ea.com/games/plants-vs-zombies>). This is a **100% free, ad-free, non-commercial** fan localization; all original rights remain with their respective owners.
