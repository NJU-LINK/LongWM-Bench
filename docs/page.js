const dimensions = [
  ["Perceptual quality", [["VQ", "Visual Quality"], ["DD", "Dynamic Degree"]]],
  ["Temporal consistency", [["JP", "Jump-Based Continuity"], ["SC", "Subject Consistency"], ["BC", "Background Consistency"]]],
  ["Revisit memory", [["GMS", "Global Memory Score"], ["LMS", "Local Memory Score"]]],
  ["Physical & causal validity", [["PC", "Physical Causality"], ["CC", "Content Causality"], ["EC", "Evolution Consistency"]]],
  ["Action controllability", [["TR", "Translation Response"], ["CR", "Camera Rotation Response"]]]
];
const metrics = dimensions.flatMap(([, group]) => group);
const table = document.querySelector("#board");
let activeDimension = -1;
let sortColumn = null;
let ascending = false;

const modelTeams = {
  "HappyOyster": { organization: "Alibaba", icon: "happy-oyster" },
  "Genie 3": { organization: "Google DeepMind", icon: "deepmind" },
  "DreamX-World": { organization: "Amap ML", icon: "dreamx" },
  "Lyra 2.0": { organization: "NVIDIA", icon: "nvidia" },
  "Echo-WM": { organization: "JD JoyAI", icon: "joyai" },
  "Alaya-EVOKE": { organization: "Alaya Lab", icon: "alaya" },
  "LingBot-World-v2": { organization: "Robbyant", icon: "robbyant" },
  "Matrix-Game 3.0": { organization: "Skywork AI", icon: "skywork" },
  "Cosmos 3": { organization: "NVIDIA", icon: "nvidia" },
  "Yume-1.5": { organization: "Shanghai AI Laboratory", icon: "shanghai-ai-lab" },
  "ABot-World": { organization: "Amap CVLab", icon: "acvlab" },
  "Matrix-Game 2.0": { organization: "Skywork AI", icon: "skywork" }
};
const modelSizes = {
  "DreamX-World": "5B",
  "Lyra 2.0": "14B",
  "Echo-WM": "19B",
  "Alaya-EVOKE": "14B",
  "LingBot-World-v2": "14B",
  "Matrix-Game 3.0": "5B",
  "Cosmos 3": "16B",
  "Yume-1.5": "5B",
  "ABot-World": "0.5B",
  "Matrix-Game 2.0": "1.8B"
};
const meanColumn = metrics.length + 1;

