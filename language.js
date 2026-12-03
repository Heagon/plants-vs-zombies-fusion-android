import { refreshDownloads, setStatsFilter } from "./releases.js";

(() => {
  const text = {
    vi: {
      html: "vi", languages: "Ngôn ngữ", views: "Chế độ xem", title: "Tải PVZ cho Android",
      subtitle: "Chọn game để xem APK, hướng dẫn cài đặt và lịch sử build.",
      tabDownloads: "Tải APK", tabStats: "Thống kê",
      stable: "Bản ổn định", preview: "Bản preview", details: "Chi tiết APK", install: "Hướng dẫn cài",
      history: "Lịch sử build", footer: "Các dự án bản địa hóa cộng đồng của Heagon.",
      fusion: "Chọn bản ổn định hoặc trải nghiệm tính năng mới với bản preview.",
      gacha: "Bản Rút Thẻ với ba APK riêng theo ngôn ngữ.",
      classic: "Bản Lai Ghép Cổ Điển với thanh điều khiển cảm ứng.",
      remake: "Bản EN–VI đổi ngôn ngữ trong game và bản Trung riêng.",
      ultimate: "Bản Tinh Hoa tổng hợp nội dung đặc sắc với ba APK theo ngôn ngữ.",
      downloads: "{n} lượt tải", cardStats: "Lượt tải ({n})",
      kpiTotal: "Tổng lượt tải", kpiVersions: "Phiên bản đã phát hành", kpiGames: "Trò chơi",
      allGames: "Tất cả", previewTag: "Preview", versionsCount: "{n} phiên bản",
      colVersion: "Phiên bản", colDate: "Ngày phát hành", colEditions: "Chi tiết theo APK", colTotal: "Tổng",
      refresh: "Làm mới", refreshing: "Đang tải...", loading: "Đang tải số liệu từ GitHub...",
      rateLimited: "Đang hiển thị bản lưu tạm do giới hạn GitHub API."
    },
    en: {
      html: "en", languages: "Language", views: "View mode", title: "Download PVZ for Android",
      subtitle: "Choose a game to find its APKs, installation guide, and build history.",
      tabDownloads: "Downloads", tabStats: "Stats",
      stable: "Stable release", preview: "Preview release", details: "APK details", install: "Installation guide",
      history: "Build history", footer: "Community localization projects by Heagon.",
      fusion: "Choose the stable release or try new features in the preview.",
      gacha: "Gacha Edition with separate English, Vietnamese, and Chinese APKs.",
      classic: "Hybrid Classic with a floating touch-control bar.",
      remake: "Switch languages in the EN–VI edition or download the separate Chinese APK.",
      ultimate: "Ultimate Edition with separate English, Vietnamese, and Chinese APKs.",
      downloads: "{n} downloads", cardStats: "Downloads ({n})",
      kpiTotal: "Total downloads", kpiVersions: "Published releases", kpiGames: "Games",
      allGames: "All games", previewTag: "Preview", versionsCount: "{n} releases",
      colVersion: "Version", colDate: "Released", colEditions: "APK breakdown", colTotal: "Total",
      refresh: "Refresh", refreshing: "Refreshing...", loading: "Loading stats from GitHub...",
      rateLimited: "Showing cached counts due to GitHub API rate limits."
    },
    cn: {
      html: "zh-Hans", languages: "语言", views: "视图切换", title: "PVZ 安卓版下载",
      subtitle: "选择游戏，查看安装包、安装指南和构建历史。",
      tabDownloads: "下载安装包", tabStats: "下载统计",
      stable: "正式版", preview: "预览版", details: "安装包详情", install: "安装指南",
      history: "构建历史", footer: "由 Heagon 维护的社区本地化项目。",
      fusion: "选择正式版，或在预览版中体验新功能。",
      gacha: "抽卡版提供中文、越南语和英语安装包。",
      classic: "带悬浮触控栏的杂交经典版。",
      remake: "英越版支持游戏内切换语言，另提供独立中文版安装包。",
      ultimate: "精华版提供中文、越南语和英语三个独立安装包。",
      downloads: "{n} 次下载", cardStats: "下载量（{n}）",
      kpiTotal: "总下载量", kpiVersions: "已发布版本", kpiGames: "游戏数量",
      allGames: "全部游戏", previewTag: "预览版", versionsCount: "{n} 个版本",
      colVersion: "版本", colDate: "发布日期", colEditions: "各安装包明细", colTotal: "合计",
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
    const installLocale = project === "gacha" || project === "ultimate" ? "en" : readmeLocale;
    const section = { vi: "#vi-bản-việt-hóa", cn: "#cn-简体中文", en: "" }[installLocale];
    install.href = install.href.split("#")[0] + section;
  });

  const downloadsPanel = document.getElementById("view-downloads");
  const statsPanel = document.getElementById("view-stats");
  const viewTabs = [...document.querySelectorAll("[data-view]")];

  const setView = (view, gameFilter = null) => {
    const isStats = view === "stats";
    if (downloadsPanel) downloadsPanel.hidden = isStats;
    if (statsPanel) statsPanel.hidden = !isStats;
    viewTabs.forEach((tab) => {
      tab.setAttribute("aria-selected", String(tab.dataset.view === view));
    });
    if (isStats && gameFilter !== null) {
      setStatsFilter(gameFilter);
    }
    const url = new URL(location.href);
    if (isStats) url.searchParams.set("view", "stats");
    else url.searchParams.delete("view");
    history.replaceState(null, "", url);
  };

  viewTabs.forEach((tab) => {
    tab.addEventListener("click", () => setView(tab.dataset.view));
  });

  const refreshButton = document.getElementById("stats-refresh");
  if (refreshButton) {
    refreshButton.addEventListener("click", async () => {
      refreshButton.disabled = true;
      refreshButton.textContent = copy.refreshing;
      try {
        await refreshDownloads(copy, { force: true, onOpenStats: (project) => setView("stats", project) });
      } finally {
        refreshButton.textContent = copy.refresh;
        refreshButton.disabled = false;
      }
    });
  }

  const initialView = params.get("view") === "stats" ? "stats" : "downloads";
  const initialGame = params.get("game") || "all";
  if (initialView === "stats") setView("stats", initialGame);

  refreshDownloads(copy, {
    initialFilter: initialGame,
    onOpenStats: (project) => {
      setView("stats", project);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
})();
