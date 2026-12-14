import { refreshDownloads, setStatsFilter } from "./releases.js?v=20261215";

(() => {
  const text = {
    vi: {
      html: "vi", languages: "Ngôn ngữ", close: "Đóng", title: "Tải PVZ cho Android",
      subtitle: "Chọn game để xem APK, hướng dẫn cài đặt và lịch sử build.",
      stable: "Bản ổn định", preview: "Bản preview", details: "Chi tiết APK", install: "Hướng dẫn cài",
      history: "Lịch sử build", credits: "Ghi công (Credits)", apkAll: "Tải 1 APK (CN · EN · VI)", apkAllZh: "Tải 1 APK (EN · VI · ZH)",
      footer: "Dự án bản địa hóa cộng đồng phi thương mại (100% miễn phí) bởi Heagon · Ghi nhận tác giả gốc từng bản mod & EA / PopCap Games.",
      fusion: "Bản ổn định v4.0.5.2 & Preview v4.2 đều gộp 3 ngôn ngữ CN·EN·VI trong 1 APK — đổi trong Cài Đặt.",
      gacha: "Bản Rút Thẻ gộp 3 ngôn ngữ CN·EN·VI trong 1 APK — đổi trong Tùy Chọn với popup xác nhận.",
      classic: "Bản Lai Ghép Cổ Điển gộp 3 ngôn ngữ CN·EN·VI + nút điều khiển PAD — đổi trong Cài Đặt.",
      remake: "Bản Hybrid Remake gộp 3 ngôn ngữ CN·EN·VI trong 1 APK + điều khiển PAD — đổi nóng trong Cài Đặt.",
      ultimate: "Bản Tinh Hoa gộp 1 APK (EN · VI · 中文) — đổi ngôn ngữ trong Cài Đặt → Chung.",
      spatula: "Bản Xẻng Vàng gộp 3 ngôn ngữ CN·EN·VI trong 1 APK — đổi trong Cài Đặt với popup xác nhận.",
      shenren: "Bản Thần Nhân gộp 3 ngôn ngữ CN·EN·VI trong 1 APK — đổi trong Cài Đặt với popup xác nhận.",
      downloads: "{n} lượt tải", cardStats: "Lượt tải ({n})",
      footerStats: "Thống kê lượt tải ({n})", statsTitle: "Thống kê lượt tải",
      statsSummary: "{total} lượt tải · {versions} phiên bản · {games} game",
      allGames: "Tất cả", previewTag: "Preview", versionsCount: "{n} phiên bản",
      colVersion: "Phiên bản", colDate: "Ngày", colEditions: "Chi tiết theo APK", colTotal: "Tổng",
      refresh: "Làm mới", refreshing: "Đang tải...", loading: "Đang tải số liệu từ GitHub...",
      rateLimited: "Đang hiển thị bản lưu tạm do giới hạn GitHub API."
    },
    en: {
      html: "en", languages: "Language", close: "Close", title: "Download PVZ for Android",
      subtitle: "Choose a game to find its APKs, installation guide, and build history.",
      stable: "Stable release", preview: "Preview release", details: "APK details", install: "Installation guide",
      history: "Build history", credits: "Credits", apkAll: "Download All-in-One (CN · EN · VI)", apkAllZh: "Download All-in-One (EN · VI · ZH)",
      footer: "100% free, non-commercial community localization by Heagon · Honoring all original mod creators & EA / PopCap Games.",
      fusion: "Stable v4.0.5.2 & v4.2 Preview All-in-One APKs (CN·EN·VI) — switch inside Settings.",
      gacha: "Gacha Edition All-in-One APK (CN·EN·VI) — switch inside Options with confirmation popup.",
      classic: "Hybrid Classic All-in-One APK (CN·EN·VI) + PAD touch toolbar — switch inside Options.",
      remake: "Hybrid Remake All-in-One APK (CN·EN·VI) + PAD touch controls — instant switch in Options.",
      ultimate: "Ultimate Edition All-in-One APK (EN · VI · ZH) — switch in Options → General.",
      spatula: "Golden Spatula All-in-One APK (CN·EN·VI) — switch inside Options with confirmation popup.",
      shenren: "Shenren Edition All-in-One APK (CN·EN·VI) — switch inside Options with confirmation popup.",
      downloads: "{n} downloads", cardStats: "Downloads ({n})",
      footerStats: "Download stats ({n})", statsTitle: "Download statistics",
      statsSummary: "{total} downloads · {versions} releases · {games} games",
      allGames: "All games", previewTag: "Preview", versionsCount: "{n} releases",
      colVersion: "Version", colDate: "Date", colEditions: "APK breakdown", colTotal: "Total",
      refresh: "Refresh", refreshing: "Refreshing...", loading: "Loading stats from GitHub...",
      rateLimited: "Showing cached counts due to GitHub API rate limits."
    },
    cn: {
      html: "zh-Hans", languages: "语言", close: "关闭", title: "PVZ 安卓版下载",
      subtitle: "选择游戏，查看安装包、安装指南和构建历史。",
      stable: "正式版", preview: "预览版", details: "安装包详情", install: "安装指南",
      history: "构建历史", credits: "致谢名单 (Credits)", apkAll: "三语合一单包 (CN · EN · VI)", apkAllZh: "多语言合一单包 (EN · VI · ZH)",
      footer: "由 Heagon 维护的 100% 免费非商业社区本地化项目 · 致敬各改版原作者与 EA / PopCap Games。",
      fusion: "v4.0.5.2 正式版与 v4.2 预览版均已升级三语合一单包（CN·EN·VI）— 设置内弹窗切换语言。",
      gacha: "抽卡版三语合一单包（CN·EN·VI）— 选项内带确认弹窗无损切语。",
      classic: "杂交经典版三语合一单包（CN·EN·VI）+ PAD 触控栏 — 选项内弹窗切换语言。",
      remake: "杂交重制版三语合一单包（CN·EN·VI）+ PAD 触控 — 选项内即时无重启切换语言。",
      ultimate: "精华版多语言合一单包（EN · VI · 中文）— 选项 → 常规内切换语言。",
      spatula: "金铲铲版三语合一单包（CN·EN·VI）— 选项内带确认弹窗切换语言。",
      shenren: "神人版三语合一单包（CN·EN·VI）— 选项内带确认弹窗切换语言。",
      downloads: "{n} 次下载", cardStats: "下载量（{n}）",
      footerStats: "下载统计（{n}）", statsTitle: "下载统计",
      statsSummary: "{total} 次下载 · {versions} 个版本 · {games} 款游戏",
      allGames: "全部游戏", previewTag: "预览版", versionsCount: "{n} 个版本",
      colVersion: "版本", colDate: "日期", colEditions: "各安装包明细", colTotal: "合计",
      refresh: "刷新", refreshing: "刷新中...", loading: "正在从 GitHub 加载统计...",
      rateLimited: "受 GitHub API 频率限制，当前显示缓存数据。"
    }
  };

  const getLanguage = (locale) => {
    const prefix = locale?.toLowerCase().split("-")[0];
    if (prefix === "zh" || prefix === "cn") return "cn";
    return prefix === "vi" || prefix === "en" ? prefix : null;
  };
  const params = new URLSearchParams(location.search);
  const requested = params.get("lang");
  const detected = (navigator.languages || [navigator.language]).map(getLanguage).find(Boolean);
  const language = getLanguage(requested) || detected || "vi";
  const copy = text[language];

  document.documentElement.lang = copy.html;
  document.title = copy.title + " · Heagon";
  document.querySelectorAll("[data-copy]").forEach((element) => {
    if (copy[element.dataset.copy]) element.textContent = copy[element.dataset.copy];
  });
  document.querySelectorAll("[data-label]").forEach((element) => {
    if (copy[element.dataset.label]) element.setAttribute("aria-label", copy[element.dataset.label]);
  });
  document.querySelectorAll("[data-language]").forEach((link) => {
    if (link.dataset.language === language) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  document.querySelectorAll("[data-project]").forEach((card) => {
    const project = card.dataset.project;
    const readmeLocale = project === "hybrid-remake" && language === "cn" ? "en" : language;
    const readme = readmeLocale === "en" ? "README.md" : "README." + readmeLocale + ".md";
    card.querySelectorAll("[data-readme]").forEach((link) => {
      link.href = link.href.replace("README.vi.md", readme);
    });
    const install = card.querySelector("[data-install]");
    const installLocale = ["gacha", "ultimate", "golden-spatula", "shenren"].includes(project) ? "en" : readmeLocale;
    const section = { vi: "#vi-bản-việt-hóa", cn: "#cn-简体中文", en: "" }[installLocale];
    install.href = install.href.split("#")[0] + section;
  });

  const dialog = document.getElementById("stats-dialog");
  const closeBtn = document.getElementById("stats-close");
  const footerStats = document.getElementById("footer-stats");

  const openStats = (project = "all") => {
    setStatsFilter(project);
    if (dialog && !dialog.open) dialog.showModal();
  };

  if (closeBtn && dialog) {
    closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
  if (footerStats) {
    footerStats.addEventListener("click", () => openStats("all"));
  }

  const refreshButton = document.getElementById("stats-refresh");
  if (refreshButton) {
    refreshButton.addEventListener("click", async () => {
      refreshButton.disabled = true;
      refreshButton.textContent = copy.refreshing;
      try {
        await refreshDownloads(copy, { force: true, onOpenStats: openStats });
      } finally {
        refreshButton.textContent = copy.refresh;
        refreshButton.disabled = false;
      }
    });
  }

  refreshDownloads(copy, { onOpenStats: openStats });

  const autoRefresh = () => {
    if (document.visibilityState === "visible") {
      refreshDownloads(copy, { onOpenStats: openStats });
    }
  };
  document.addEventListener("visibilitychange", autoRefresh);
  window.addEventListener("focus", autoRefresh);
  window.setInterval(autoRefresh, 2 * 60 * 1000);
})();
