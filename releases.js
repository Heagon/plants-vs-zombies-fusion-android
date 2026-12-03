const editionPatterns = {
  vi: /-(?:Vietnamese|VI)(?:-|\.)/i,
  en: /-(?:English|EN)(?:-|\.)/i,
  "zh-Hans": /-(?:Chinese(?:-Raw)?|CN(?:-Raw)?)(?:-|\.)/i,
  "en-vi": /-EN-VI(?:-|\.)/i
};

const editionLabels = {
  vi: "Tiếng Việt",
  en: "English",
  "zh-Hans": "简体中文",
  "en-vi": "EN–VI"
};

function parseTag(tag) {
  const parts = /^v(\d+(?:\.\d+)*)(?:-[a-z\d.-]+)?-(B\.\d+(?:\.\d+)*)$/i.exec(tag);
  if (!parts) return null;
  const [, version, build] = parts;
  return {
    version,
    build,
    versionNumbers: version.split(".").map(Number),
    buildNumbers: build.slice(2).split(".").map(Number)
  };
}

function compareNumbers(left, right) {
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference) return difference;
  }
  return 0;
}

function compareVersions(left, right) {
  return compareNumbers(left.versionNumbers, right.versionNumbers)
    || compareNumbers(left.buildNumbers, right.buildNumbers);
}

function getEditionLabel(filename) {
  if (editionPatterns["en-vi"].test(filename)) return editionLabels["en-vi"];
  if (editionPatterns.vi.test(filename)) return editionLabels.vi;
  if (editionPatterns.en.test(filename)) return editionLabels.en;
  if (editionPatterns["zh-Hans"].test(filename)) return editionLabels["zh-Hans"];
  return filename.replace(/\.apk$/i, "");
}

function selectRelease(releases, channel, editions, repositoryUrl) {
  let best;
  for (const release of releases) {
    if (release.draft || !release.published_at || release.prerelease !== (channel === "preview")) continue;
    const tag = parseTag(release.tag_name);
    if (!tag || !Array.isArray(release.assets)) continue;
    const downloadPath = repositoryUrl + "/releases/download/" + release.tag_name + "/";
    const apks = release.assets.filter((asset) =>
      asset.state === "uploaded" && asset.size > 0 &&
      /^[a-z\d._-]+\.apk$/i.test(asset.name) &&
      asset.name.includes("-" + tag.version + "-") &&
      asset.name.endsWith("-" + tag.build + ".apk") &&
      asset.browser_download_url === downloadPath + asset.name
    );
    const assets = new Map();
    for (const edition of editions) {
      const matches = apks.filter((apk) => editionPatterns[edition].test(apk.name));
      if (matches.length === 1) {
        assets.set(edition, {
          url: matches[0].browser_download_url,
          downloads: Number(matches[0].download_count) || 0
        });
      }
    }
    // A release updates the group only after every displayed edition has an APK.
    if (assets.size !== editions.length || new Set([...assets.values()].map((a) => a.url)).size !== editions.length) continue;
    const order = best ? compareVersions(tag, best.tag) : 1;
    if (order > 0 || (order === 0 && release.published_at > best.publishedAt)) {
      const totalDownloads = [...assets.values()].reduce((sum, item) => sum + item.downloads, 0);
      best = { tag, name: release.tag_name, publishedAt: release.published_at, assets, totalDownloads };
    }
  }
  return best;
}

const CACHE_TTL_MS = 10 * 60 * 1000;

function readCache(key) {
  for (const storage of [localStorage, sessionStorage]) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.releases)) return parsed;
    } catch {}
  }
  return null;
}

function writeCache(key, releases) {
  const slim = releases.map((r) => ({
    tag_name: r.tag_name,
    draft: Boolean(r.draft),
    prerelease: Boolean(r.prerelease),
    published_at: r.published_at,
    assets: Array.isArray(r.assets)
      ? r.assets
          .filter((a) => /\.apk$/i.test(a.name))
          .map((a) => ({
            name: a.name,
            state: a.state,
            size: a.size,
            browser_download_url: a.browser_download_url,
            download_count: Number(a.download_count) || 0
          }))
      : []
  }));
  const payload = JSON.stringify({ savedAt: Date.now(), releases: slim });
  try {
    localStorage.setItem(key, payload);
  } catch {
    try {
      sessionStorage.setItem(key, payload);
    } catch {}
  }
}

