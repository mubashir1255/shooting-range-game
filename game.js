// =====================================================================
//  Mubashir's Shooting Range
//  Do mode: CAMPAIGN (9 levels, terrorist/civilian/hostage/boss, fix gun)
//           PRACTICE (bullseye, koi bhi gun, high score)
// =====================================================================

// ===== DOM Elements =====
const $ = (id) => document.getElementById(id);

const scoreSpan = $("score");
const timeSpan = $("time");
const menuBtn = $("start-btn"); // upar wala button "Menu" hai
const modeInfo = $("mode-info");
const gameArea = $("game-area");
const world = $("world");
const crosshair = $("crosshair");
const scopeOverlay = $("scope");
const muzzleFlash = $("muzzle-flash");
const highScoreSpan = $("high-score");

const gunNameSpan = $("gun-name");
const gunInfoSpan = $("gun-info");
const gunMounts = document.querySelectorAll(".gun-mount");
const ammoCountSpan = $("ammo-count");
const comboBox = $("combo");
const reloadMsg = $("reload-msg");
const reloadBar = $("reload-bar");
const countdownBox = $("countdown");
const starProgress = $("star-progress");
const starProgressText = $("star-progress-text");
const starProgressFill = document.querySelector("#star-progress-bar span");
const toast = $("toast");
const muteBtn = $("mute-btn");
const volumeSlider = $("volume-slider");

const screens = {
  menu: $("menu-screen"),
  levels: $("levels-screen"),
  intro: $("intro-screen"),
  pause: $("pause-screen"),
  tutorial: $("tutorial-screen"),
  achievements: $("achievements-screen"),
  result: $("result-screen"),
};

// ===== Guns =====
// Har gun ki apni khoobi aur kamzori hai:
//   magSize    = magazine mein kitni goliyan
//   reloadMs   = reload mein kitna waqt
//   cooldownMs = do goliyon ke beech kam se kam kitna waqt
//   spread     = goli crosshair se kitne pixel tak idhar udhar ja sakti hai (0 = bilkul seedhi)
//   pellets    = ek goli mein kitne chharre (shotgun ke liye 6)
//   auto       = mouse daba kar rakho to lagatar goliyan chalein?
//   hitBonus   = har hit par itne extra points
//   bullseyeMultiplier = bullseye / headshot ke points kitne guna (sniper par 2)
//   kick, kickScale = crosshair kitna uchhle aur phoole (recoil)
//   shake      = game area kitne pixel jhatka khaye (0 = bilkul nahi)
//   flash      = muzzle flash kitna bada ho (pixel)
//   holeSize   = goli ke hole ka size (pixel)
//   scope      = Right-Click daba kar zoom ho sakta hai? (sirf Sniper)
//   scopedSpread = scope lagane par spread (Sniper bina scope ke hilti hai, scope par seedhi)
//   sound      = goli ki awaaz kaisi ho
const GUNS = {
  pistol: {
    name: "Pistol",
    info: "Balanced aur tez — shuru karne ke liye best",
    magSize: 12, reloadMs: 1000, cooldownMs: 250, spread: 4,
    pellets: 1, auto: false, hitBonus: 0, bullseyeMultiplier: 1,
    kick: 6, kickScale: 1.2, shake: 0, flash: 30, holeSize: 7, scope: false,
    sound: { crackGain: 0.8, crackFreq: 4000, decay: 0.3, boomFreq: 150, boomGain: 0.7 },
  },
  revolver: {
    name: "Revolver",
    info: "Har hit par +1 bonus, lekin sirf 6 goliyan aur thoda hilta hai",
    magSize: 6, reloadMs: 1800, cooldownMs: 500, spread: 9,
    pellets: 1, auto: false, hitBonus: 1, bullseyeMultiplier: 1,
    kick: 14, kickScale: 1.35, shake: 3, flash: 44, holeSize: 10, scope: false,
    sound: { crackGain: 1.0, crackFreq: 3000, decay: 0.45, boomFreq: 120, boomGain: 0.9 },
  },
  shotgun: {
    name: "Shotgun",
    info: "6 chharre phailte hain — lagna aasaan, bullseye mushkil",
    magSize: 5, reloadMs: 2200, cooldownMs: 900, spread: 34,
    pellets: 6, auto: false, hitBonus: 0, bullseyeMultiplier: 1,
    kick: 22, kickScale: 1.5, shake: 7, flash: 60, holeSize: 5, scope: false,
    sound: { crackGain: 1.0, crackFreq: 2000, decay: 0.6, boomFreq: 90, boomGain: 1.0 },
  },
  huntingRifle: {
    name: "Hunting Rifle",
    info: "Bilkul seedhi goli aur +1 bonus, lekin dheemi",
    magSize: 5, reloadMs: 2200, cooldownMs: 900, spread: 1,
    pellets: 1, auto: false, hitBonus: 1, bullseyeMultiplier: 1,
    kick: 16, kickScale: 1.35, shake: 3, flash: 40, holeSize: 8, scope: false,
    sound: { crackGain: 0.9, crackFreq: 5000, decay: 0.5, boomFreq: 110, boomGain: 0.8 },
  },
  sportRifle: {
    name: "Sport Rifle",
    info: "Mouse daba kar rakho — lagatar goliyan, lekin bikharti hain",
    magSize: 30, reloadMs: 2000, cooldownMs: 110, spread: 12,
    pellets: 1, auto: true, hitBonus: 0, bullseyeMultiplier: 1,
    kick: 4, kickScale: 1.1, shake: 1, flash: 26, holeSize: 6, scope: false,
    sound: { crackGain: 0.6, crackFreq: 4500, decay: 0.18, boomFreq: 160, boomGain: 0.5 },
  },
  sniper: {
    name: "Sniper",
    info: "Scope (Right-Click) laga kar bilkul seedhi, BULLSEYE/HEADSHOT ×2, bahut dheemi",
    magSize: 4, reloadMs: 2600, cooldownMs: 1400, spread: 14,
    pellets: 1, auto: false, hitBonus: 0, bullseyeMultiplier: 2,
    kick: 26, kickScale: 1.5, shake: 6, flash: 50, holeSize: 11, scope: true, scopedSpread: 0,
    sound: { crackGain: 1.0, crackFreq: 6000, decay: 0.8, boomFreq: 80, boomGain: 1.0 },
  },
};

// Keyboard ke 1–6 se gun chunne ke liye (deewar wali tarteeb mein)
const GUN_KEYS = ["pistol", "revolver", "shotgun", "huntingRifle", "sportRifle", "sniper"];

// ===== Levels =====
// Har level ki settings:
//   gun          = is level ki fix gun
//   duration     = kitne second ka level
//   maxTargets   = ek waqt mein zyada se zyada kitne targets (boss ke ilawa)
//   mix          = kaun se targets kitni dafa aayein, maslan { terrorist: 0.75, civilian: 0.25 }
//                  (terrorist, civilian, hostage)
//   targetTimeMs = target kitni der rukega, phir chala jayega
//   moveSpeed    = target kitni tezi se chalta hai (pixel per second, 0 = khada)
//   targetScale  = target ka size (1 = normal, 0.6 = chhota)
//   covers       = (sirf Cover level) dabbe jin ke peeche se targets nikalte hain
//   boss         = (sirf Boss level) { hp, scale, speed }
//   stars        = [1 star, 2 star, 3 star] ke liye kitna score chahiye
const LEVELS = [
  {
    name: "Pehla Din", gun: "pistol",
    description: "Sirf terrorists, ek waqt mein ek. Aaram se nishana lagao — sar par goli = HEADSHOT!",
    duration: 45, maxTargets: 1, mix: { terrorist: 1 }, targetTimeMs: 3500,
    moveSpeed: 0, targetScale: 1, stars: [30, 55, 80],
  },
  {
    name: "Civilian Alert", gun: "pistol",
    description: "Ab civilians bhi aayenge (neele kapde, DON'T SHOOT). Un par goli = −10!",
    duration: 45, maxTargets: 2, mix: { terrorist: 0.75, civilian: 0.25 }, targetTimeMs: 3000,
    moveSpeed: 0, targetScale: 1, stars: [35, 65, 95],
  },
  {
    name: "Revolver Drill", gun: "revolver",
    description: "Sirf 6 goliyan — reload (R) ka waqt sahi chuno.",
    duration: 45, maxTargets: 2, mix: { terrorist: 0.75, civilian: 0.25 }, targetTimeMs: 3000,
    moveSpeed: 0, targetScale: 1, stars: [40, 75, 110],
  },
  {
    name: "Close Quarters", gun: "shotgun",
    description: "3 targets ek saath. Shotgun ke chharre civilians ko bhi lag sakte hain — dhyan se!",
    duration: 45, maxTargets: 3, mix: { terrorist: 0.65, civilian: 0.35 }, targetTimeMs: 2600,
    moveSpeed: 0, targetScale: 1, stars: [40, 75, 110],
  },
  {
    name: "Moving Targets", gun: "sportRifle",
    description: "Targets chalte hain! Mouse daba kar rakho, lekin civilians se bacho.",
    duration: 45, maxTargets: 2, mix: { terrorist: 0.7, civilian: 0.3 }, targetTimeMs: 3000,
    moveSpeed: 90, targetScale: 1, stars: [45, 85, 125],
  },
  {
    name: "Sniper Nest", gun: "sniper",
    description: "Chhote, door ke targets jo dheere chalte hain. Right-Click se scope lagao.",
    duration: 50, maxTargets: 2, mix: { terrorist: 0.7, civilian: 0.3 }, targetTimeMs: 3800,
    moveSpeed: 45, targetScale: 0.6, stars: [35, 65, 95],
  },
  {
    name: "Hostage Rescue", gun: "huntingRifle",
    description: "Terrorists ne logon ko pakad rakha hai. Sirf terrorist ke SAR par goli — hostage ko lagi to −15!",
    duration: 50, maxTargets: 2, mix: { terrorist: 0.35, hostage: 0.45, civilian: 0.2 }, targetTimeMs: 3600,
    moveSpeed: 0, targetScale: 1, stars: [40, 75, 110],
  },
  {
    name: "Cover Fire", gun: "pistol",
    description: "Targets dabbon ke peeche se jhaank kar nikalte hain aur jaldi chhup jaate hain. Dabbe par goli = miss!",
    duration: 45, maxTargets: 2, mix: { terrorist: 0.7, civilian: 0.3 }, targetTimeMs: 1700,
    moveSpeed: 0, targetScale: 1, stars: [35, 65, 95],
    // Dabbe itne lambe hain ke chhupa hua target poora peeche chala jaye
    covers: [
      { x: 50, y: 300, w: 150, h: 180 },
      { x: 250, y: 200, w: 130, h: 180 },
      { x: 450, y: 300, w: 150, h: 180 },
      { x: 640, y: 190, w: 120, h: 180 },
    ],
  },
  {
    name: "Boss Fight", gun: "sportRifle",
    description: "Ek bada BOSS jo 30 goliyan sehta hai aur chalta rehta hai. Saath mein chhote terrorists aur civilians bhi!",
    duration: 60, maxTargets: 2, mix: { terrorist: 0.65, civilian: 0.35 }, targetTimeMs: 2800,
    moveSpeed: 0, targetScale: 1, stars: [70, 120, 170],
    boss: { hp: 30, scale: 1.5, speed: 70 },
  },
];

