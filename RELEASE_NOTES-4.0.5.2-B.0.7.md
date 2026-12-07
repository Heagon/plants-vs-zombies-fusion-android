# PvZ Fusion v4.0.5.2 Stable — All-in-One Multi-Language (`CN + EN + VI`) · Build `B.0.7`

## Highlights / Điểm nổi bật

- **One Unified APK for All 3 Languages (`Tiếng Việt` · `English` · `简体中文`):** Single **`590.77 MiB` (`619.5 MB`)** APK merging the **untouched `Chinese-Raw` (`B.0.1`)**, **complete `English` (`B.0.3`)**, and **complete `Tiếng Việt` (`B.0.5`)** editions via Pure-Java UnityFS Streaming Delta Engine + built-in **Settings 2-step Language Switcher** (`Cài Đặt` / `Settings` / `设置` -> Choose Language -> Confirm / Cancel, zero floating corner pill).
- **Complete Vietnamese Deep Audit & Polish (`B.0.4`–`B.0.5`):**
  - Added **+68 missing metadata translations**: Magic Brush (`[神笔马良]`) error notice, save/load/search error dialogs, Zen Garden save migration status, and full Rhythm Beat Editor UI & C# export comments (`0` unexpected CJK strings remaining).
  - Fixed all **5 leaked English sentences** (`705CustomIZ4-7B`, `515CustomIZ5-10`, `706CustomIZ4-8B`), removed stray `制作` in `309CustomIZ3-5-2`, and fixed Vietnamese typos in `201CustomIZ` & `401CustomIZ` tips (`0` EN leaks across all `TextAsset`s & `0` CJK across UI `MonoBehaviour`s).
  - Redrew/cleaned **8 UI textures** with 4x supersampling (`SelectorScreen_WoodSign2_press` without leftover green `IF`/`RE`, `SelectorScreen_StartAdventure_Button1`/`Highlight`, `SelectorScreen_Survival_button`/`highlight`, `SelectorScreen_Travel`, `award1`, and `图标`).
- **Complete English Localization Polish (`B.0.2`–`B.0.3`):**
  - Eliminated all **19 remaining single-character Chinese units/UI words** (`年/月/日/时/分/秒/次/元/开/关/是/否/真/假/大/平/扣/你/被`) and **5 Rhythm Beat Editor C# comments** (`0` leftover units, `0` unexpected non-log CJK literals).
- **All 26 `CustomIZ` Card Labels Localized in Both `[VI]` and `[EN]`:** Synchronized both `TextAsset.m_Name` and UTF-8 sorted `ResourceManager.m_Container` (`92/92` parity, `0` CJK left in Puzzle / `CustomIZ` level cards while preserving save keys).
- **100% Save-Safe In-Place Update (`adb install -r`):** Identical package ID (`com.LanPiaoPiao.PlantsVsZombiesRH`), `versionCode=1`, and unified Release Keystore — install cleanly over `v4.0.5.2-B.0.1` without losing `playerData.json`, verified live on **TECNO LG8n** (`Android 12`, `Player` save preserved).

## Checksum & Build Provenance

| File | Exact Byte Size | Size | SHA-256 |
| :--- | :---: | :---: | :--- |
| `PvZ-Fusion-4.0.5.2-CN-EN-VI-B.0.7.apk` | `619,471,866` B | `590.77 MiB` (`619.5 MB`) | `9e6827d778f1d294975c011802f2360b9788315308e9c1e365d1a063e25ee8b9` |

- **Unified Signing Certificate SHA-256:** `0240760843400889e49e0030ea741eace8e6e97d64b47c560d609438943339f2`
- **Source Workspace Commit:** `4924daf` (component APKs: `Chinese-Raw B.0.1` untouched + `English B.0.3` + `Vietnamese B.0.5`)

## Credits & Copyright Notice / Ghi công & Bản quyền

- **Full Credits & Official Sources:** [`CREDITS.md`](https://github.com/Heagon/plants-vs-zombies-fusion-android/blob/main/CREDITS.md)
- **Original Game (*Plants vs. Zombies: Fusion* / 植物大战僵尸融合版):** **LanPiaoPiaofly (蓝飘飘fly)** ([Official Bilibili](https://space.bilibili.com/3546619314178489) · [Fusion 4.0.5 Announcement](https://www.bilibili.com/opus/1253888471987126338)), **Gfishtus (机鱼吐司)**, **LanDie (蓝蝶)**, **MengLuo (梦珞)** & original team.
- **English & Multi-Language Translation (*PVZF-Translation*):** [PVZF-Translation](https://github.com/Teyliu/PVZF-Translation) · [Translator Mod Source](https://github.com/Teyliu/PVZFusionTranslation) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
- **Vietnamese Localization:** **Team CBD & Team Bloom** · `Shion`, `Cryda`, `JustNull` · Android v4.0.5.2 / v4.1 completion, UI texture cleanup & unified multi-language packaging by **Heagon** (<https://github.com/Heagon>)
- **Open-Source Tools:** [UnityPy](https://github.com/K0lb3/UnityPy) · [fontTools](https://github.com/fonttools/fonttools) · [Pillow](https://python-pillow.org/) · [Liberation Fonts](https://github.com/liberationfonts/liberation-fonts) · [uber-apk-signer](https://github.com/patrickfav/uber-apk-signer)
- **Trademark & Non-Commercial Notice:** *Plants vs. Zombies* is a registered trademark of **PopCap Games, Inc. / Electronic Arts Inc.** (<https://www.ea.com/games/plants-vs-zombies>). This is a **100% free, ad-free, non-commercial** fan localization; all original rights remain with their respective owners.
