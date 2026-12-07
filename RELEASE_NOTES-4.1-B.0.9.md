# PvZ Fusion v4.1 Preview — All-in-One Multi-Language (`CN + EN + VI`) · Build `B.0.9`

## Highlights / Điểm nổi bật

- **One Unified APK for All 3 Languages (`Tiếng Việt` · `English` · `简体中文`):** Single **`619.21 MiB` (`649.3 MB`)** APK merging the **untouched `Chinese-Raw` (`B.0.3`)**, **`English` (`B.0.4`)**, and **`Tiếng Việt` (`B.0.4`)** editions via Pure-Java UnityFS v8 Streaming Delta Engine (<16 MB RAM) + built-in **Settings 2-step Language Switcher** (`语言：简体中文` / `Language: English` / `Ngôn ngữ: Tiếng Việt` -> Confirm / Cancel, zero floating pill) + Android 13 / Nubia `TalentNode` crash fix.
- **Zero Untranslated Chinese Units or `CustomIZ` Card Labels Across Both `[VI]` and `[EN]`:**
  - Localized all **26 `CustomIZ` card labels** in both `[VI]` and `[EN]` (`TextAsset.m_Name` + UTF-8 sorted `ResourceManager.m_Container`, `92/92` parity, `0` CJK card titles).
  - Translated all **19 remaining single-character Chinese units/UI words** (`年/月/日/时/分/秒/次/元/开/关/是/否/真/假/大/平/扣/你/被`) and **5 Rhythm Beat Editor C# comments** in `[EN]` (`0` leftover units, `0` unexpected non-log CJK literals).
  - Applied full `[VI]` polish from the deep audit: **742 plants / 238 zombies / 48 mechanics** (`0` kept), **+68 metadata strings**, **5 leaked EN lines + `制作` fixed in `CustomIZ`**, **2 VI tips typo fixes** (`201CustomIZ`, `401CustomIZ`), **8 redrawn UI textures** (`4x` supersampled, crisp Vietnamese fonts), `0` EN leaks in `TextAsset`s, and `0` CJK in UI `MonoBehaviour`s.
- **100% Save-Safe In-Place Update (`adb install -r`):** Identical package ID (`com.LanPiaoPiao.PlantsVsZombiesRH`), `versionCode=1`, and unified Release Keystore — update directly over prior `v4.1` builds without losing `playerData.json`. *(Back up saves separately if switching between `4.0.5.2` and `4.1`.)*

## Checksum & Build Provenance

| File | Exact Byte Size | Size | SHA-256 |
| :--- | :---: | :---: | :--- |
| `PvZ-Fusion-4.1-CN-EN-VI-B.0.9.apk` | `649,287,409` B | `619.21 MiB` (`649.3 MB`) | `8a2d8382a0f2531bd5ca62ffaebe5404474c28a966eb6d2cf0450d5b62288460` |

- **Unified Signing Certificate SHA-256:** `0240760843400889e49e0030ea741eace8e6e97d64b47c560d609438943339f2`
- **Source Workspace Commit:** `4924daf` (component APKs: `Chinese-Raw B.0.3` untouched + `English B.0.4` + `Vietnamese B.0.4`)

## Credits & Copyright Notice / Ghi công & Bản quyền

- **Full Credits & Official Sources:** [`CREDITS.md`](https://github.com/Heagon/plants-vs-zombies-fusion-android/blob/main/CREDITS.md)
- **Original Game (*Plants vs. Zombies: Fusion* / 植物大战僵尸融合版):** **LanPiaoPiaofly (蓝飘飘fly)** ([Official Bilibili](https://space.bilibili.com/3546619314178489) · [Fusion 4.1 Announcement](https://www.bilibili.com/opus/1265408295867252759)), **Gfishtus (机鱼吐司)**, **LanDie (蓝蝶)**, **MengLuo (梦珞)** & original team.
- **English & Multi-Language Translation (*PVZF-Translation*):** [PVZF-Translation](https://github.com/Teyliu/PVZF-Translation) · [Translator Mod Source](https://github.com/Teyliu/PVZFusionTranslation) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
- **Vietnamese Localization:** **Team CBD & Team Bloom** · `Shion`, `Cryda`, `JustNull` · Android v4.0.5.2 / v4.1 completion, UI texture cleanup & unified multi-language packaging by **Heagon** (<https://github.com/Heagon>)
- **Open-Source Tools:** [UnityPy](https://github.com/K0lb3/UnityPy) · [fontTools](https://github.com/fonttools/fonttools) · [Pillow](https://python-pillow.org/) · [Liberation Fonts](https://github.com/liberationfonts/liberation-fonts) · [uber-apk-signer](https://github.com/patrickfav/uber-apk-signer)
- **Trademark & Non-Commercial Notice:** *Plants vs. Zombies* is a registered trademark of **PopCap Games, Inc. / Electronic Arts Inc.** (<https://www.ea.com/games/plants-vs-zombies>). This is a **100% free, ad-free, non-commercial** fan localization; all original rights remain with their respective owners.