// Practice: purana bullseye wala khel
const PRACTICE = {
  name: "Practice", duration: 60, maxTargets: 1, mix: { bullseye: 1 },
  targetTimeMs: 3000, moveSpeed: 0, targetScale: 1,
};

// ===== Rules =====
const HIT_PAUSE_MS = 300;    // hit ke baad target kitni der ruke (hole dikhane ke liye)
const SPAWN_DELAY_MS = 600;  // target jane ke baad naya kitni der mein aaye
const CIVILIAN_PENALTY = 10;
const HOSTAGE_PENALTY = 15;
const QUICK_MS = 800;        // target aane ke itni der ke andar goli = QUICK bonus
const QUICK_BONUS = 2;
const BOSS_BONUS = 30;
const PLAY_TOP = 70;         // upar ki mitti wali deewar par target na aaye
const MAX_TARGET_HOLES = 6;  // ek target par zyada se zyada itne hole

// Miss ki saza: lagatar miss par saza badhti hai — 1, 2, 4, phir har miss par 5.
const MISS_PENALTIES = [1, 2, 4, 5];

// Combo: lagatar hit par bonus. Har 3 hit par +1 extra, zyada se zyada +3.
const HITS_PER_COMBO_STEP = 3;
const MAX_COMBO_BONUS = 3;

// ===== Browser mein save hone wali cheezein =====
const SAVE = {
  gun: "rangeShooterGun",
  highScore: "rangeShooterHighScore",
  campaign: "rangeShooterCampaign",
  achievements: "rangeShooterAchievements",
  rescues: "rangeShooterRescues",
  tutorialSeen: "rangeShooterTutorialSeen",
  crosshairStyle: "rangeShooterCrosshairStyle",
  crosshairColor: "rangeShooterCrosshairColor",
  volume: "rangeShooterVolume",
  muted: "rangeShooterMuted",
};

// ===== Game State =====
let mode = "menu";          // "menu", "campaign" ya "practice"
let currentLevelIndex = 0;
let round = PRACTICE;       // abhi wale round ki settings (level ya practice)
let score = 0;
let isPlaying = false;      // round chal raha hai (pause ho tab bhi true)
let isPaused = false;
let isCountingDown = false;
let countdownTimeouts = [];
let roundEndAt = 0;

let missStreak = 0;
let comboStreak = 0;

let currentGunId = GUNS[localStorage.getItem(SAVE.gun)] ? localStorage.getItem(SAVE.gun) : "pistol";
let practiceGunId = currentGunId; // campaign ke baad practice mein wapas yehi gun
let ammo = GUNS[currentGunId].magSize;
let isReloading = false;
let reloadTask = null;
let lastShotTime = 0;
let autoFireTimer = null;
let isScoped = false;
const SCOPE_ZOOM = 2.2;
let mouseX = 0;
let mouseY = 0;

// Round ki report aur achievements ke liye ginti
let stats = {};
function resetStats() {
  stats = { shots: 0, hits: 0, headshots: 0, bestCombo: 0, civilians: 0, quick: 0, rescues: 0, bossDown: false };
}
resetStats();

let highScore = Number(localStorage.getItem(SAVE.highScore)) || 0;
let campaignProgress = loadCampaignProgress();

// ===================================================================
// ===== Game Clock (pause ke saath rukne wala timer) =====
// ===================================================================
// setTimeout pause par nahi rukta, is liye game ka apna "waqt" hai jo sirf
// khelte waqt aage badhta hai. schedule() isi waqt ke hisaab se kaam karta hai.
let gameTime = 0;      // round shuru hone se ab tak kitne ms khele gaye
let tasks = [];        // { at, fn, cancelled }
let loopFrame = null;
let lastFrameTime = 0;

function schedule(fn, ms) {
  const task = { at: gameTime + ms, fn, cancelled: false };
  tasks.push(task);
  return task;
}

function cancelTask(task) {
  if (task) task.cancelled = true;
}

function gameLoop(now) {
  const dt = lastFrameTime ? Math.min(now - lastFrameTime, 100) : 0;
  lastFrameTime = now;

  if (isPlaying && !isPaused) {
    gameTime += dt;

    // Jin kaamon ka waqt aa gaya, unhe chalao
    const due = tasks.filter((t) => !t.cancelled && t.at <= gameTime);
    tasks = tasks.filter((t) => !t.cancelled && t.at > gameTime);
    due.forEach((t) => t.fn());

    moveTargets(dt / 1000);
    updateTimeDisplay();
  }

  if (isPlaying) loopFrame = requestAnimationFrame(gameLoop);
}

function updateTimeDisplay() {
  const left = Math.max(0, Math.ceil((roundEndAt - gameTime) / 1000));
  timeSpan.textContent = left;
}

// ===================================================================
// ===== Target ki drawings (SVG) =====
// ===================================================================
// Terrorist: gehra libaas, nakaab, haath mein gun. Boss bhi yehi, bas lal aur "BOSS"
function terroristSvg(bodyColor = "#3b4636", label = "THREAT") {
  return `
<svg viewBox="0 0 80 160" class="target-art" aria-hidden="true">
  <rect x="10" y="42" width="60" height="118" rx="14" fill="${bodyColor}"/>
  <rect x="32" y="34" width="16" height="12" fill="#2a2a2a"/>
  <circle cx="40" cy="22" r="16" fill="#1f1f1f"/>
  <rect x="27" y="16" width="26" height="7" rx="3.5" fill="#d2a67c"/>
  <circle cx="34" cy="19.5" r="1.7" fill="#111"/>
  <circle cx="46" cy="19.5" r="1.7" fill="#111"/>
  <circle cx="40" cy="22" r="15" fill="none" stroke="#ff4d3d" stroke-width="1.2" stroke-dasharray="3 2"/>
  <ellipse cx="40" cy="72" rx="16" ry="20" fill="none" stroke="#ff4d3d" stroke-width="1.2" stroke-dasharray="3 2"/>
  <path d="M46 98 H76 V104 H58 L55 114 H48 Z" fill="#111"/>
  <rect x="22" y="138" width="36" height="12" rx="2" fill="#b3261e"/>
  <text x="40" y="147.5" text-anchor="middle" font-size="8" font-weight="bold" fill="#fff" font-family="Arial">${label}</text>
</svg>`;
}