async function fetchReleases(repository, force = false) {
  const key = "pvz-releases-v2:" + repository;
  const cached = readCache(key);
  if (!force && cached && Date.now() - cached.savedAt < CACHE_TTL_MS) {
    return { releases: cached.releases, rateLimited: false };
  }
  try {
    const response = await fetch("https://api.github.com/repos/" + repository + "/releases?per_page=100", {
      signal: AbortSignal.timeout(7000)
    });
    if (!response.ok) {
      const rateLimited = response.status === 403 || response.status === 429;
      return { releases: cached?.releases || null, rateLimited };
    }
    const releases = await response.json();
    if (!Array.isArray(releases)) {
      return { releases: cached?.releases || null, rateLimited: false };
    }
    writeCache(key, releases);
    return { releases, rateLimited: false };
  } catch {
    return { releases: cached?.releases || null, rateLimited: false };
  }
}

function setApkCount(link, count, formatter, labels) {
  let badge = link.querySelector(".apk-count");
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "apk-count";
    link.append(badge);
  }
  const formatted = formatter.format(count);
  badge.textContent = formatted;
  badge.title = labels.downloads.replace("{n}", formatted);
}

function setReleaseTotal(section, count, formatter, labels) {
  const heading = section.querySelector(".release-heading");
  let meta = heading.querySelector(".release-meta");
  const version = heading.querySelector(".version");
  if (!meta && version) {
    meta = document.createElement("span");
    meta.className = "release-meta";
    version.replaceWith(meta);
    meta.append(version);
  }
  if (!meta) return;
  let totalEl = meta.querySelector(".release-downloads");
  if (!totalEl) {
    totalEl = document.createElement("span");
    totalEl.className = "release-downloads";
    meta.append(totalEl);
  }
  const formatted = formatter.format(count);
  totalEl.textContent = "↓ " + formatted;
  totalEl.title = labels.downloads.replace("{n}", formatted);
  totalEl.setAttribute("aria-label", labels.downloads.replace("{n}", formatted));
}

function renderVersionStats(card, releases, repositoryUrl, formatter, dateFormatter, labels) {
  const validReleases = [];
  let gameTotal = 0;

  for (const release of releases) {
    if (release.draft || !release.published_at || !Array.isArray(release.assets)) continue;
    const apks = release.assets.filter((asset) =>
      asset.state === "uploaded" && asset.size > 0 && /\.apk$/i.test(asset.name)
    );
    if (!apks.length) continue;
    const total = apks.reduce((sum, asset) => sum + (Number(asset.download_count) || 0), 0);
    gameTotal += total;
    validReleases.push({ release, apks, total });
  }

  // Per-game total badge in heading
  const heading = card.querySelector(".game-heading");
  let gameMeta = heading.querySelector(".game-meta");
  const editionsEl = heading.querySelector(".editions");
  if (!gameMeta && editionsEl) {
    gameMeta = document.createElement("span");
    gameMeta.className = "game-meta";
    editionsEl.replaceWith(gameMeta);
    gameMeta.append(editionsEl);
  }
  if (gameMeta) {
    let badge = gameMeta.querySelector(".game-downloads");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "game-downloads";
      gameMeta.append(badge);
    }
    badge.textContent = labels.downloads.replace("{n}", formatter.format(gameTotal));
  }

  // Expandable per-version breakdown
  const existing = card.querySelector(".version-stats");
  const wasOpen = existing ? existing.open : false;
  if (!validReleases.length) {
    if (existing) existing.remove();
    return gameTotal;
  }

  const details = existing || document.createElement("details");
  details.className = "version-stats";
  details.open = wasOpen;
  details.replaceChildren();

  const summary = document.createElement("summary");
  summary.textContent = labels.versionStats.replace("{n}", formatter.format(validReleases.length));
  details.append(summary);

  const list = document.createElement("ul");
  list.className = "version-list";

  for (const { release, apks, total } of validReleases) {
    const item = document.createElement("li");
    item.className = "version-item";

    const head = document.createElement("div");
    head.className = "version-row-head";

    const left = document.createElement("span");
    left.className = "version-row-left";

    const tagLink = document.createElement("a");
    tagLink.className = "version-tag";
    tagLink.href = repositoryUrl + "/releases/tag/" + release.tag_name;
    tagLink.textContent = release.tag_name;
    left.append(tagLink);

    if (release.prerelease) {
      const pre = document.createElement("span");
      pre.className = "version-badge";
      pre.textContent = labels.previewTag;
      left.append(pre);
    }

    const right = document.createElement("span");
    right.className = "version-row-right";

    const dateEl = document.createElement("span");
    dateEl.className = "version-date";
    dateEl.textContent = dateFormatter.format(new Date(release.published_at));

    const totalEl = document.createElement("span");
    totalEl.className = "version-total";
    const formattedTotal = formatter.format(total);
    totalEl.textContent = "↓ " + formattedTotal;
    totalEl.title = labels.downloads.replace("{n}", formattedTotal);

    right.append(dateEl, totalEl);
    head.append(left, right);
    item.append(head);

    const apkRow = document.createElement("div");
    apkRow.className = "version-apks";
    for (const apk of apks) {
      const chip = document.createElement("a");
      chip.className = "version-apk";
      chip.href = apk.browser_download_url;
      chip.title = apk.name;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = getEditionLabel(apk.name);

      const countSpan = document.createElement("span");
      countSpan.className = "apk-count";
      countSpan.textContent = formatter.format(Number(apk.download_count) || 0);

      chip.append(labelSpan, countSpan);
      apkRow.append(chip);
    }
    item.append(apkRow);
    list.append(item);
  }

  details.append(list);
  if (!existing) {
    const resources = card.querySelector(".resources");
    if (resources) resources.before(details);
    else card.querySelector(".game-content").append(details);
  }

  return gameTotal;
}

