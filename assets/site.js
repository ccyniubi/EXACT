const motionButton = document.getElementById("motion");
const heroMark = document.getElementById("hero-mark");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
function setHeroMotion(playing) {
  document.body.classList.toggle("ambient-paused", !playing);
  motionButton.setAttribute("aria-pressed", String(playing));
  motionButton.querySelector("b").textContent = playing ? "Pause animation" : "Play animation";
  if (!playing) {
    heroMark.pause();
    return;
  }
  if (heroMark.isConnected) {
    heroMark.muted = true;
    if (!heroMark.hasAttribute("src")) heroMark.src = heroMark.dataset.file;
    heroMark.play().catch(() => { /* Keep the poster if autoplay is unavailable. */ });
  }
}
heroMark.addEventListener("error", () => {
  if (!heroMark.hasAttribute("src")) return;
  const still = new Image();
  still.id = heroMark.id;
  still.className = heroMark.className;
  still.src = heroMark.poster;
  still.alt = "The EXACT chameleon";
  heroMark.replaceWith(still);
});
motionPreference.addEventListener("change", () => setHeroMotion(!motionPreference.matches));
motionButton.addEventListener("click", () => setHeroMotion(motionButton.getAttribute("aria-pressed") !== "true"));
const titleOpening = document.getElementById("title-opening");
if (titleOpening.open) {
  setHeroMotion(false);
  titleOpening.addEventListener("close", () => setHeroMotion(!motionPreference.matches), { once: true });
} else {
  setHeroMotion(!motionPreference.matches);
}
motionButton.hidden = false;

// Keep native menus and drag interactions available outside the displayed media.
for (const eventName of ["contextmenu", "dragstart"]) {
  document.addEventListener(eventName, event => {
    if (event.target.closest("img, video")) event.preventDefault();
  });
}

const player = document.getElementById("film-player");
const chapters = [...document.querySelectorAll("#chapter-list button")];
let selectedChapter = -1;
function markChapter() {
  const index = chapters.findLastIndex(button => Number(button.dataset.start) <= player.currentTime + 0.001);
  if (index === selectedChapter || index < 0) return;
  if (selectedChapter >= 0) chapters[selectedChapter].removeAttribute("aria-current");
  chapters[index].setAttribute("aria-current", "time");
  selectedChapter = index;
}
let pendingTime = null;
player.addEventListener("loadedmetadata", () => {
  if (pendingTime !== null) {
    player.currentTime = pendingTime;
    pendingTime = null;
  }
});
for (const button of chapters) {
  button.disabled = false;
  button.addEventListener("click", () => {
    const start = Number(button.dataset.start);
    if (player.readyState >= 1) player.currentTime = start;
    else pendingTime = start;
    player.play().catch(() => player.focus());
  });
}
player.addEventListener("timeupdate", markChapter);
player.addEventListener("seeked", markChapter);
markChapter();

const classes = document.getElementById("classes");
const samples = document.getElementById("samples");
const count = document.getElementById("sample-count");
const branchName = document.getElementById("branch-name");
const branchDetail = document.getElementById("branch-desc");
const format = new Intl.NumberFormat("en-US");
const thresholdButton = document.getElementById("switch-count");
const less = document.getElementById("sample-less");
const more = document.getElementById("sample-more");
let switchAt;
function showBranch() {
  const n = Number(samples.value);
  count.value = format.format(n);
  const prototype = n >= switchAt;
  const name = prototype ? "Class-specific prototypes" : "Global logit statistics";
  less.disabled = n === 1;
  more.disabled = n === Number(samples.max);
  samples.style.setProperty("--progress", (n - 1) / (Number(samples.max) - 1) * 100 + "%");
  samples.setAttribute("aria-valuetext", format.format(n) + " samples, " + name);
  thresholdButton.setAttribute("aria-label", "Switch at " + format.format(switchAt) + ". Show " + format.format(prototype ? switchAt - 1 : switchAt) + " samples");
  if (branchName.textContent === name) return;
  document.getElementById("explorer").classList.toggle("using-prototypes", prototype);
  branchName.textContent = name;
  branchName.parentElement.classList.toggle("prototype", prototype);
  branchDetail.textContent = prototype
    ? "Combine frozen logits with similarities to target prototypes built from soft class assignments."
    : "Center and scale each logit channel across the observed samples.";
}
function setClassCount() {
  const c = Number(classes.value);
  let harmonic = 0;
  for (let k = 1; k <= c; k++) harmonic += 1 / k;
  const relativePosition = Number(samples.value) / Number(samples.max);
  switchAt = Math.ceil(c * harmonic);
  samples.max = 2 * switchAt;
  samples.value = Math.max(1, Math.round(relativePosition * samples.max));
  thresholdButton.textContent = "Switch at " + format.format(switchAt);
  document.getElementById("sample-max").textContent = format.format(samples.max);
  showBranch();
}
less.addEventListener("click", () => { samples.stepDown(); showBranch(); });
more.addEventListener("click", () => { samples.stepUp(); showBranch(); });
thresholdButton.addEventListener("click", () => {
  samples.value = Number(samples.value) < switchAt ? switchAt : switchAt - 1;
  showBranch();
});
classes.addEventListener("change", setClassCount);
samples.addEventListener("input", showBranch);
setClassCount();
document.getElementById("explorer").hidden = false;

const protocols = document.querySelectorAll("#protocols button");
const panels = document.querySelectorAll(".table-panel");
function selectProtocol(protocol) {
  document.getElementById("protocols").dataset.active = protocol;
  for (const button of protocols) button.setAttribute("aria-pressed", String(button.dataset.protocol === protocol));
  for (const panel of panels) panel.hidden = panel.id !== protocol;
}
for (const button of protocols) button.addEventListener("click", () => selectProtocol(button.dataset.protocol));
selectProtocol(location.hash === "#transductive" ? "transductive" : "online");
document.getElementById("protocols").hidden = false;

// Mark the section at the reading edge below the sticky navigation.
const masthead = document.querySelector(".masthead");
const chapterLinks = Array.from(document.querySelectorAll(".navlinks a"), link => ({
  link, section: document.querySelector(link.hash)
}));
let navFrame = 0;
function updateChapter() {
  navFrame = 0;
  const readingEdge = masthead.offsetHeight + Math.min(100, window.innerHeight * .12);
  const active = chapterLinks.findLast(item => item.section.getBoundingClientRect().top <= readingEdge);
  for (const item of chapterLinks) {
    if (item === active) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  }
}
function scheduleChapterUpdate() {
  if (!navFrame) navFrame = requestAnimationFrame(updateChapter);
}
window.addEventListener("scroll", scheduleChapterUpdate, { passive: true });
window.addEventListener("pageshow", scheduleChapterUpdate);
const navResize = new ResizeObserver(() => {
  document.documentElement.style.setProperty("--nav-height", masthead.offsetHeight + "px");
  scheduleChapterUpdate();
});
navResize.observe(masthead);
navResize.observe(document.querySelector("main"));
updateChapter();

// Share one page-view counter with both README badges. Local previews and
// in-page navigation should not generate requests.
if (location.origin === "https://ccyniubi.github.io" && location.pathname.startsWith("/EXACT/")) {
  window.addEventListener("pageshow", () => {
    fetch("https://hits.sh/github.com/ccyniubi/EXACT.svg?label=Visitors&labelColor=52606a&color=176463", {
      mode: "no-cors",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      keepalive: true
    }).catch(() => { /* Counting is optional when offline or blocked. */ });
  }, { once: true });
}