// Civilian: neeli shirt, muskurata chehra, "DON'T SHOOT" ki hari patti
const CIVILIAN_PARTS = `
  <rect x="10" y="42" width="60" height="118" rx="14" fill="#5b9bd5"/>
  <path d="M30 42 L40 56 L50 42 Z" fill="#fff"/>
  <rect x="32" y="34" width="16" height="12" fill="#e0b48a"/>
  <circle cx="40" cy="22" r="16" fill="#e8bd92"/>
  <path d="M24 18 Q26 4 40 5 Q54 4 56 18 Q48 11 40 12 Q32 11 24 18 Z" fill="#5a3a22"/>
  <circle cx="34" cy="22" r="1.7" fill="#222"/>
  <circle cx="46" cy="22" r="1.7" fill="#222"/>`;

const CIVILIAN_SVG = `
<svg viewBox="0 0 80 160" class="target-art" aria-hidden="true">
  ${CIVILIAN_PARTS}
  <path d="M33 29 Q40 34 47 29" fill="none" stroke="#7a3b2a" stroke-width="1.6" stroke-linecap="round"/>
  <rect x="14" y="136" width="52" height="14" rx="2" fill="#2e9e44"/>
  <text x="40" y="146" text-anchor="middle" font-size="8" font-weight="bold" fill="#fff" font-family="Arial">DON'T SHOOT</text>
</svg>`;

// Hostage: civilian aage, terrorist peeche se pakde hue (sirf us ka sar aur kandha dikhta hai)
const HOSTAGE_SVG = `
<svg viewBox="0 0 110 160" class="target-art" aria-hidden="true">
  <rect x="66" y="34" width="38" height="86" rx="10" fill="#3b4636"/>
  <circle cx="82" cy="18" r="14" fill="#1f1f1f"/>
  <rect x="71" y="13" width="23" height="6" rx="3" fill="#d2a67c"/>
  <circle cx="77" cy="16" r="1.5" fill="#111"/>
  <circle cx="88" cy="16" r="1.5" fill="#111"/>
  <circle cx="82" cy="18" r="13" fill="none" stroke="#ff4d3d" stroke-width="1.2" stroke-dasharray="3 2"/>
  ${CIVILIAN_PARTS}
  <path d="M38 30 Q40 27 42 30" fill="none" stroke="#7a3b2a" stroke-width="1.6" stroke-linecap="round"/>
  <rect x="26" y="47" width="46" height="8" rx="4" fill="#3b4636"/>
  <rect x="14" y="136" width="52" height="14" rx="2" fill="#e08a00"/>
  <text x="40" y="146" text-anchor="middle" font-size="8" font-weight="bold" fill="#fff" font-family="Arial">HOSTAGE</text>
</svg>`;

// ===================================================================
// ===== Target ke hisse (hit test) =====
// ===================================================================
// Ye sab 80×160 (hostage 110×160) ke hisaab se hain — upar ki SVG drawings se match!
const BULLSEYE_SIZE = 100;
const BODY_W = 80;
const BODY_H = 160;
const HOSTAGE_W = 110;

// Bullseye ki rings: style.css ke radial-gradient (28%, 46%, 64%, 82%, 100%) se match!
const RING_EDGES = [0.28, 0.46, 0.64, 0.82, 1];

const HEAD = { cx: 40, cy: 22, r: 16 };                // sar = 5
const CHEST = { cx: 40, cy: 72, rx: 16, ry: 20 };      // seena = 3
const TORSO = { x: 10, y: 42, w: 60, h: 118, r: 14 };  // baqi jism = 1
const NECK = { x: 32, y: 34, w: 16, h: 12 };

// Hostage wale terrorist ke hisse
const H_HEAD = { cx: 82, cy: 18, r: 14 };              // RESCUE = 5
const H_ARM = { x: 26, y: 47, w: 46, h: 8 };           // baazu = 1
const H_BODY = { x: 70, y: 34, w: 34, h: 86 };         // dikhne wala kandha/jism = 1

function insideCircle(x, y, c) {
  return Math.hypot(x - c.cx, y - c.cy) <= c.r;
}

function insideRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Gol konon wala rectangle (kandhe gol hain)
function insideRoundedRect(x, y, r) {
  if (!insideRect(x, y, r)) return false;
  const cx = Math.max(r.x + r.r, Math.min(x, r.x + r.w - r.r));
  const cy = Math.max(r.y + r.r, Math.min(y, r.y + r.h - r.r));
  return Math.hypot(x - cx, y - cy) <= r.r;
}

// Insaan ki shakal (sar + gardan + jism) ke andar?
function insidePerson(x, y) {
  return insideCircle(x, y, HEAD) || insideRect(x, y, NECK) || insideRoundedRect(x, y, TORSO);
}

// Goli target ke kis hisse par lagi? Jawab: { kind, points } ya null
//   kind: "ring" (bullseye), "head", "chest", "body", "rescue", "civilian"
function getHit(target, x, y) {
  const lx = (x - target.x) / target.scale;
  const ly = (y - target.y) / target.scale;

  switch (target.type) {
    case "bullseye": {
      const radius = BULLSEYE_SIZE / 2;
      const distance = Math.hypot(lx - radius, ly - radius) / radius;
      for (let i = 0; i < RING_EDGES.length; i++) {
        if (distance <= RING_EDGES[i]) return { kind: "ring", points: 5 - i };
      }
      return null;
    }
    case "terrorist":
    case "boss": {
      if (insideCircle(lx, ly, HEAD)) return { kind: "head", points: 5 };
      const ex = (lx - CHEST.cx) / CHEST.rx;
      const ey = (ly - CHEST.cy) / CHEST.ry;
      if (ex * ex + ey * ey <= 1) return { kind: "chest", points: 3 };
      if (insidePerson(lx, ly)) return { kind: "body", points: 1 };
      return null;
    }
    case "civilian":
      return insidePerson(lx, ly) ? { kind: "civilian", points: 0 } : null;
    case "hostage":
      if (insideCircle(lx, ly, H_HEAD)) return { kind: "rescue", points: 5 };
      if (insideRect(lx, ly, H_ARM)) return { kind: "body", points: 1 };
      if (insidePerson(lx, ly)) return { kind: "civilian", points: 0 };
      if (insideRect(lx, ly, H_BODY)) return { kind: "body", points: 1 };
      return null;
  }
  return null;
}

// ===================================================================
// ===== Targets =====
// ===================================================================
// Har target: { el, face, type, x, y, w, h, scale, vx, vy, paused, tasks, spawnedAt, cover, hp, maxHp }
let targets = [];
let coverEls = [];   // Cover level ke dabbe: { x, y, w, h, el }