function renderBoard() {
  const dimensionView = activeDimension >= 0;
  const visible = dimensionView ? dimensions[activeDimension][1] : metrics;
  const columns = visible.map(metric => ({
    index: metrics.indexOf(metric) + 1,
    label: dimensionView ? metric[1] : metric[0],
    group: dimensions.findIndex(([, group]) => group.includes(metric)),
    name: metric[1]
  }));
  const rows = scores.map(row => {
    if (!dimensionView) return row;
    const values = columns.map(column => row[column.index]);
    const total = values.reduce((sum, value) => sum + value, 0);
    const mean = values.includes(null) ? null : Math.round(total * 100 / values.length + 1e-9) / 100;
    return [...row, mean];
  });
  if (dimensionView) columns.unshift({index: meanColumn, group: activeDimension, label: "Dimension mean", name: "Dimension mean"});

  const ranks = new Map();
  if (sortColumn !== null) {
    const ranked = rows.map(row => row[sortColumn]).filter(value => value !== null).sort((a, b) => b - a);
    ranked.forEach((value, index) => {
      if (!ranks.has(value)) ranks.set(value, index + 1);
    });
    rows.sort((a, b) => {
      if (a[sortColumn] === null) return b[sortColumn] === null ? 0 : 1;
      if (b[sortColumn] === null) return -1;
      return (a[sortColumn] - b[sortColumn]) * (ascending ? 1 : -1);
    });
  }
  const headers = columns.map(({index, label, name, group}) => {
    const selected = sortColumn === index;
    const order = selected ? (ascending ? "ascending" : "descending") : "none";
    const arrow = selected ? (ascending ? " ↑" : " ↓") : "";
    return `<th scope="col" data-group="${group}" aria-sort="${order}"><button data-col="${index}" title="Sort by ${name}">${label}${arrow}</button></th>`;
  });
  const body = rows.map(row => {
    const cells = columns.map(({index, group}) => {
      const value = row[index];
      const best = Math.max(...rows.map(r => r[index] ?? -Infinity));
      return `<td data-group="${group}" class="${value === best ? 'best' : ''}">${value === null ? '—' : value.toFixed(2)}</td>`;
    });
    const rank = ranks.get(row[sortColumn]);
    const prefix = rank === undefined ? "" : `<span class="model-rank">#${rank}</span> `;
    const { organization, icon } = modelTeams[row[0]];
    const mark = icon ? `<img class="model-icon" loading="lazy" src="assets/icons/models/${icon}.webp" width="26" height="26" alt="">` : "";
    return `<tr><th scope="row"><span class="board-model">${prefix}${mark}<span>${row[0]}<small class="model-organization">${organization}</small></span></span></th><td class="model-size">${modelSizes[row[0]] ?? '<span role="img" aria-label="Undisclosed" title="Undisclosed">🔒︎</span>'}</td>${cells.join('')}</tr>`;
  });
  const groups = dimensions.map(([name, group], i) =>
    `<th scope="colgroup" colspan="${group.length}" data-group="${i}">${name}</th>`
  );
  const span = dimensionView ? 1 : 2;
  const metadata = `<th scope="col" rowspan="${span}">Model</th><th scope="col" rowspan="${span}" class="model-size" title="Parameter count">Params</th>`;
  const groupHeader = dimensionView ? "" : groups.join("") + "</tr><tr>";
  table.innerHTML = "<thead><tr>" + metadata + groupHeader + headers.join("") + "</tr></thead><tbody>" + body.join("") + "</tbody>";
}

const filters = document.querySelector("#filters");
["All metrics", ...dimensions.map(([name]) => name)].forEach((name, index) => {
  const button = document.createElement("button");
  button.textContent = name;
  button.setAttribute("aria-pressed", index === 0);
  button.onclick = () => {
    activeDimension = index - 1;
    sortColumn = activeDimension < 0 ? null : meanColumn;
    ascending = false;
    for (const item of filters.children) item.setAttribute("aria-pressed", item === button);
    renderBoard();
  };
  filters.append(button);
});
table.addEventListener("click", event => {
  const button = event.target.closest("[data-col]");
  if (!button) return;
  const column = Number(button.dataset.col);
  ascending = sortColumn === column && !ascending;
  sortColumn = column;
  renderBoard();
  table.querySelector('[data-col="' + column + '"]').focus({preventScroll:true});
});
renderBoard();

const caseCards = Array.from(document.querySelectorAll(".case-gallery .study-card"));
const caseDimensions = document.querySelector(".case-dimensions");
const caseMetrics = document.querySelector(".case-metrics");
const lastMetric = new Map();

function selectCase(card, updateAddress) {
  const group = card.dataset.group;
  lastMetric.set(group, card);
  for (const item of caseCards) {
    item.hidden = item.dataset.group !== group || item.dataset.metric !== card.dataset.metric;
  }
  for (const button of caseDimensions.children) {
    button.setAttribute("aria-pressed", button.dataset.caseDimension === group);
  }
  if (caseMetrics.dataset.group !== group) {
    caseMetrics.dataset.group = group;
    caseMetrics.replaceChildren();
    const seenMetrics = new Set();
    for (const item of caseCards.filter(item => item.dataset.group === group)) {
      if (seenMetrics.has(item.dataset.metric)) continue;
      seenMetrics.add(item.dataset.metric);
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = item.dataset.metric;
      button.dataset.firstCase = item.id;
      const matching = caseCards.filter(other => other.dataset.group === group && other.dataset.metric === item.dataset.metric);
      button.setAttribute("aria-controls", matching.map(other => other.id).join(" "));
      caseMetrics.append(button);
    }
  }
  for (const button of caseMetrics.children) {
    button.setAttribute("aria-pressed", button.textContent === card.dataset.metric);
  }
  if (updateAddress) history.replaceState(null, "", "#" + card.id);
}

