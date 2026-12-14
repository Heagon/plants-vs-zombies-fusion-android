const editionPatterns = {
  "cn-en-vi": /-CN-EN-VI(?:-|\.)/i,
  "en-vi-zh": /-EN-VI-ZH(?:-|\.)/i,
  "en-vi": /-EN-VI(?:-|\.)/i,
  vi: /-(?:Vietnamese|VI)(?:-|\.)/i,
  en: /-(?:English|EN)(?:-|\.)/i,
  "zh-Hans": /-(?:Chinese(?:-Raw)?|CN(?:-Raw)?)(?:-|\.)/i
};

const editionLabels = {
  "cn-en-vi": "CN · EN · VI",
  "en-vi-zh": "EN · VI · ZH",
  "en-vi": "EN–VI",
  vi: "Tiếng Việt",
  en: "English",
  "zh-Hans": "简体中文"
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
  if (editionPatterns["cn-en-vi"].test(filename)) return editionLabels["cn-en-vi"];
  if (editionPatterns["en-vi-zh"].test(filename)) return editionLabels["en-vi-zh"];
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

const CACHE_TTL_MS = 60 * 1000;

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

function writeCache(key, releases, etag = null) {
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
  const payload = JSON.stringify({ savedAt: Date.now(), etag: etag || null, releases: slim });
  try {
    localStorage.setItem(key, payload);
  } catch {
    try {
      sessionStorage.setItem(key, payload);
    } catch {}
  }
}

function getExpectedReleases(card) {
  const downloads = card.querySelector(".downloads");
  if (!downloads) return [];
  const expected = [];
  for (const channel of ["stable", "preview"]) {
    const current = downloads.querySelector("." + channel);
    if (!current) continue;
    const tagName = current.querySelector(".version")?.href?.split("/").at(-1) || "";
    const parsed = parseTag(tagName);
    const editions = [...current.querySelectorAll(".apk")].map((link) => link.dataset.edition || link.lang || "en-vi");
    expected.push({ channel, tagName, parsed, editions });
  }
  return expected;
}

function hasExpectedReleases(releases, expected, repositoryUrl) {
  if (!Array.isArray(releases)) return false;
  for (const item of expected) {
    if (!item.parsed) continue;
    const found = selectRelease(releases, item.channel, item.editions, repositoryUrl);
    if (!found || compareVersions(found.tag, item.parsed) < 0) return false;
  }
  return true;
}

function mergeReleases(releases, extras) {
  if (!extras.length) return releases;
  const byTag = new Map();
  for (const extra of extras) {
    if (extra?.tag_name) byTag.set(extra.tag_name, extra);
  }
  const merged = [...byTag.values()];
  for (const release of releases) {
    if (release?.tag_name && !byTag.has(release.tag_name)) {
      merged.push(release);
    }
  }
  return merged;
}

async function fetchReleaseByTag(repository, tagName) {
  try {
    const response = await fetch(
      "https://api.github.com/repos/" + repository + "/releases/tags/" + encodeURIComponent(tagName),
      { cache: "no-store", signal: AbortSignal.timeout(7000) }
    );
    if (!response.ok) {
      const rateLimited = response.status === 403 || response.status === 429;
      return { release: null, rateLimited };
    }
    const release = await response.json();
    if (!release || typeof release !== "object" || Array.isArray(release) || !release.tag_name) {
      return { release: null, rateLimited: false };
    }
    return { release, rateLimited: false };
  } catch {
    return { release: null, rateLimited: false };
  }
}

async function fetchReleases(repository, force = false, expected = [], repositoryUrl = "") {
  const key = "pvz-releases-v4:" + repository;
  const cached = readCache(key);
  const cacheComplete = hasExpectedReleases(cached?.releases, expected, repositoryUrl);
  if (!force && cached && Date.now() - cached.savedAt < CACHE_TTL_MS && cacheComplete) {
    return { releases: cached.releases, rateLimited: false };
  }

  let releases = null;
  let etag = null;
  let rateLimited = false;
  let shouldCache = false;

  try {
    const headers = {};
    if (!force && cached?.etag && cacheComplete) {
      headers["If-None-Match"] = cached.etag;
    }
    const response = await fetch("https://api.github.com/repos/" + repository + "/releases?per_page=100", {
      cache: "no-store",
      headers,
      signal: AbortSignal.timeout(7000)
    });
    if (response.status === 304 && cached?.releases) {
      releases = cached.releases;
      etag = cached.etag || null;
      shouldCache = true;
    } else if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) {
        releases = data;
        etag = response.headers?.get("ETag") || null;
        shouldCache = true;
      }
    } else {
      rateLimited = response.status === 403 || response.status === 429;
    }
  } catch {}

  if (!releases) {
    releases = cached?.releases || null;
  }

  if (!rateLimited && Array.isArray(releases)) {
    const missingTags = [];
    for (const item of expected) {
      if (!item.parsed) continue;
      const found = selectRelease(releases, item.channel, item.editions, repositoryUrl);
      if (!found || compareVersions(found.tag, item.parsed) < 0) {
        if (!missingTags.includes(item.tagName)) missingTags.push(item.tagName);
      }
    }
    if (missingTags.length > 0) {
      const extras = [];
      for (const tagName of missingTags) {
        const tagResult = await fetchReleaseByTag(repository, tagName);
        if (tagResult.rateLimited) {
          rateLimited = true;
          break;
        }
        if (tagResult.release) extras.push(tagResult.release);
      }
      if (extras.length > 0) {
        releases = mergeReleases(releases, extras);
        etag = null;
        shouldCache = true;
      }
    }
    if (shouldCache) {
      writeCache(key, releases, etag);
    }
  }

  return { releases, rateLimited };
}