// mix = { terrorist: 0.7, civilian: 0.3 } → in mein se ek, chance ke hisaab se
function pickType(mix) {
  const entries = Object.entries(mix);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = Math.random() * total;
  for (const [type, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return type;
  }
  return entries[0][0];
}

function makeTargetElement(type, w, h, x, y) {
  const el = document.createElement("div");
  el.className = `target ${type}`;
  el.style.width = `${w}px`;
  el.style.height = `${h}px`;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;

  const face = document.createElement("div");
  face.className = "target-face";
  if (type === "terrorist") face.innerHTML = terroristSvg();
  if (type === "boss") face.innerHTML = terroristSvg("#5a1f1f", "BOSS");
  if (type === "civilian") face.innerHTML = CIVILIAN_SVG;
  if (type === "hostage") face.innerHTML = HOSTAGE_SVG;
  el.appendChild(face);
  return { el, face };
}

// Target ke upar time ki patti (ya boss ki HP patti)
function addTopBar(el, className, durationMs) {
  const bar = document.createElement("div");
  bar.className = className;
  const fill = document.createElement("span");
  if (durationMs) fill.style.animationDuration = `${durationMs}ms`;
  bar.appendChild(fill);
  el.appendChild(bar);
  return fill;
}

// Naya target banao aur world mein daalo
function spawnTarget() {
  if (!isPlaying) return;

  // Boss ke ilawa kitne targets hain? Had se zyada na hon.
  const regular = targets.filter((t) => t.type !== "boss");
  if (regular.length >= round.maxTargets) return;

  const type = pickType(round.mix);
  const scale = round.targetScale;
  const baseW = type === "bullseye" ? BULLSEYE_SIZE : type === "hostage" ? HOSTAGE_W : BODY_W;
  const baseH = type === "bullseye" ? BULLSEYE_SIZE : BODY_H;
  const w = baseW * scale;
  const h = baseH * scale;

  // Cover level: kisi khali dabbe ke peeche se niklo
  let pos;
  let cover = null;
  if (round.covers) {
    const free = coverEls.filter((c) => !targets.some((t) => t.cover === c));
    if (free.length === 0) return;
    cover = free[Math.floor(Math.random() * free.length)];
    pos = { x: cover.x + (cover.w - w) / 2, y: cover.y - h * 0.62 };
  } else {
    pos = findFreeSpot(w, h);
  }

  const { el, face } = makeTargetElement(type, w, h, pos.x, pos.y);
  if (cover) el.classList.add("in-cover");
  addTopBar(el, "target-timer", round.targetTimeMs);
  world.appendChild(el);

  const angle = Math.random() * Math.PI * 2;
  const target = {
    el, face, type, x: pos.x, y: pos.y, w, h, scale, cover,
    vx: Math.cos(angle) * round.moveSpeed,
    vy: Math.sin(angle) * round.moveSpeed,
    paused: false,
    tasks: [],
    spawnedAt: gameTime,
  };
  targets.push(target);

  // Waqt khatam: target chala jayega
  target.tasks.push(schedule(() => targetEscaped(target), round.targetTimeMs));
}

// Boss level: ek bada boss jo poore level mein chalta rehta hai
function spawnBoss() {
  const b = round.boss;
  const w = BODY_W * b.scale;
  const h = BODY_H * b.scale;
  const pos = findFreeSpot(w, h);
  const { el, face } = makeTargetElement("boss", w, h, pos.x, pos.y);
  const hpFill = addTopBar(el, "boss-hp", 0);
  world.appendChild(el);

  const angle = Math.random() * Math.PI * 2;
  targets.push({
    el, face, hpFill, type: "boss", x: pos.x, y: pos.y, w, h, scale: b.scale, cover: null,
    vx: Math.cos(angle) * b.speed, vy: Math.sin(angle) * b.speed,
    paused: false, tasks: [], spawnedAt: gameTime, hp: b.hp, maxHp: b.hp,
  });
}

// Aisi jagah dhoondo jahan doosre targets se takkar na ho (15 koshishein)
function findFreeSpot(w, h) {
  let spot = null;
  for (let tries = 0; tries < 15; tries++) {
    spot = {
      x: Math.random() * (gameArea.clientWidth - w),
      y: PLAY_TOP + Math.random() * (gameArea.clientHeight - h - PLAY_TOP),
    };
    const overlaps = targets.some((t) =>
      spot.x < t.x + t.w + 10 && spot.x + w + 10 > t.x &&
      spot.y < t.y + t.h + 10 && spot.y + h + 10 > t.y);
    if (!overlaps) break;
  }
  return spot;
}

// Target ko screen se hatao (animation ke baad), phir naya bhejo
function removeTarget(target, animationClass) {
  target.tasks.forEach(cancelTask);
  target.paused = true;
  target.el.classList.add(animationClass);
  targets = targets.filter((t) => t !== target);

  setTimeout(() => target.el.remove(), 300);
  if (isPlaying && target.type !== "boss") {
    schedule(spawnTarget, SPAWN_DELAY_MS);
  }
}

// Waqt par goli nahi lagi
function targetEscaped(target) {
  const shouldHaveShot = target.type === "terrorist" || target.type === "hostage" || target.type === "bullseye";
  if (shouldHaveShot) resetCombo(); // terrorist nikal gaya — combo toot gaya
  removeTarget(target, "leave");
}

// Hit ke baad target thoda ruke (hole dikhe), phir gir jaye
function knockDown(target) {
  target.paused = true;
  target.tasks.forEach(cancelTask);
  const timerBar = target.el.querySelector(".target-timer");
  if (timerBar) timerBar.remove();
  target.tasks = [schedule(() => removeTarget(target, "down"), HIT_PAUSE_MS)];
}

function clearTargets() {
  targets.forEach((t) => t.tasks.forEach(cancelTask));
  targets = [];
  coverEls = [];
  world.innerHTML = ""; // targets, dabbe, holes, popups sab saaf
}

// Cover level ke dabbe banao
function buildCovers() {
  if (!round.covers) return;
  round.covers.forEach((c) => {
    const el = document.createElement("div");
    el.className = "cover";
    el.style.left = `${c.x}px`;
    el.style.top = `${c.y}px`;
    el.style.width = `${c.w}px`;
    el.style.height = `${c.h}px`;
    world.appendChild(el);
    coverEls.push({ ...c, el });
  });
}

// Chalne wale targets: har frame thoda aage, kinare se takra kar wapas
function moveTargets(seconds) {
  targets.forEach((t) => {
    if (t.paused || (t.vx === 0 && t.vy === 0)) return;
    t.x += t.vx * seconds;
    t.y += t.vy * seconds;

    const maxX = gameArea.clientWidth - t.w;
    const maxY = gameArea.clientHeight - t.h;
    if (t.x < 0 || t.x > maxX) {
      t.vx *= -1;
      t.x = Math.max(0, Math.min(t.x, maxX));
    }
    if (t.y < PLAY_TOP || t.y > maxY) {
      t.vy *= -1;
      t.y = Math.max(PLAY_TOP, Math.min(t.y, maxY));
    }

    t.el.style.left = `${t.x}px`;
    t.el.style.top = `${t.y}px`;
  });
}

// ===================================================================
// ===== Gun Selection =====
// ===================================================================
// Practice mein player khud gun chunta hai; campaign mein level ki gun fix hai
function selectGun(gunId) {
  if (mode === "campaign" || isPlaying || isCountingDown) return;
  practiceGunId = gunId;
  localStorage.setItem(SAVE.gun, gunId);
  setGun(gunId);
}

function setGun(gunId) {
  currentGunId = gunId;
  ammo = GUNS[gunId].magSize;
  updateGunDisplay();
  updateAmmoDisplay();
}

function updateGunDisplay() {
  const gun = GUNS[currentGunId];
  gunNameSpan.textContent = gun.name;
  gunInfoSpan.textContent = gun.info;
  gunMounts.forEach((mount) => {
    mount.classList.toggle("selected", mount.dataset.gun === currentGunId);
  });
  updateCrosshairSize();
}

// Abhi goli kitni idhar udhar ja sakti hai (Sniper par scope laga ho to kam)
function getCurrentSpread() {
  const gun = GUNS[currentGunId];
  return isScoped ? gun.scopedSpread : gun.spread;
}

// Crosshair ka gola spread jitna bada — player ko dikhe goli kahan tak ja sakti hai
function updateCrosshairSize() {
  const size = 18 + getCurrentSpread() * 2;
  crosshair.style.width = `${size}px`;
  crosshair.style.height = `${size}px`;
}

gunMounts.forEach((mount) => {
  mount.addEventListener("click", () => selectGun(mount.dataset.gun));
});

// ===================================================================
// ===== Ammo aur Reload =====
// ===================================================================
function updateAmmoDisplay() {
  const gun = GUNS[currentGunId];
  ammoCountSpan.textContent = `${ammo} / ${gun.magSize}`;
  ammoCountSpan.classList.toggle("low", ammo <= Math.ceil(gun.magSize / 4));

  if (isReloading) {
    reloadMsg.textContent = "RELOADING...";
    reloadMsg.style.display = "block";
  } else if (ammo === 0 && isPlaying) {
    reloadMsg.textContent = gun.scope ? "KHALI! R dabao" : "KHALI! R dabao ya Right-Click karo";
    reloadMsg.style.display = "block";
  } else {
    reloadMsg.style.display = "none";
  }
}

function reload() {
  const gun = GUNS[currentGunId];
  if (!isPlaying || isPaused || isReloading || ammo === gun.magSize) return;

  stopAutoFire();
  setScope(false); // reload karte waqt scope hata do
  isReloading = true;
  playReloadSound(gun.reloadMs);

  reloadBar.style.setProperty("--reload-time", `${gun.reloadMs}ms`);
  restartAnimation(reloadBar, "running");
  updateAmmoDisplay();

  reloadTask = schedule(() => {
    isReloading = false;
    ammo = gun.magSize;
    reloadBar.classList.remove("running");
    updateAmmoDisplay();
  }, gun.reloadMs);
}

// ===================================================================
// ===== Score, Combo, Star Progress =====
// ===================================================================
function setScore(value) {
  score = Math.max(0, value); // score 0 se neeche nahi jata
  scoreSpan.textContent = score;
  updateStarProgress();
}

function resetCombo() {
  comboStreak = 0;
  updateComboDisplay();
}

function getComboBonus() {
  return Math.min(Math.floor(comboStreak / HITS_PER_COMBO_STEP), MAX_COMBO_BONUS);
}

function updateComboDisplay() {
  const bonus = getComboBonus();
  if (comboStreak >= 2 && isPlaying) {
    comboBox.textContent = bonus > 0 ? `COMBO ${comboStreak} 🔥 +${bonus}` : `COMBO ${comboStreak}`;
    comboBox.style.display = "block";
  } else {
    comboBox.style.display = "none";
  }
}

// Campaign: upar beech mein "⭐⭐ ke liye 23 aur" aur bharti hui patti
function updateStarProgress() {
  if (mode !== "campaign" || !isPlaying) {
    starProgress.style.display = "none";
    return;
  }
  starProgress.style.display = "block";

  const goals = round.stars;
  const nextIndex = goals.findIndex((needed) => score < needed);
  if (nextIndex === -1) {
    starProgressText.textContent = "⭐⭐⭐ mil gaye!";
    starProgressFill.style.width = "100%";
    return;
  }
  const from = nextIndex === 0 ? 0 : goals[nextIndex - 1];
  const to = goals[nextIndex];
  const earned = "⭐".repeat(nextIndex);
  starProgressText.textContent =
    `${earned ? earned + " · " : ""}${"⭐".repeat(nextIndex + 1)} ke liye ${to - score} aur`;
  starProgressFill.style.width = `${((score - from) / (to - from)) * 100}%`;
}

// ===================================================================
// ===== Crosshair =====
// ===================================================================
const CROSSHAIR_STYLES = ["classic", "cross", "dot", "circle-dot"];
const styleButtons = document.querySelectorAll(".ch-style-btn");
const colorButtons = document.querySelectorAll(".ch-color-btn");

let crosshairStyle = localStorage.getItem(SAVE.crosshairStyle) || "classic";
let crosshairColor = localStorage.getItem(SAVE.crosshairColor) || "rgb(0, 213, 255)";

function applyCrosshair() {
  crosshair.classList.remove(...CROSSHAIR_STYLES);
  crosshair.classList.add(crosshairStyle);
  document.querySelectorAll(".crosshair-shape").forEach((el) => {
    el.style.setProperty("--ch-color", crosshairColor);
  });
  styleButtons.forEach((btn) => btn.classList.toggle("selected", btn.dataset.style === crosshairStyle));
  colorButtons.forEach((btn) => btn.classList.toggle("selected", btn.dataset.color === crosshairColor));
}

styleButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    crosshairStyle = btn.dataset.style;
    localStorage.setItem(SAVE.crosshairStyle, crosshairStyle);
    applyCrosshair();
  });
});