caseDimensions.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const group = button.dataset.caseDimension;
  selectCase(lastMetric.get(group) || caseCards.find(card => card.dataset.group === group), true);
});
caseMetrics.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button) selectCase(document.getElementById(button.dataset.firstCase), true);
});
function selectLinkedCase() {
  const linked = caseCards.find(card => "#" + card.id === location.hash);
  if (linked) {
    selectCase(linked, false);
    linked.scrollIntoView({block: "start"});
  }
}
selectCase(caseCards[0], false);
selectLinkedCase();
window.addEventListener("hashchange", selectLinkedCase);

function bufferCaseClip(clip) {
  if (clip.dataset.poster && !clip.hasAttribute("poster")) clip.poster = clip.dataset.poster;
  clip.preload = "auto";
}

// Start buffering visible case selections shortly before the reader reaches them.
const nearbyMedia = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const clip = entry.target;
    bufferCaseClip(clip);
    nearbyMedia.unobserve(clip);
  }
}, {rootMargin: "640px 0px"});
document.querySelectorAll(".study-card video").forEach(clip => nearbyMedia.observe(clip));

document.querySelectorAll(".study-card").forEach(card => {
  const clips = card.querySelectorAll("video");
  new IntersectionObserver(([entry]) => {
    for (const clip of clips) {
      if (entry.isIntersecting) clip.play().catch(() => {});
      else clip.pause();
    }
  }).observe(card.querySelector(".case-comparison"));
});

const demo = document.querySelector(".project-demo");
const demoAgent = navigator.userAgent;
const requestedDemo = new URLSearchParams(location.search).get("demo");
const vendorBrowser = /HeyTapBrowser|OppoBrowser|ColorOSBrowser/i.test(demoAgent);
if (!/MicroMessenger/i.test(demoAgent) && (vendorBrowser || ["compat", "webm"].includes(requestedDemo))) {
  // Match the native, single-source MP4 player used by the audio case study.
  demo.replaceChildren();
  for (const attribute of ["x5-playsinline", "x5-video-player-type", "x5-video-player-fullscreen"]) {
    demo.removeAttribute(attribute);
  }
  demo.src = "assets/demo-case-compatible.mp4";
}
const demoObserver = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    demo.preload = "auto";
    demoObserver.disconnect();
  }
}, {rootMargin: "800px 0px"});
demoObserver.observe(demo);

// Some mobile players first expose the controls when the poster is tapped.
// Make a tap on the center of the poster start playback on the first gesture.
demo.addEventListener("touchend", event => {
  if (!demo.paused || demo.currentTime > 0 || event.changedTouches.length !== 1) return;
  const bounds = demo.getBoundingClientRect();
  const touch = event.changedTouches[0];
  const x = (touch.clientX - bounds.left) / bounds.width;
  const y = (touch.clientY - bounds.top) / bounds.height;
  if (Math.abs(x - 0.5) > 0.22 || Math.abs(y - 0.5) > 0.22) return;
  if (event.cancelable) event.preventDefault();
  demo.play().catch(() => {});
}, {passive: false});