async function refreshCard(card, labels, formatter, dateFormatter, force) {
  const project = card.dataset.project;
  const repository = "Heagon/plants-vs-zombies-" + project + "-android";
  const repositoryUrl = "https://github.com/" + repository;
  const { releases, rateLimited } = await fetchReleases(repository, force);
  if (!releases) return { total: null, rateLimited };

  const downloads = card.querySelector(".downloads");
  const stable = downloads.querySelector(".stable");
  const editions = [...stable.querySelectorAll(".apk")].map((link) => link.lang || "en-vi");
  for (const channel of ["stable", "preview"]) {
    const release = selectRelease(releases, channel, editions, repositoryUrl);
    if (!release) continue;
    const current = downloads.querySelector("." + channel);
    const currentTag = current && parseTag(current.querySelector(".version").href.split("/").at(-1));
    if (currentTag && compareVersions(release.tag, currentTag) < 0) continue;

    const section = current || stable.cloneNode(true);
    const id = project + "-" + channel;
    section.className = "release " + channel;
    section.setAttribute("aria-labelledby", id);
    section.querySelector(".release-heading").id = id;
    const status = section.querySelector(".status");
    status.dataset.copy = channel;
    status.textContent = labels[channel];
    const version = section.querySelector(".version");
    version.href = repositoryUrl + "/releases/tag/" + release.name;
    version.textContent = "v" + release.tag.version + " · " + release.tag.build;
    setReleaseTotal(section, release.totalDownloads, formatter, labels);
    for (const link of section.querySelectorAll(".apk")) {
      const asset = release.assets.get(link.lang || "en-vi");
      if (!asset) continue;
      link.href = asset.url;
      setApkCount(link, asset.downloads, formatter, labels);
    }
    if (!current) downloads.append(section);
  }

  const total = renderVersionStats(card, releases, repositoryUrl, formatter, dateFormatter, labels);
  return { total, rateLimited };
}

export async function refreshDownloads(labels, { force = false } = {}) {
  const locale = labels.html === "zh-Hans" ? "zh-CN" : labels.html || "vi";
  const formatter = new Intl.NumberFormat(locale);
  const dateFormatter = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" });

  // The HTML already contains a verified set of links for offline or rate-limited visits.
  const cards = [...document.querySelectorAll("[data-project]")];
  const results = await Promise.allSettled(
    cards.map((card) => refreshCard(card, labels, formatter, dateFormatter, force))
  );

  let grandTotal = 0;
  let loadedCount = 0;
  let anyRateLimited = false;
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    if (result.value.rateLimited) anyRateLimited = true;
    if (typeof result.value.total === "number") {
      grandTotal += result.value.total;
      loadedCount++;
    }
  }

  const statsBar = document.getElementById("stats-bar");
  const statsTotal = document.getElementById("stats-total");
  const statsNote = document.getElementById("stats-note");
  if (statsBar && statsTotal && loadedCount > 0) {
    statsTotal.textContent = labels.totalDownloads.replace("{n}", formatter.format(grandTotal));
    statsBar.hidden = false;
  }
  if (statsNote) {
    if (anyRateLimited) {
      statsNote.textContent = labels.rateLimited;
      statsNote.hidden = false;
    } else {
      statsNote.hidden = true;
    }
  }
}