colorButtons.forEach((btn) => {
  btn.style.background = btn.dataset.color;
  btn.addEventListener("click", () => {
    crosshairColor = btn.dataset.color;
    localStorage.setItem(SAVE.crosshairColor, crosshairColor);
    applyCrosshair();
  });
});

gameArea.addEventListener("mousemove", (event) => {
  const rect = gameArea.getBoundingClientRect();
  mouseX = event.clientX - rect.left - gameArea.clientLeft;
  mouseY = event.clientY - rect.top - gameArea.clientTop;

  crosshair.style.left = `${mouseX}px`;
  crosshair.style.top = `${mouseY}px`;

  // Scope ka gola mouse ke saath chale, aur zoom isi jagah par ho
  scopeOverlay.style.setProperty("--x", `${mouseX}px`);
  scopeOverlay.style.setProperty("--y", `${mouseY}px`);
  world.style.transformOrigin = `${mouseX}px ${mouseY}px`;
});

gameArea.addEventListener("mouseenter", () => {
  crosshair.style.display = "block";
});

gameArea.addEventListener("mouseleave", () => {
  crosshair.style.display = "none";
  stopAutoFire();
  setScope(false);
});

// ===================================================================
// ===== Awaazein (Web Audio API — koi file nahi) =====
// ===================================================================
let audioCtx = null;
let noiseBuffer = null;
let masterGain = null; // saari awaazein isi se guzarti hain — volume aur mute yahan
let volume = Number(localStorage.getItem(SAVE.volume) ?? 80);
let isMuted = localStorage.getItem(SAVE.muted) === "1";

function getAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.connect(audioCtx.destination);
    applyVolume();

    // White noise (shhh wali awaaz) ka 1 second ka buffer, ek hi baar banao
    const length = audioCtx.sampleRate * 1;
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return audioCtx;
}

function applyVolume() {
  muteBtn.textContent = isMuted || volume === 0 ? "🔇" : volume < 40 ? "🔉" : "🔊";
  volumeSlider.value = volume;
  if (masterGain) masterGain.gain.value = isMuted ? 0 : volume / 100;
}

function toggleMute() {
  isMuted = !isMuted;
  localStorage.setItem(SAVE.muted, isMuted ? "1" : "0");
  applyVolume();
}

muteBtn.addEventListener("click", toggleMute);
volumeSlider.addEventListener("input", () => {
  volume = Number(volumeSlider.value);
  isMuted = false;
  localStorage.setItem(SAVE.volume, volume);
  localStorage.setItem(SAVE.muted, "0");
  applyVolume();
});

// Har gun ki apni awaaz — GUNS mein "sound" ki values se banti hai
function playGunshot(sound) {
  const ctx = getAudio();
  const now = ctx.currentTime;

  // 1) "Crack" — noise ka tez dhamaka
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(sound.crackFreq, now);
  filter.frequency.exponentialRampToValueAtTime(300, now + sound.decay * 0.8);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(sound.crackGain, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + sound.decay);

  noise.connect(filter).connect(noiseGain).connect(masterGain);
  noise.start(now);
  noise.stop(now + sound.decay);

  // 2) "Boom" — neeche jaati hui bhaari awaaz
  const boom = ctx.createOscillator();
  boom.type = "sine";
  boom.frequency.setValueAtTime(sound.boomFreq, now);
  boom.frequency.exponentialRampToValueAtTime(40, now + sound.decay * 0.5);

  const boomGain = ctx.createGain();
  boomGain.gain.setValueAtTime(sound.boomGain, now);
  boomGain.gain.exponentialRampToValueAtTime(0.001, now + sound.decay * 0.5);

  boom.connect(boomGain).connect(masterGain);
  boom.start(now);
  boom.stop(now + sound.decay * 0.5);
}

// Ek seedhi tone — beep, ting, buzzer sab isi se bante hain
function playTone(freq, { type = "square", delay = 0, volume = 0.3, length = 0.04, endFreq = null } = {}) {
  const ctx = getAudio();
  const now = ctx.currentTime + Math.max(0, delay);

  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + length);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + length);

  osc.connect(gain).connect(masterGain);
  osc.start(now);
  osc.stop(now + length);
}

// Bullseye par lohe ki "TING", body target par gatte ki "thup"
function playHitSound(type) {
  if (type === "bullseye") {
    playTone(1800, { type: "triangle", delay: 0.04, volume: 0.3, length: 0.4 });
    playTone(2750, { type: "triangle", delay: 0.04, volume: 0.3, length: 0.4 });
    playTone(300, { delay: 0.04, volume: 0.25, length: 0.05, endFreq: 80 });
  } else {
    playTone(220, { type: "triangle", delay: 0.04, volume: 0.5, length: 0.12, endFreq: 70 });
    playTone(900, { delay: 0.04, volume: 0.12, length: 0.03 });
  }
}

// Civilian / hostage ko goli lagi — ghalat kaam wala buzzer
function playWrongSound() {
  playTone(160, { type: "sawtooth", delay: 0.05, volume: 0.3, length: 0.35 });
  playTone(120, { type: "sawtooth", delay: 0.05, volume: 0.25, length: 0.35 });
}

// Goli dabbe (cover) mein lagi — lakdi ki "tak"
function playWoodSound() {
  playTone(380, { type: "triangle", delay: 0.03, volume: 0.35, length: 0.07, endFreq: 150 });
}

// Boss gira — teen oonchi hoti dhamakedar tones
function playBossDownSound() {
  [0, 0.12, 0.24].forEach((d, i) => playTone(330 * (i + 1), { type: "triangle", delay: d, volume: 0.3, length: 0.25 }));
}

// Reload: shuru mein magazine nikalne ki "tik", aakhir mein lagne ki "tak-tak"
function playReloadSound(reloadMs) {
  const seconds = reloadMs / 1000;
  playTone(500, { volume: 0.25 });
  playTone(900, { delay: seconds - 0.15 });
  playTone(1200, { delay: seconds - 0.05 });
}

// Har star milne par oonchi hoti hui "ding"
function playStarSound(index) {
  playTone(660 * Math.pow(1.25, index), { type: "triangle", volume: 0.25, length: 0.3 });
}

// Achievement khula — chhoti si khushi wali dhun
function playAchievementSound() {
  [523, 659, 784, 1047].forEach((f, i) => playTone(f, { type: "triangle", delay: i * 0.08, volume: 0.2, length: 0.2 }));
}