const hero = document.querySelector(".hero");
const imageOnlyHero = /(?:M?QQBrowser|QQ\/)/i.test(navigator.userAgent) && !/MicroMessenger/i.test(navigator.userAgent);
hero.classList.toggle("image-only-hero", imageOnlyHero);
// QQ Browser promotes even decorative videos into its own floating player.
// Keep the video templates inert there, including when the phone rotates.
for (const template of hero.querySelectorAll(".hero-media")) {
  if (!imageOnlyHero) template.replaceWith(template.content);
}
const film = hero.querySelector("#hero-film");
const wall = hero.querySelector("#scene-wall");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobileWall = window.matchMedia(imageOnlyHero ? "all" : "(max-width: 650px)");
let mobileImage = document.querySelector("#mobile-wall");
const portraitVideo = document.querySelector("#portrait-video");
const useImageWall = imageOnlyHero || /MicroMessenger/i.test(navigator.userAgent);
let transitionRequested = false;
let portraitMode = "";
let portraitGeneration = 0;
let videoUnavailable = false;

async function loadPortraitImage(sources, generation) {
  for (const src of sources) {
    if (generation !== portraitGeneration) return false;
    const image = new Image();
    image.alt = "";
    image.id = "mobile-wall";
    image.setAttribute("aria-hidden", "true");
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = src;
      });
      if (image.decode) await image.decode();
    } catch {
      continue;
    }
    if (generation !== portraitGeneration) return false;
    mobileImage.replaceWith(image);
    mobileImage = image;
    return true;
  }
  return false;
}

async function preparePortrait(mode) {
  portraitMode = mode;
  const generation = ++portraitGeneration;
  hero.classList.remove("portrait-playing", "mobile-wall-ready");
  portraitVideo?.pause();
  const still = mode === "still";
  const sources = still ? ["assets/wall-portrait-poster.webp"]
    : ["assets/wall-start.avif", "assets/wall-start.webp"];
  const ready = await loadPortraitImage(sources, generation);
  if (generation !== portraitGeneration) return;
  if (!ready) {
    // A broken preview must not prevent the full wall from being shown.
    if (!await loadPortraitImage(["assets/wall-portrait-loop.avif", "assets/wall-portrait-motion.webp", "assets/wall-portrait-poster.webp"], generation)) return;
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (generation !== portraitGeneration) return;
    hero.classList.add("mobile-wall-ready");
    if (transitionRequested) startWall();
    if (still) return;
    if (useImageWall || videoUnavailable) {
      if (ready) loadPortraitImage(["assets/wall-portrait-loop.avif", "assets/wall-portrait-motion.webp"], generation);
    } else {
      syncHeroPlayback();
    }
  }));
}