function setApkCount(link, count, formatter, labels) {
  let slot = link.parentElement?.classList.contains("apk-slot") ? link.parentElement : null;
  if (!slot) {
    slot = document.createElement("div");
    slot.className = "apk-slot";
    link.replaceWith(slot);
    slot.append(link);
  }
  let box = slot.querySelector(".apk-dl");
  if (!box) {
    box = document.createElement("span");
    box.className = "apk-dl";
    slot.append(box);
  }
  const formatted = formatter.format(count);
  box.textContent = "↓ " + formatted;
  box.title = labels.downloads.replace("{n}", formatted);
  box.setAttribute("aria-label", labels.downloads.replace("{n}", formatted));
}

function setReleaseCount(section, count, formatter, labels) {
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
  let countEl = meta.querySelector(".release-count");
  if (!countEl) {
    countEl = document.createElement("span");
    countEl.className = "release-count";
    meta.append(countEl);
  }
  countEl.textContent = "· " + labels.downloads.replace("{n}", formatter.format(count));
}

function setCardStatsLink(card, project, total, formatter, labels, onOpenStats) {
  const resources = card.querySelector(".resources");
  if (!resources) return;
  let link = resources.querySelector(".resource-stats");
  if (!link) {
    link = document.createElement("button");
    link.type = "button";
    link.className = "resource-stats";
    resources.append(link);
  }
  link.textContent = labels.cardStats.replace("{n}", formatter.format(total));
  link.onclick = () => onOpenStats?.(project);
}

const state = {
  games: [],
  filter: "all",
  labels: null,
  formatter: null,
  dateFormatter: null
};

export function setStatsFilter(filter) {
  state.filter = filter || "all";
  renderStatsView();
}