// ===================================================================
// ===== Effects =====
// ===================================================================
// Animation ko shuru se dobara chalao (class hata kar, reflow, phir lagao)
function restartAnimation(el, className) {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function recoil(gun) {
  crosshair.style.setProperty("--kick", `${gun.kick}px`);
  crosshair.style.setProperty("--kick-scale", gun.kickScale);
  restartAnimation(crosshair, "recoil");
}

function shakeScreen(gun) {
  if (gun.shake === 0) return;
  world.style.setProperty("--shake", `${gun.shake}px`);
  restartAnimation(world, "shake");
}

function showMuzzleFlash(gun) {
  muzzleFlash.style.left = `${mouseX}px`;
  muzzleFlash.style.top = `${mouseY}px`;
  muzzleFlash.style.width = `${gun.flash}px`;
  muzzleFlash.style.height = `${gun.flash}px`;
  restartAnimation(muzzleFlash, "flash");
}

function makeBulletHole(parent, x, y, extraClass, size) {
  const hole = document.createElement("div");
  hole.className = `bullet-hole ${extraClass}`;
  hole.style.left = `${x}px`;
  hole.style.top = `${y}px`;
  hole.style.width = `${size}px`;
  hole.style.height = `${size}px`;
  parent.appendChild(hole);
  return hole;
}

// Target par 6 se zyada hole? Sab se purane dheere se fade kar ke hata do
function fadeOldHoles(target) {
  const holes = target.face.querySelectorAll(".bullet-hole:not(.fading)");
  for (let i = 0; i < holes.length - MAX_TARGET_HOLES; i++) {
    const oldest = holes[i];
    oldest.classList.add("fading");
    setTimeout(() => oldest.remove(), 600);
  }
}

function showScorePopup(x, y, text, extraClass = "") {
  const popup = document.createElement("div");
  popup.className = `score-popup ${extraClass}`;
  popup.textContent = text;
  popup.style.left = `${x}px`;
  popup.style.top = `${y}px`;
  world.appendChild(popup);
  setTimeout(() => popup.remove(), 1000);
}

function setScope(on) {
  const gun = GUNS[currentGunId];
  if (on && (!gun.scope || !isPlaying || isPaused || isReloading)) return;
  if (isScoped === on) return;

  isScoped = on;
  gameArea.classList.toggle("scoped", on);
  world.style.transform = on ? `scale(${SCOPE_ZOOM})` : "";
  updateCrosshairSize();
}

// ===================================================================
// ===== Goli chalana =====
// ===================================================================
// (x, y) par sab se upar wala target dhoondo (jo baad mein bana wo upar dikhta hai)
function findTargetAt(x, y) {
  for (let i = targets.length - 1; i >= 0; i--) {
    const hit = getHit(targets[i], x, y);
    if (hit) return { target: targets[i], hit };
  }
  return null;
}

// Goli kisi dabbe (cover) mein to nahi lagi? Dabbe targets ke aage hain.
function findCoverAt(x, y) {
  return coverEls.find((c) => insideRect(x, y, c)) || null;
}

function fire() {
  if (!isPlaying || isPaused || isReloading) return;

  const gun = GUNS[currentGunId];
  const now = performance.now();
  if (now - lastShotTime < gun.cooldownMs - 15) return; // gun abhi tayyar nahi
  lastShotTime = now;

  if (ammo === 0) {
    playTone(1500, { volume: 0.2, length: 0.03 }); // khali trigger ki "tik"
    updateAmmoDisplay();
    return;
  }

  ammo--;
  stats.shots++;
  updateAmmoDisplay();
  recoil(gun);
  shakeScreen(gun);
  showMuzzleFlash(gun);
  playGunshot(gun.sound);
  const spread = getCurrentSpread();

  // Har chharra crosshair ke aas paas spread ke andar kahin bhi lagta hai.
  // Har target ke liye: sab se achha hit, aur kya kisi chharre ne civilian ko chhua?
  const results = new Map();
  let hitCover = false;

  for (let i = 0; i < gun.pellets; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = spread * Math.sqrt(Math.random());
    const x = mouseX + Math.cos(angle) * distance;
    const y = mouseY + Math.sin(angle) * distance;

    const cover = findCoverAt(x, y);
    if (cover) {
      makeBulletHole(cover.el, x - cover.x, y - cover.y, "hit", gun.holeSize);
      hitCover = true;
      continue;
    }

    const found = findTargetAt(x, y);
    if (!found) {
      const hole = makeBulletHole(world, x, y, "miss", gun.holeSize);
      setTimeout(() => hole.remove(), 2000);
      continue;
    }

    const t = found.target;
    makeBulletHole(t.face, x - t.x, y - t.y, "hit", gun.holeSize * t.scale);
    const r = results.get(t) || { best: null, civilian: null };
    if (found.hit.kind === "civilian") {
      r.civilian = r.civilian || { x, y };
    } else if (!r.best || found.hit.points > r.best.points) {
      r.best = { ...found.hit, x, y };
    }
    results.set(t, r);
  }

  if (hitCover) playWoodSound();

  if (results.size === 0) {
    handleMiss(mouseX, mouseY, hitCover ? "COVER" : "MISS");
    return;
  }

  let hitSomethingGood = false;
  results.forEach((r, target) => {
    fadeOldHoles(target);
    // Civilian ko chhua to saza — chahe saath mein terrorist ko bhi lagi ho
    if (r.civilian) {
      handleCivilianHit(target, r.civilian.x, r.civilian.y);
    } else if (r.best) {
      handleGoodHit(gun, target, r.best);
      hitSomethingGood = true;
    }
  });
  if (hitSomethingGood) stats.hits++;
}

function handleGoodHit(gun, target, hit) {
  playHitSound(target.type);
  missStreak = 0;

  // Gire hue / ruke hue target par dobara goli = sirf hole, point nahi
  if (target.paused) return;

  comboStreak++;
  stats.bestCombo = Math.max(stats.bestCombo, comboStreak);
  updateComboDisplay();

  // Points = hissa (+ sniper ka ×2) + gun bonus + combo bonus + quick bonus
  const isTopZone = hit.points === 5;
  let total = isTopZone ? hit.points * gun.bullseyeMultiplier : hit.points;
  total += gun.hitBonus + getComboBonus();

  const isQuick = target.type !== "boss" && gameTime - target.spawnedAt <= QUICK_MS;
  if (isQuick) {
    total += QUICK_BONUS;
    stats.quick++;
  }

  setScore(score + total);

  let label = "";
  if (isTopZone) {
    stats.headshots++;
    label = hit.kind === "ring" ? "BULLSEYE! " : hit.kind === "rescue" ? "RESCUE! " : "HEADSHOT! ";
  }
  if (hit.kind === "rescue") {
    stats.rescues++;
    addRescue();
  }
  showScorePopup(hit.x, hit.y, `${label}+${total}${isQuick ? " ⚡" : ""}`, isTopZone ? "bullseye" : "");

  if (target.type === "terrorist" || target.type === "hostage") unlock("firstBlood");
  checkLiveAchievements();

  if (target.type === "boss") {
    damageBoss(target, hit);
  } else {
    knockDown(target);
  }
}

// Boss: sar = 3, seena = 2, baqi = 1 nuqsan
function damageBoss(boss, hit) {
  const damage = hit.kind === "head" ? 3 : hit.kind === "chest" ? 2 : 1;
  boss.hp = Math.max(0, boss.hp - damage);
  boss.hpFill.style.width = `${(boss.hp / boss.maxHp) * 100}%`;
  restartAnimation(boss.el, "hurt");

  if (boss.hp === 0) {
    stats.bossDown = true;
    setScore(score + BOSS_BONUS);
    showScorePopup(boss.x + boss.w / 2, boss.y + boss.h / 3, `BOSS DOWN! +${BOSS_BONUS}`, "boss-down");
    playBossDownSound();
    unlock("bossSlayer");
    knockDown(boss);
  }
}

function handleCivilianHit(target, x, y) {
  if (target.paused) return; // pehle hi lag chuki hai

  const isHostage = target.type === "hostage";
  const penalty = isHostage ? HOSTAGE_PENALTY : CIVILIAN_PENALTY;
  stats.civilians++;
  playWrongSound();
  resetCombo();
  setScore(score - penalty);
  showScorePopup(x, y, `${isHostage ? "HOSTAGE HIT!" : "CIVILIAN!"} −${penalty}`, "civilian-hit");
  restartAnimation(gameArea, "danger"); // game area pal bhar lal chamke
  knockDown(target);
}

function handleMiss(x, y, label) {
  resetCombo();
  const penalty = MISS_PENALTIES[Math.min(missStreak, MISS_PENALTIES.length - 1)];
  missStreak++;
  setScore(score - penalty);
  showScorePopup(x, y, `${label} -${penalty}`, "miss");
}

function stopAutoFire() {
  clearInterval(autoFireTimer);
  autoFireTimer = null;
}

gameArea.addEventListener("mousedown", (event) => {
  if (!isPlaying || isPaused) return;

  // Right-Click: Sniper par scope, baqi guns par reload
  if (event.button === 2) {
    if (GUNS[currentGunId].scope) {
      setScope(true);
    } else {
      reload();
    }
    return;
  }
  if (event.button !== 0) return;

  fire();

  const gun = GUNS[currentGunId];
  if (gun.auto) {
    stopAutoFire();
    autoFireTimer = setInterval(fire, gun.cooldownMs);
  }
});

window.addEventListener("mouseup", (event) => {
  stopAutoFire();
  if (event.button === 2) setScope(false);
});

gameArea.addEventListener("contextmenu", (event) => event.preventDefault());

// Keyboard: R = reload, Esc/P = pause, M = mute, 1–6 = gun (sirf practice)
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "r") return reload();
  if (key === "escape" || key === "p") return togglePause();
  if (key === "m") return toggleMute();

  const index = Number(event.key) - 1;
  if (index >= 0 && index < GUN_KEYS.length) selectGun(GUN_KEYS[index]);
});

// Doosri window / tab par gaye to game khud pause
window.addEventListener("blur", () => {
  if (isPlaying && !isPaused) togglePause();
});