function usePortraitImage() {
  if (videoUnavailable || !mobileWall.matches || portraitMode !== "motion") return;
  videoUnavailable = true;
  hero.classList.remove("portrait-playing");
  loadPortraitImage(["assets/wall-portrait-loop.avif", "assets/wall-portrait-motion.webp"], portraitGeneration);
}
portraitVideo?.addEventListener("playing", () => {
  if (mobileWall.matches && portraitMode === "motion" && !videoUnavailable) hero.classList.add("portrait-playing");
});
portraitVideo?.addEventListener("error", usePortraitImage);
hero.querySelector(".hero-player").addEventListener("transitionend", event => {
  if (event.propertyName === "opacity" && mobileWall.matches && hero.classList.contains("wall-visible")) {
    hero.classList.remove("motion-allowed");
  }
});
const introInput = new AbortController();
const introEvents = { passive: true, signal: introInput.signal };
// Desktop playback can start well after load on a cold connection.
let introTimer;
function checkIntroTime() {
  if (!mobileWall.matches && !transitionRequested && film.currentTime >= 2) startWall();
}
film?.addEventListener("timeupdate", checkIntroTime);
film?.addEventListener("error", () => {
  if (!mobileWall.matches) startWall();
});
let desktopStartupPending = false;
let desktopReady = false;
async function prepareDesktopWall() {
  if (desktopStartupPending) return;
  desktopStartupPending = true;
  try {
    if (reducedMotion.matches) throw new Error("Use poster");
    await wall.play();
    if (wall.requestVideoFrameCallback) {
      await new Promise(resolve => wall.requestVideoFrameCallback(resolve));
    }
  } catch {
    const poster = new Image();
    poster.src = wall.poster;
    if (poster.decode) await poster.decode().catch(() => {});
  }
  desktopReady = true;
  startWall();
}
function startWall() {
  transitionRequested = true;
  if (mobileWall.matches && !hero.classList.contains("mobile-wall-ready")) return;
  if (!mobileWall.matches && !desktopReady) {
    prepareDesktopWall();
    return;
  }
  window.clearTimeout(introTimer);
  introInput.abort();
  hero.classList.add("wall-visible");
  syncHeroPlayback();
  if (!navigator.connection?.saveData && !caseCards[0].hidden) {
    caseCards[0].querySelectorAll("video").forEach(bufferCaseClip);
  }
}
function setWallSource() {
  window.clearTimeout(introTimer);
  if (mobileWall.matches && !transitionRequested) introTimer = window.setTimeout(startWall, 2000);
  if (mobileWall.matches) {
    if (wall?.hasAttribute("src")) {
      wall.removeAttribute("src");
      wall.load();
    }
  } else {
    portraitGeneration++;
    portraitMode = "";
    hero.classList.remove("mobile-wall-ready", "portrait-playing");
    portraitVideo?.pause();
    if (!film.hasAttribute("src")) film.src = film.dataset.src;
    wall.poster = "assets/scene-wall-wide.webp";
    wall.src = "assets/wall-play-wide.mp4";
  }
  syncHeroPlayback();
}
window.addEventListener("wheel", event => {
  if (!event.ctrlKey && event.deltaY > 0) startWall();
}, introEvents);
let touchStartY;
window.addEventListener("touchstart", event => {
  touchStartY = event.touches.length === 1 ? event.touches[0].clientY : undefined;
}, introEvents);
window.addEventListener("touchmove", event => {
  if (event.touches.length === 1 && touchStartY - event.touches[0].clientY > 8) startWall();
}, introEvents);
window.addEventListener("keydown", event => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest?.("input, textarea, select, button, video, [contenteditable=true]")) return;
  if (["ArrowDown", "PageDown", "End", " "].includes(event.key)) startWall();
}, introEvents);
mobileWall.addEventListener("change", setWallSource);
let heroInView = false;
const playWall = document.querySelector("#play-wall");
let userRequestedMotion = false;

function showWallControl() {
  playWall.hidden = !hero.classList.contains("wall-visible") || (mobileWall.matches ? (!reducedMotion.matches || userRequestedMotion) : !wall.paused);
}
function syncHeroPlayback() {
  if (mobileWall.matches) {
    film?.pause();
    const animate = !reducedMotion.matches || userRequestedMotion;
    if (!hero.classList.contains("wall-visible")) hero.classList.toggle("motion-allowed", animate);
    const mode = animate ? "motion" : "still";
    if (portraitMode !== mode) preparePortrait(mode);
    if (animate && !useImageWall && !videoUnavailable && heroInView && !document.hidden && hero.classList.contains("mobile-wall-ready")) {
      if (!portraitVideo.hasAttribute("src")) portraitVideo.src = "assets/wall-portrait-hd.mp4";
      if (portraitVideo.paused) portraitVideo.play().catch(error => {
        if (error.name !== "AbortError") usePortraitImage();
      });
    } else {
      portraitVideo?.pause();
    }
    showWallControl();
    return;
  }
  if (!heroInView || document.hidden || (reducedMotion.matches && !userRequestedMotion)) {
    film?.pause();
    wall.pause();
    showWallControl();
    return;
  }
  if (hero.classList.contains("wall-visible")) {
    wall.play().catch(showWallControl);
  }
  film.play().catch(error => {
    if (!transitionRequested && ["NotAllowedError", "NotSupportedError"].includes(error.name)) startWall();
  });
}
wall?.addEventListener("playing", showWallControl);
wall?.addEventListener("pause", showWallControl);
playWall.addEventListener("click", () => {
  userRequestedMotion = true;
  syncHeroPlayback();
});
window.addEventListener("pageshow", syncHeroPlayback);
new IntersectionObserver(([entry]) => {
  heroInView = entry.isIntersecting;
  syncHeroPlayback();
}).observe(hero);
document.addEventListener("visibilitychange", syncHeroPlayback);
reducedMotion.addEventListener("change", () => {
  userRequestedMotion = false;
  if (reducedMotion.matches) startWall();
  else syncHeroPlayback();
});
setWallSource();
if (reducedMotion.matches) startWall();