function renderStatsView() {
  const filtersEl = document.getElementById("stats-filters");
  const groupsEl = document.getElementById("stats-groups");
  if (!filtersEl || !groupsEl || !state.labels || !state.formatter) return;

  const { games, labels, formatter, dateFormatter } = state;
  if (!games.length) {
    groupsEl.innerHTML = `<p class="stats-empty">${labels.loading}</p>`;
    return;
  }

  const grandTotal = games.reduce((sum, g) => sum + g.total, 0);
  const totalVersions = games.reduce((sum, g) => sum + g.releases.length, 0);

  const summaryLine = document.getElementById("stats-summary-line");
  if (summaryLine) {
    summaryLine.textContent = labels.statsSummary
      .replace("{total}", formatter.format(grandTotal))
      .replace("{versions}", formatter.format(totalVersions))
      .replace("{games}", formatter.format(games.length));
  }

  // Filter pills
  filtersEl.replaceChildren();
  const makeFilter = (id, name, count) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-pill";
    btn.setAttribute("aria-pressed", String(state.filter === id));
    const labelSpan = document.createElement("span");
    labelSpan.textContent = name;
    const numSpan = document.createElement("span");
    numSpan.className = "pill-num";
    numSpan.textContent = formatter.format(count);
    btn.append(labelSpan, numSpan);
    btn.addEventListener("click", () => {
      state.filter = id;
      renderStatsView();
    });
    return btn;
  };
  filtersEl.append(makeFilter("all", labels.allGames, grandTotal));
  for (const game of games) {
    filtersEl.append(makeFilter(game.project, game.title, game.total));
  }

  // Per-game tables
  groupsEl.replaceChildren();
  const visible = state.filter === "all" ? games : games.filter((g) => g.project === state.filter);

  for (const game of visible) {
    const section = document.createElement("section");
    section.className = "stats-game";

    const header = document.createElement("header");
    header.className = "stats-game-head";

    const titleWrap = document.createElement("div");
    titleWrap.className = "stats-game-title";
    const h2 = document.createElement("h2");
    h2.textContent = game.title;
    const meta = document.createElement("span");
    meta.className = "stats-game-meta";
    meta.textContent = labels.versionsCount.replace("{n}", formatter.format(game.releases.length));
    titleWrap.append(h2, meta);

    const gameTotal = document.createElement("strong");
    gameTotal.className = "stats-game-total";
    gameTotal.textContent = labels.downloads.replace("{n}", formatter.format(game.total));
    header.append(titleWrap, gameTotal);
    section.append(header);

    const maxRelease = Math.max(1, ...game.releases.map((r) => r.total));

    const tableWrap = document.createElement("div");
    tableWrap.className = "stats-table-wrap";
    const table = document.createElement("table");
    table.className = "stats-table";

    const thead = document.createElement("thead");
    thead.innerHTML = `<tr>
      <th>${labels.colVersion}</th>
      <th>${labels.colDate}</th>
      <th>${labels.colEditions}</th>
      <th class="num">${labels.colTotal}</th>
    </tr>`;
    table.append(thead);

    const tbody = document.createElement("tbody");
    for (const row of game.releases) {
      const tr = document.createElement("tr");

      // Version cell
      const tdVer = document.createElement("td");
      tdVer.className = "cell-version";
      const tagLink = document.createElement("a");
      tagLink.className = "stats-tag";
      tagLink.href = game.repositoryUrl + "/releases/tag/" + row.tag;
      tagLink.textContent = row.tag;
      tdVer.append(tagLink);
      if (row.prerelease) {
        const badge = document.createElement("span");
        badge.className = "stats-badge";
        badge.textContent = labels.previewTag;
        tdVer.append(badge);
      }

      // Date cell
      const tdDate = document.createElement("td");
      tdDate.className = "cell-date";
      tdDate.textContent = dateFormatter.format(new Date(row.publishedAt));

      // Editions cell
      const tdApks = document.createElement("td");
      tdApks.className = "cell-apks";
      const chipList = document.createElement("div");
      chipList.className = "apk-stat-list";
      for (const apk of row.apks) {
        const chip = document.createElement("a");
        chip.className = "apk-stat";
        chip.href = apk.url;
        chip.title = apk.name;
        const nameEl = document.createElement("span");
        nameEl.textContent = apk.label;
        const countEl = document.createElement("strong");
        countEl.textContent = formatter.format(apk.downloads);
        chip.append(nameEl, countEl);
        chipList.append(chip);
      }
      tdApks.append(chipList);

      // Total cell with subtle share bar
      const tdTotal = document.createElement("td");
      tdTotal.className = "cell-total num";
      const numEl = document.createElement("div");
      numEl.className = "total-num";
      numEl.textContent = formatter.format(row.total);
      const bar = document.createElement("div");
      bar.className = "total-bar";
      const fill = document.createElement("span");
      fill.style.width = Math.max(4, Math.round((row.total / maxRelease) * 100)) + "%";
      bar.append(fill);
      tdTotal.append(numEl, bar);

      tr.append(tdVer, tdDate, tdApks, tdTotal);
      tbody.append(tr);
    }

    table.append(tbody);
    tableWrap.append(table);
    section.append(tableWrap);
    groupsEl.append(section);
  }
}

