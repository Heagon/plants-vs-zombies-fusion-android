import { refreshDownloads } from "./releases.js";

(() => {
  const text = {
    vi: {
      html: "vi", languages: "Ngôn ngữ", title: "Tải PVZ cho Android",
      subtitle: "Chọn game để xem APK, hướng dẫn cài đặt và lịch sử build.",
      stable: "Bản ổn định", preview: "Bản preview", details: "Chi tiết APK", install: "Hướng dẫn cài",
      history: "Lịch sử build", footer: "Các dự án bản địa hóa cộng đồng của Heagon.",
      fusion: "Chọn bản ổn định hoặc trải nghiệm tính năng mới với bản preview.",
      gacha: "Bản Rút Thẻ với ba APK riêng theo ngôn ngữ.",
      classic: "Bản Lai Ghép Cổ Điển với thanh điều khiển cảm ứng.",
      remake: "Bản EN–VI đổi ngôn ngữ trong game và bản Trung riêng.",
      ultimate: "Bản Tinh Hoa tổng hợp nội dung đặc sắc với ba APK theo ngôn ngữ.",
      downloads: "{n} lượt tải", totalDownloads: "Tổng lượt tải: {n}",
      versionStats: "Thống kê từng phiên bản ({n})", previewTag: "Preview",
      refresh: "Làm mới", refreshing: "Đang tải...",
      rateLimited: "Một số số liệu đang dùng bản lưu tạm (giới hạn GitHub API)."
    },
    en: {
      html: "en", languages: "Language", title: "Download PVZ for Android",
      subtitle: "Choose a game to find its APKs, installation guide, and build history.",
      stable: "Stable release", preview: "Preview release", details: "APK details", install: "Installation guide",
      history: "Build history", footer: "Community localization projects by Heagon.",
      fusion: "Choose the stable release or try new features in the preview.",
      gacha: "Gacha Edition with separate English, Vietnamese, and Chinese APKs.",
      classic: "Hybrid Classic with a floating touch-control bar.",
      remake: "Switch languages in the EN–VI edition or download the separate Chinese APK.",
      ultimate: "Ultimate Edition with separate English, Vietnamese, and Chinese APKs.",
      downloads: "{n} downloads", totalDownloads: "Total downloads: {n}",
      versionStats: "Downloads by version ({n})", previewTag: "Preview",
      refresh: "Refresh", refreshing: "Refreshing...",
      rateLimited: "Some counts are cached due to GitHub API rate limits."
    },
    cn: {
      html: "zh-Hans", languages: "语言", title: "PVZ 安卓版下载",
      subtitle: "选择游戏，查看安装包、安装指南和构建历史。",
      stable: "正式版", preview: "预览版", details: "安装包详情", install: "安装指南",
      history: "构建历史", footer: "由 Heagon 维护的社区本地化项目。",
      fusion: "选择正式版，或在预览版中体验新功能。",
      gacha: "抽卡版提供中文、越南语和英语安装包。",
      classic: "带悬浮触控栏的杂交经典版。",
      remake: "英越版支持游戏内切换语言，另提供独立中文版安装包。",
      ultimate: "精华版提供中文、越南语和英语三个独立安装包。",
      downloads: "{n} 次下载", totalDownloads: "总下载量：{n}",
      versionStats: "各版本下载统计（{n}）", previewTag: "预览版",
      refresh: "刷新", refreshing: "刷新中...",
      rateLimited: "受 GitHub API 频率限制，部分数据使用缓存。"
    }
  };

  const getLanguage = (locale) => {
    const prefix = locale?.toLowerCase().split("-")[0];
    if (prefix === "zh" || prefix === "cn") return "cn";
    return prefix === "vi" || prefix === "en" ? prefix : null;
  };
  const requested = new URLSearchParams(location.search).get("lang");
  const detected = (navigator.languages || [navigator.language]).map(getLanguage).find(Boolean);
  const language = getLanguage(requested) || detected || "vi";
  const copy = text[language];

  document.documentElement.lang = copy.html;
  document.title = copy.title + " · Heagon";
  document.querySelectorAll("[data-copy]").forEach((element) => {
    element.textContent = copy[element.dataset.copy];
  });
  document.querySelector("[data-label=languages]").setAttribute("aria-label", copy.languages);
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
  const refreshButton = document.getElementById("stats-refresh");
  if (refreshButton) {
    refreshButton.addEventListener("click", async () => {
      refreshButton.disabled = true;
      refreshButton.textContent = copy.refreshing;
      try {
        await refreshDownloads(copy, { force: true });
      } finally {
        refreshButton.textContent = copy.refresh;
        refreshButton.disabled = false;
      }
    });
  }
  refreshDownloads(copy);
})();