const siteHeader = document.querySelector("header");
const sectionLinks = Array.from(siteHeader.querySelectorAll("nav a"));
const sections = sectionLinks.map(link => document.querySelector(link.hash));
function updateNavigation() {
  const marker = siteHeader.getBoundingClientRect().height + 20;
  const atEnd = Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
  const active = atEnd ? sections.at(-1) : sections.filter(section => section.getBoundingClientRect().top <= marker).at(-1) || sections[0];
  sectionLinks.forEach((link, index) => {
    if (sections[index] === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
window.addEventListener("load", updateNavigation);
updateNavigation();

function makeKeyPanel(host, segments, offset = 0) {
  const panel = document.createElement("div");
  panel.className = "input-panel";
  panel.setAttribute("aria-hidden", "true");
  const caps = [];
  for (const group of ["WASD", "IJKL"]) {
    const cluster = document.createElement("div");
    cluster.className = "input-cluster";
    for (const key of group) {
      const cap = document.createElement("kbd");
      cap.textContent = key;
      cluster.append(cap);
      caps.push(cap);
    }
    panel.append(cluster);
  }
  host.append(panel);
  let previous;
  return time => {
    const stamp = time + offset;
    const keys = segments.find(([start, end]) => start <= stamp && stamp < end)?.[2] ?? "";
    if (keys === previous) return;
    previous = keys;
    caps.forEach(cap => cap.classList.toggle("on", keys.includes(cap.textContent)));
  };
}

function syncKeyPanels(video, panels) {
  function draw(time) {
    // A loop can report its exclusive end before presenting its first frame again.
    const sample = Number.isFinite(video.duration)
      ? Math.min(time, Math.max(0, video.duration - 0.001))
      : time;
    panels.forEach(update => update(sample));
  }
  draw(video.currentTime);
  if (video.requestVideoFrameCallback) {
    function onFrame(_, frame) {
      draw(frame.mediaTime);
      video.requestVideoFrameCallback(onFrame);
    }
    video.requestVideoFrameCallback(onFrame);
  } else {
    for (const event of ["loadedmetadata", "timeupdate", "seeked"]) {
      video.addEventListener(event, () => draw(video.currentTime));
    }
  }
}

if (!imageOnlyHero) {
  const balloonActions = wallActions.find(row => row.id === "task_091").segments;
  syncKeyPanels(film, [makeKeyPanel(film.parentElement, balloonActions, 5)]);
  const wallPanels = [];
  for (const entry of wallActions) {
    const cell = document.createElement("div");
    document.querySelector(".wall-inputs").append(cell);
    if (entry.id !== "task_091") wallPanels.push(makeKeyPanel(cell, entry.segments));
  }
  syncKeyPanels(wall, wallPanels);
}

function drawVisitArcs(svg) {
  const routes = Array.from(svg.querySelectorAll(".visit-route"), group => {
    const path = group.querySelector("path");
    return {path, bead: group.querySelector("circle"), length: path.getTotalLength(), bounds: path.getBBox()};
  });
  const stops = svg.querySelectorAll(".visit-stop");
  const start = performance.now();
  function draw(now) {
    const time = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 2400));
    const progress = time * time * (3 - 2 * time);
    for (const {path, bead, length, bounds} of routes) {
      const point = path.getPointAtLength(length * progress);
      const remaining = bounds.x + bounds.width - point.x;
      path.style.clipPath = time === 1 ? "none" : `inset(-6px ${remaining}px -6px -6px) fill-box`;
      bead.setAttribute("cx", point.x);
      bead.setAttribute("cy", point.y);
    }
    for (const stop of stops) {
      if (progress >= Number(stop.dataset.arrival)) stop.setAttribute("opacity", "1");
    }
    if (time < 1) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

const visitObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting && entry.intersectionRect.height > 0) {
      visitObserver.unobserve(entry.target);
      drawVisitArcs(entry.target);
    }
  }
});
document.querySelectorAll(".visit-arcs").forEach(svg => visitObserver.observe(svg));