async function refreshCard(card, labels, formatter, force, onOpenStats) {
  const project = card.dataset.project;
  const title = card.querySelector("h2")?.textContent?.trim() || project;
  const repository = "Heagon/plants-vs-zombies-" + project + "-android";
  const repositoryUrl = "https://github.com/" + repository;
  const expected = getExpectedReleases(card);
  const { releases, rateLimited } = await fetchReleases(repository, force, expected, repositoryUrl);
  if (!releases) return { game: null, rateLimited };

  const downloads = card.querySelector(".downloads");
  const stable = downloads.querySelector(".stable");
  for (const channel of ["stable", "preview"]) {
    const current = downloads.querySelector("." + channel);
    const templateSection = current || stable;
    if (!templateSection) continue;
    const editions = [...templateSection.querySelectorAll(".apk")].map((link) => link.dataset.edition || link.lang || "en-vi");
    const release = selectRelease(releases, channel, editions, repositoryUrl);
    if (!release) continue;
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
    setReleaseCount(section, release.totalDownloads, formatter, labels);
    for (const link of section.querySelectorAll(".apk")) {
      const asset = release.assets.get(link.dataset.edition || link.lang || "en-vi");
      if (!asset) continue;
      link.href = asset.url;
      setApkCount(link, asset.downloads, formatter, labels);
    }
    if (!current) downloads.append(section);
  }

  const parsedReleases = [];
  let gameTotal = 0;
  for (const release of releases) {
    if (release.draft || !release.published_at || !Array.isArray(release.assets)) continue;
    const apks = release.assets
      .filter((asset) => asset.state === "uploaded" && asset.size > 0 && /\.apk$/i.test(asset.name))
      .map((asset) => ({
        name: asset.name,
        label: getEditionLabel(asset.name),
        url: asset.browser_download_url,
        downloads: Number(asset.download_count) || 0
      }));
    if (!apks.length) continue;
    const total = apks.reduce((sum, a) => sum + a.downloads, 0);
    gameTotal += total;
    parsedReleases.push({
      tag: release.tag_name,
      prerelease: Boolean(release.prerelease),
      publishedAt: release.published_at,
      apks,
      total
    });
  }

  setCardStatsLink(card, project, gameTotal, formatter, labels, onOpenStats);
  return {
    game: { project, title, repositoryUrl, total: gameTotal, releases: parsedReleases },
    rateLimited
  };
}

let activeRefresh = null;

async function runRefreshDownloads(labels, { force = false, initialFilter = null, onOpenStats = null } = {}) {
  const locale = labels.html === "zh-Hans" ? "zh-CN" : labels.html || "vi";
  const formatter = new Intl.NumberFormat(locale);
  const dateFormatter = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" });

  state.labels = labels;
  state.formatter = formatter;
  state.dateFormatter = dateFormatter;
  if (initialFilter) state.filter = initialFilter;

  const cards = [...document.querySelectorAll("[data-project]")];
  const results = await Promise.allSettled(
    cards.map((card) => refreshCard(card, labels, formatter, force, onOpenStats))
  );

  const loadedGames = [];
  let anyRateLimited = false;
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    if (result.value.rateLimited) anyRateLimited = true;
    if (result.value.game) loadedGames.push(result.value.game);
  }

  state.games = loadedGames;
  const grandTotal = loadedGames.reduce((sum, g) => sum + g.total, 0);

  const footerStats = document.getElementById("footer-stats");
  if (footerStats && loadedGames.length > 0) {
    footerStats.textContent = labels.footerStats.replace("{n}", formatter.format(grandTotal));
    footerStats.hidden = false;
  }

  const statsNote = document.getElementById("stats-note");
  if (statsNote) {
    if (anyRateLimited) {
      statsNote.textContent = labels.rateLimited;
      statsNote.hidden = false;
    } else {
      statsNote.hidden = true;
    }
  }

  renderStatsView();
}

export async function refreshDownloads(labels, options = {}) {
  const force = Boolean(options?.force);
  if (activeRefresh) {
    if (!force) return activeRefresh;
    await activeRefresh.catch(() => {});
  }
  const run = runRefreshDownloads(labels, options).finally(() => {
    if (activeRefresh === run) activeRefresh = null;
  });
  activeRefresh = run;
  return run;
}
