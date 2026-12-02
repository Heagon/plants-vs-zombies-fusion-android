const editionPatterns = {
  vi: /-(?:Vietnamese|VI)-/i,
  en: /-(?:English|EN)-/i,
  "zh-Hans": /-(?:Chinese(?:-Raw)?|CN(?:-Raw)?)-/i,
  "en-vi": /-EN-VI-/i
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
      if (matches.length === 1) assets.set(edition, matches[0].browser_download_url);
    }
    // A release updates the group only after every displayed edition has an APK.
    if (assets.size !== editions.length || new Set(assets.values()).size !== editions.length) continue;
    const order = best ? compareVersions(tag, best.tag) : 1;
    if (order > 0 || (order === 0 && release.published_at > best.publishedAt)) {
      best = { tag, name: release.tag_name, publishedAt: release.published_at, assets };
    }
  }
  return best;
}

const CACHE_TTL_MS = 5 * 60 * 1000;

async function fetchReleases(repository) {
  const key = "pvz-releases:" + repository;
  try {
    const cached = JSON.parse(sessionStorage.getItem(key) || "null");
    if (cached && Date.now() - cached.savedAt < CACHE_TTL_MS && Array.isArray(cached.releases)) {
      return cached.releases;
    }
  } catch {}
  const response = await fetch("https://api.github.com/repos/" + repository + "/releases?per_page=30", {
    signal: AbortSignal.timeout(6500)
  });
  if (!response.ok) return null;
  const releases = await response.json();
  if (!Array.isArray(releases)) return null;
  try {
    sessionStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), releases }));
  } catch {}
  return releases;
}

async function refreshCard(card, labels) {
  const project = card.dataset.project;
  const repository = "Heagon/plants-vs-zombies-" + project + "-android";
  const repositoryUrl = "https://github.com/" + repository;
  const releases = await fetchReleases(repository);
  if (!releases) return;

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
    for (const link of section.querySelectorAll(".apk")) {
      link.href = release.assets.get(link.lang || "en-vi");
    }
    if (!current) downloads.append(section);
  }
}

export function refreshDownloads(labels) {
  // The HTML already contains a verified set of links for offline or rate-limited visits.
  return Promise.allSettled([...document.querySelectorAll("[data-project]")].map((card) => refreshCard(card, labels)));
}