const measureObserver = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    if (target.matches("img")) {
      if (!reducedMotion.matches) target.src = target.getAttribute("src") + "#animate";
    } else {
      target.classList.add("show-measures");
    }
    measureObserver.unobserve(target);
  }
}, {threshold: 0.35});
document.querySelectorAll(".measure-bars, .validation-plot, .profile-radars figure, .judge-chart").forEach(chart => measureObserver.observe(chart));

const audioTracks = [...document.querySelectorAll(".audio-track video")];
for (const video of audioTracks) {
  const track = video.closest(".audio-track");
  const listen = track.querySelector(".listen-track");
  const wave = track.querySelector(".audio-wave");
  let frame = 0;
  function updateWave() {
    const fraction = video.duration > 0 ? video.currentTime / video.duration : 0;
    wave.style.setProperty("--played", (100 * fraction) + "%");
  }
  function animateWave() {
    updateWave();
    frame = video.paused || video.ended ? 0 : requestAnimationFrame(animateWave);
  }
  video.addEventListener("playing", () => {
    if (!frame) animateWave();
  });
  video.addEventListener("pause", () => {
    cancelAnimationFrame(frame);
    frame = 0;
    updateWave();
  });
  for (const event of ["loadedmetadata", "timeupdate", "seeking", "seeked", "ended"]) {
    video.addEventListener(event, updateWave);
  }
  video.addEventListener("volumechange", () => {
    const audible = !video.muted && video.volume > 0;
    if (audible) {
      for (const other of audioTracks) if (other !== video) other.muted = true;
    }
    listen.setAttribute("aria-pressed", String(audible));
    listen.textContent = audible ? "Mute" : "Listen";
    listen.setAttribute("aria-label", listen.textContent + " " + track.querySelector(".model-label").textContent);
  });
  listen.addEventListener("click", () => {
    const selected = audioTracks.find(other => other !== video && !other.muted);
    if (selected && video.readyState >= 1) video.currentTime = selected.currentTime;
    const enable = video.muted || video.volume === 0;
    if (enable) {
      for (const other of audioTracks) if (other !== video) other.muted = true;
      if (video.volume === 0) video.volume = 1;
      video.play().catch(() => {});
    }
    video.muted = !enable;
  });
}

const metricMenu = document.querySelector(".metric-menu");
const trajectoryImage = document.querySelector(".paths img");
function prepareTrajectories() {
  trajectoryImage.loading = "eager";
  trajectoryImage.decode().catch(() => {});
}
const guideObserver = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    prepareTrajectories();
    guideObserver.disconnect();
  }
}, {rootMargin: "240px 0px"});
guideObserver.observe(metricMenu);
metricMenu.addEventListener("click", event => {
  const selected = event.target.closest("button");
  if (!selected) return;
  for (const button of metricMenu.children) {
    const active = button === selected;
    button.setAttribute("aria-pressed", String(active));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !active;
  }
});