// ===================================================================
// ===== Pause =====
// ===================================================================
function togglePause() {
  if (!isPlaying) return;
  isPaused = !isPaused;

  if (isPaused) {
    stopAutoFire();
    setScope(false);
    gameArea.classList.add("paused"); // CSS animations bhi ruk jayein
    showScreen("pause");
  } else {
    gameArea.classList.remove("paused");
    showScreen(null);
  }
}

// ===================================================================
// ===== Achievements =====
// ===================================================================
const ACHIEVEMENTS = {
  firstBlood:   { icon: "🎯", name: "Pehla Shikar", desc: "Pehla terrorist giraya" },
  headhunter:   { icon: "💀", name: "Headhunter", desc: "Ek round mein 10 headshots" },
  cleanHands:   { icon: "🕊️", name: "Saaf Haath", desc: "Civilians wala level bina kisi civilian ko maare pass kiya" },
  sharpshooter: { icon: "🎖️", name: "Sharpshooter", desc: "Round mein 90%+ accuracy (kam se kam 15 goliyan)" },
  comboKing:    { icon: "🔥", name: "Combo King", desc: "15 ka combo banaya" },
  quickDraw:    { icon: "⚡", name: "Quick Draw", desc: "Ek round mein 10 QUICK hits" },
  rescuer:      { icon: "🤝", name: "Rescuer", desc: "Kul 5 hostages chhudaye" },
  bossSlayer:   { icon: "👑", name: "Boss Slayer", desc: "Boss ko giraya" },
  bullseyePro:  { icon: "🏹", name: "Bullseye Pro", desc: "Practice mein 100+ score" },
  perfectionist:{ icon: "🌟", name: "Perfectionist", desc: "Saare levels mein 3 ⭐" },
};

let unlockedAchievements = new Set(loadJSON(SAVE.achievements, []));

function unlock(id) {
  if (unlockedAchievements.has(id)) return;
  unlockedAchievements.add(id);
  localStorage.setItem(SAVE.achievements, JSON.stringify([...unlockedAchievements]));
  showToast(`${ACHIEVEMENTS[id].icon} Achievement: ${ACHIEVEMENTS[id].name}`);
  playAchievementSound();
  updateAchievementCount();
}

// Khelte waqt check hone wale
function checkLiveAchievements() {
  if (mode === "campaign" && stats.headshots >= 10) unlock("headhunter");
  if (comboStreak >= 15) unlock("comboKing");
  if (stats.quick >= 10) unlock("quickDraw");
}

// Round khatam hone par check hone wale
function checkEndAchievements(passed) {
  const accuracy = stats.shots > 0 ? stats.hits / stats.shots : 0;
  if (stats.shots >= 15 && accuracy >= 0.9) unlock("sharpshooter");
  if (mode === "practice" && score >= 100) unlock("bullseyePro");
  if (mode === "campaign" && passed) {
    const hasInnocents = round.mix.civilian || round.mix.hostage;
    if (hasInnocents && stats.civilians === 0) unlock("cleanHands");
    if (campaignProgress.every((p) => p.stars === 3)) unlock("perfectionist");
  }
}

function addRescue() {
  const total = (Number(localStorage.getItem(SAVE.rescues)) || 0) + 1;
  localStorage.setItem(SAVE.rescues, total);
  if (total >= 5) unlock("rescuer");
}

function updateAchievementCount() {
  $("achievement-count").textContent = `${unlockedAchievements.size}/${Object.keys(ACHIEVEMENTS).length}`;
}

function buildAchievementList() {
  const list = $("achievement-list");
  list.innerHTML = "";
  Object.entries(ACHIEVEMENTS).forEach(([id, a]) => {
    const done = unlockedAchievements.has(id);
    const item = document.createElement("div");
    item.className = done ? "achievement done" : "achievement";
    item.innerHTML = `<span class="a-icon">${done ? a.icon : "🔒"}</span>
      <span class="a-text"><b>${a.name}</b><small>${a.desc}</small></span>`;
    list.appendChild(item);
  });
}

// Upar se aane wala chhota paigham
let toastTimeout = null;
function showToast(text) {
  toast.textContent = text;
  restartAnimation(toast, "show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 3000);
}

// ===================================================================
// ===== Screens =====
// ===================================================================
let tutorialReturn = "menu"; // tutorial ke baad kahan jana hai

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  if (name) screens[name].classList.add("active");
  gameArea.classList.toggle("screen-open", Boolean(name)); // HUD (ammo waghera) chhupa do
}

function showMenu() {
  mode = "menu";
  document.body.classList.remove("campaign");
  setGun(practiceGunId);
  modeInfo.textContent = "Menu se CAMPAIGN ya PRACTICE chunein";
  updateAchievementCount();
  showScreen("menu");
}

function showLevels() {
  // Pehli dafa campaign khola? Pehle "How to Play" dikhao
  if (!localStorage.getItem(SAVE.tutorialSeen)) {
    showTutorial("levels");
    return;
  }
  mode = "campaign";
  document.body.classList.add("campaign");
  modeInfo.textContent = "Campaign — level chunein";
  buildLevelGrid();
  showScreen("levels");
}

function showTutorial(returnTo) {
  tutorialReturn = returnTo;
  localStorage.setItem(SAVE.tutorialSeen, "1");
  showScreen("tutorial");
}

function buildLevelGrid() {
  const grid = $("level-grid");
  grid.innerHTML = "";
  LEVELS.forEach((level, i) => {
    const progress = campaignProgress[i];
    const unlocked = isLevelUnlocked(i);

    const card = document.createElement("button");
    card.className = unlocked ? "level-card" : "level-card locked";
    card.innerHTML = `
      <span class="level-num">${unlocked ? i + 1 : "🔒"}</span>
      <span class="level-name">${level.name}</span>
      <span class="level-gun">🔫 ${GUNS[level.gun].name}</span>
      <span class="level-stars">${starsText(progress.stars)}</span>
      <span class="level-best">${progress.best > 0 ? `Best: ${progress.best}` : "&nbsp;"}</span>`;

    card.addEventListener("mousedown", (event) => event.stopPropagation());
    if (unlocked) card.addEventListener("click", () => showIntro(i));
    grid.appendChild(card);
  });
}

function starsText(count) {
  return "★".repeat(count) + "☆".repeat(3 - count);
}

// Level mein kaun se targets hain, un ki chhoti si fehrist
function buildLegend(level) {
  const rows = [];
  if (level.boss) rows.push(`<span><i class="legend boss"></i> Boss: ${level.boss.hp} HP, girane par +${BOSS_BONUS}</span>`);
  if (level.mix.terrorist) rows.push(`<span><i class="legend terrorist"></i> Terrorist: sar 5 · seena 3 · baqi 1</span>`);
  if (level.mix.hostage) rows.push(`<span><i class="legend hostage"></i> Hostage: sirf terrorist ka sar · galti −${HOSTAGE_PENALTY}</span>`);
  if (level.mix.civilian) rows.push(`<span><i class="legend civilian"></i> Civilian: mat maaro! −${CIVILIAN_PENALTY}</span>`);
  return rows.join("");
}

function showIntro(levelIndex) {
  mode = "campaign";
  document.body.classList.add("campaign");
  currentLevelIndex = levelIndex;
  const level = LEVELS[levelIndex];
  setGun(level.gun);

  $("intro-number").textContent = `LEVEL ${levelIndex + 1}`;
  $("intro-name").textContent = level.name;
  $("intro-gun").textContent = `🔫 ${GUNS[level.gun].name} — ${GUNS[level.gun].info}`;
  $("intro-desc").textContent = level.description;
  $("intro-legend").innerHTML = buildLegend(level);
  $("intro-stars").textContent =
    `⭐ ${level.stars[0]}   ⭐⭐ ${level.stars[1]}   ⭐⭐⭐ ${level.stars[2]}   ·   ${level.duration} second`;
  modeInfo.textContent = `Campaign — Level ${levelIndex + 1}: ${level.name}`;
  showScreen("intro");
}

// ===================================================================
// ===== Round shuru aur khatam =====
// ===================================================================
// 3, 2, 1, GO! — phir round shuru (countdown ke dauran pause nahi hota)
function runCountdown(onDone) {
  const steps = ["3", "2", "1", "GO!"];
  isCountingDown = true;
  countdownBox.style.display = "flex";

  steps.forEach((text, i) => {
    countdownTimeouts.push(setTimeout(() => {
      countdownBox.textContent = text;
      restartAnimation(countdownBox, "tick");
      playTone(text === "GO!" ? 1320 : 660, { volume: 0.2, length: text === "GO!" ? 0.3 : 0.12 });
    }, i * 700));
  });

  countdownTimeouts.push(setTimeout(() => {
    countdownBox.style.display = "none";
    isCountingDown = false;
    onDone();
  }, steps.length * 700));
}

function startPractice() {
  mode = "practice";
  round = PRACTICE;
  document.body.classList.remove("campaign");
  setGun(practiceGunId);
  modeInfo.textContent = "Practice — bullseye, koi bhi gun (Menu par deewar se ya 1–6 se chunein)";
  startRound();
}

function startLevel(levelIndex) {
  mode = "campaign";
  currentLevelIndex = levelIndex;
  round = LEVELS[levelIndex];
  document.body.classList.add("campaign");
  setGun(round.gun);
  modeInfo.textContent = `Level ${levelIndex + 1}: ${round.name}`;
  startRound();
}

function startRound() {
  if (isPlaying || isCountingDown) return;

  missStreak = 0;
  comboStreak = 0;
  resetStats();
  ammo = GUNS[currentGunId].magSize;
  isReloading = false;
  isPaused = false;
  gameTime = 0;
  tasks = [];
  roundEndAt = round.duration * 1000;

  setScore(0);
  timeSpan.textContent = round.duration;
  showScreen(null);
  gameArea.classList.remove("paused");
  document.body.classList.add("playing");
  clearTargets();
  buildCovers();
  updateComboDisplay();
  updateAmmoDisplay();

  runCountdown(() => {
    isPlaying = true;
    updateAmmoDisplay();
    updateStarProgress();

    if (round.boss) spawnBoss();
    // Pehle targets thode thode waqfe se aayein
    for (let i = 0; i < round.maxTargets; i++) {
      schedule(spawnTarget, i * 500);
    }
    schedule(endRound, roundEndAt);

    lastFrameTime = 0;
    loopFrame = requestAnimationFrame(gameLoop);
  });
}

// Round rok do (time khatam ho ya player beech mein Menu / Restart dabaye)
function stopRound() {
  countdownTimeouts.forEach(clearTimeout);
  countdownTimeouts = [];
  cancelAnimationFrame(loopFrame);
  tasks = [];
  stopAutoFire();
  setScope(false);
  isPlaying = false;
  isPaused = false;
  isCountingDown = false;
  isReloading = false;
  countdownBox.style.display = "none";
  reloadBar.classList.remove("running");
  gameArea.classList.remove("paused");
  clearTargets();
  updateAmmoDisplay();
  updateComboDisplay();
  updateStarProgress();
  document.body.classList.remove("playing");
}

function endRound() {
  timeSpan.textContent = 0;
  stopRound();

  $("final-score").textContent = score;
  const accuracy = stats.shots > 0 ? Math.round((stats.hits / stats.shots) * 100) : 0;
  $("stat-shots").textContent = stats.shots;
  $("stat-hits").textContent = stats.hits;
  $("stat-accuracy").textContent = `${accuracy}%`;
  $("stat-special").textContent = stats.headshots;
  $("stat-special-label").textContent = mode === "campaign" ? "Headshots" : "Bullseyes";
  $("stat-best-combo").textContent = stats.bestCombo;
  $("stat-civilians").textContent = stats.civilians;
  $("stat-civilians").parentElement.style.display = mode === "campaign" ? "" : "none";

  const passed = mode === "campaign" ? showLevelResult() : showPracticeResult();
  checkEndAchievements(passed);
  showScreen("result");
}

function showPracticeResult() {
  const title = $("result-title");
  title.textContent = "GAME OVER";
  title.className = "screen-title";
  $("result-stars").innerHTML = "";

  const isNewHighScore = score > highScore;
  if (isNewHighScore) {
    highScore = score;
    localStorage.setItem(SAVE.highScore, highScore);
    highScoreSpan.textContent = highScore;
  }
  const note = $("new-high-score");
  note.textContent = "NEW HIGH SCORE!";
  note.style.display = isNewHighScore ? "block" : "none";

  $("result-levels-btn").style.display = "none";
  $("result-next-btn").style.display = "none";
  $("result-retry-btn").textContent = "Play Again";
  return true;
}

function showLevelResult() {
  const level = LEVELS[currentLevelIndex];
  const stars = level.stars.filter((needed) => score >= needed).length;
  const passed = stars > 0;

  // Progress save karo (sirf behtar ho to)
  const progress = campaignProgress[currentLevelIndex];
  const isNewBest = score > progress.best;
  progress.stars = Math.max(progress.stars, stars);
  progress.best = Math.max(progress.best, score);
  saveCampaignProgress();

  const title = $("result-title");
  title.textContent = passed ? "LEVEL COMPLETE!" : "LEVEL FAILED";
  title.className = `screen-title ${passed ? "passed" : "failed"}`;

  // Stars ek ek kar ke chamkein
  const starBox = $("result-stars");
  starBox.innerHTML = "";
  for (let i = 0; i < 3; i++) {
    const star = document.createElement("span");
    star.className = "result-star";
    star.textContent = "★";
    starBox.appendChild(star);
    if (i < stars) {
      setTimeout(() => {
        star.classList.add("earned");
        playStarSound(i);
      }, 400 + i * 350);
    }
  }

  const note = $("new-high-score");
  if (passed) {
    note.textContent = "NEW BEST SCORE!";
    note.style.display = isNewBest ? "block" : "none";
  } else {
    note.textContent = `1 ⭐ ke liye ${level.stars[0]} points chahiye the`;
    note.style.display = "block";
  }

  const hasNext = currentLevelIndex < LEVELS.length - 1;
  $("result-levels-btn").style.display = "";
  $("result-next-btn").style.display = passed && hasNext ? "" : "none";
  $("result-retry-btn").textContent = "Retry";
  return passed;
}

function restartRound() {
  stopRound();
  if (mode === "campaign") startLevel(currentLevelIndex);
  else startPractice();
}

// ===================================================================
// ===== Campaign Progress (browser mein save) =====
// ===================================================================
function loadJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch (e) {
    return fallback; // kharab data ho to shuru se
  }
}

function loadCampaignProgress() {
  const saved = loadJSON(SAVE.campaign, []);
  return LEVELS.map((_, i) => ({
    stars: (saved[i] && saved[i].stars) || 0,
    best: (saved[i] && saved[i].best) || 0,
  }));
}

function saveCampaignProgress() {
  localStorage.setItem(SAVE.campaign, JSON.stringify(campaignProgress));
}

// Pehla level hamesha khula; baqi tab jab pichle mein kam se kam 1 star ho
function isLevelUnlocked(index) {
  return index === 0 || campaignProgress[index - 1].stars > 0;
}

// ===================================================================
// ===== Buttons =====
// ===================================================================
$("campaign-btn").addEventListener("click", showLevels);
$("practice-btn").addEventListener("click", startPractice);
$("tutorial-btn").addEventListener("click", () => showTutorial("menu"));
$("achievements-btn").addEventListener("click", () => {
  buildAchievementList();
  showScreen("achievements");
});
$("achievements-back-btn").addEventListener("click", showMenu);
$("tutorial-ok-btn").addEventListener("click", () => {
  if (tutorialReturn === "levels") showLevels();
  else showMenu();
});
$("levels-back-btn").addEventListener("click", showMenu);
$("reset-progress-btn").addEventListener("click", () => {
  if (!confirm("Campaign ke saare stars aur best scores mita dein? Sirf Level 1 khula rahega.")) return;
  localStorage.removeItem(SAVE.campaign);
  campaignProgress = loadCampaignProgress();
  buildLevelGrid();
});
$("intro-back-btn").addEventListener("click", showLevels);
$("intro-start-btn").addEventListener("click", () => startLevel(currentLevelIndex));

$("pause-resume-btn").addEventListener("click", togglePause);
$("pause-restart-btn").addEventListener("click", restartRound);
$("pause-menu-btn").addEventListener("click", () => {
  stopRound();
  showMenu();
});

$("result-menu-btn").addEventListener("click", showMenu);
$("result-levels-btn").addEventListener("click", showLevels);
$("result-retry-btn").addEventListener("click", restartRound);
$("result-next-btn").addEventListener("click", () => showIntro(currentLevelIndex + 1));

// Upar wala "Menu" button: khel ke beech dabaya to poochh kar round band karo
menuBtn.addEventListener("click", () => {
  if (isPlaying || isCountingDown) {
    if (!isPaused && isPlaying) togglePause();
    if (!confirm("Round chhod kar Menu par jana hai? Is round ka score save nahi hoga.")) return;
    stopRound();
  }
  showMenu();
});

// Screens ke buttons par mouse dabana goli na gine
document.querySelectorAll(".screen button").forEach((btn) => {
  btn.addEventListener("mousedown", (event) => event.stopPropagation());
});

// ===== Practice High Score =====
highScoreSpan.textContent = highScore;

$("reset-high-score-btn").addEventListener("click", () => {
  if (!confirm("Kya aap sach mein Practice High Score 0 karna chahte hain?")) return;
  highScore = 0;
  localStorage.removeItem(SAVE.highScore);
  highScoreSpan.textContent = highScore;
});

// ===== Shuru mein =====
// Tutorial ki tasveerein (wahi drawings jo game mein hain)
document.querySelectorAll(".tutorial-art").forEach((box) => {
  const art = box.dataset.art;
  box.innerHTML = art === "terrorist" ? terroristSvg() : art === "civilian" ? CIVILIAN_SVG : HOSTAGE_SVG;
});

applyCrosshair();
applyVolume();
updateGunDisplay();
updateAmmoDisplay();
showMenu();
