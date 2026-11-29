/* =========================================================
   Cute♡Collect  —  p5.js + ml5.js (handPose)
   모바일 전용 웹앱 · Firebase(Firestore)로 친구들과 공유

   · 디자인 기준 크기: 1449 x 2576 (일러스트 대지와 똑같이)
   · 모든 위치(L)는 이 크기 기준 좌표예요.
   · 화면: main → collect(카메라) → review(점수 매기기)
                 → my / friends / how to use
   ========================================================= */

const W = 1449;
const H = 2576;
const PAGE_H = 3400; // my/friends 배경 높이 (긴 폰 대비)

const C = {
  bg: "#FDD4F2",
  pink: "#FF0090",
  mint: "#77ECE4",
  ink: "#2B1A22",
  white: "#FFFFFF",
};

/* ---------- 1. 그래픽 파일 ---------- */
const ASSETS = {
  mainBg: "assets/main_bg.jpg", // 메인 (작은 하트는 지우고 코드로 띄움)
  collectFrame: "assets/collect_overlay.png", // 카메라 화면 장식 (배경 투명)
  myBg: "assets/my_bg.jpg", // my 배경 (민트 칸은 코드로 그림)
  friendsBg: "assets/friends_bg.jpg", // friends 배경 (랭킹 판 포함)
  howtoCard: "assets/howto_card.png", // how to use 안내문
  heartSmall: "assets/heart_small.png", // 떠다니는 작은 하트
  heartMask: "assets/heart_mask.png", // 랭킹 하트 모양
  rankOver1: "assets/rank_over_1.png", // 1st 글자 (사진 위에 올라감)
  rankOver2: "assets/rank_over_2.png", // 2nd
  rankOver3: "assets/rank_over_3.png", // 3rd
};

/* ---------- 2. 레이아웃 (1449x2576 기준) ---------- */
const L = {
  main: {
    collect: { x: 147, y: 654, w: 1155, h: 1167 },
    my: { x: 63, y: 1691, w: 408, h: 412 },
    howto: { x: 966, y: 1691, w: 409, h: 412 },
    friends: { x: 515, y: 2026, w: 408, h: 411 },
  },
  camera: {
    view: { x: 70, y: 420, w: 1309, h: 1750, r: 70 }, // 카메라 영상 = 사진 영역
    indicator: { x: 1180, y: 1985, w: 150, h: 135 }, // 손하트 유지 표시
    cross: { x: 725, y: 1288, r: 96 }, // 가운데 + 표시
  },
  bar: {
    left: { x: 242, y: 2360, r: 95 }, // 왼쪽 동그라미
    right: { x: 1206, y: 2360, r: 95 }, // 오른쪽 동그라미
    center: { x: 330, y: 2215, w: 790, h: 290 }, // collect! 글자
  },
  slider: { x: 150, y: 1960, w: 1150, h: 170 }, // 점수 바 (1~100)
  score: { x: 370, y: 1560, w: 710, h: 360 }, // 큰 점수 숫자
  my: {
    back: { x: 172, y: 177, r: 100 },
    slot: { w: 465, h: 698, r: 92 },
    top: 396,
    rowGap: 785,
    clipTop: 345,
    rowX: [
      [367, 914],
      [111, 659],
      [350, 897],
    ], // 3줄마다 반복
    border: [4, 6, 7, 4, 3], // 바깥부터 흰·연보라·하늘·민트선·흰 두께
  },
  friends: {
    back: { x: 178, y: 175, r: 100 },
    card: { w: 370, h: 555, r: 85 },
    top: 417,
    gap: 629,
    xs: [759, 963], // 지그재그
    clipTop: 385,
    clipLeft: 725,
    border: [3, 4, 4, 3, 2],
    rank: [
      { x: 59, y: 828 },
      { x: 58, y: 1492 },
      { x: 59, y: 2140 },
    ],
  },
  // how to use 안내문: 멈추는 위치(가운데 cx, cy), 너비, 기울기(도)
  howto: {
    cx: 830,
    cy: 1490,
    w: 1290,
    rot: -13.7,
    fromX: 1300,
    fromY: 2100,
    dur: 650,
  },
};

/* ---------- 3. 설정 ---------- */
const LINE = {
  draw: 12, // 화면에 그리는 하트 선 (분홍)
  glow: 6, // 그 선의 흰 테두리
  ui: 4,
};
const HOLD_MS = 900; // 손하트를 이만큼 유지하면 촬영
const PHOTO_W = 600; // 저장 사진 크기 (카메라 칸 비율 3:4, Firestore 1MB 제한 안으로)
const PHOTO_H = 802;
const DEFAULT_SCORE = 50;
const FLOATERS = 9; // 떠다니는 하트 개수

// 카메라가 안 켜질 때 보여줄 짧은 안내 [큰 글씨, 작은 글씨]
const CAM_MSG = {
  NotAllowedError: [
    "카메라 권한이 꺼져 있어요",
    "브라우저 설정에서 허용한 뒤 화면을 눌러주세요",
  ],
  NotFoundError: ["카메라를 찾을 수 없어요", "화면을 눌러 다시 시도"],
  NotReadableError: [
    "다른 앱이 카메라를 쓰고 있어요",
    "그 앱을 닫고 화면을 눌러주세요",
  ],
  inapp: [
    "Safari나 Chrome에서 열어주세요",
    "앱 안의 브라우저는 카메라가 막혀 있어요",
  ],
  http: ["https 주소로 열어주세요", "http 주소에서는 카메라가 막혀 있어요"],
  unsupported: [
    "카메라를 지원하지 않는 브라우저예요",
    "Safari나 Chrome에서 열어주세요",
  ],
  error: ["카메라를 켤 수 없어요", "화면을 눌러 다시 시도"],
};

/* ---------- 상태 ---------- */
let img = {}; // 불러온 그래픽
let s = 1,
  ox = 0,
  oy = 0; // 화면 배율 / 여백
let scene = "main";

// 나 (이 폰) — 처음 들어올 때 자동으로 아이디가 생겨요
const ME = {
  uid:
    localStorage.getItem("cc.uid") ||
    "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
  name: localStorage.getItem("cc.name") || "",
};
localStorage.setItem("cc.uid", ME.uid);

let thumbs = {}; // 사진 id → p5.Image
let heartCache = {}; // 사진 id → 하트 모양으로 자른 사진

let videoEl = null;
let facing = "environment"; // 'environment' 후면, 'user' 전면
let camReady = false,
  camError = "";

// 카톡·인스타 등 앱 안 브라우저는 카메라가 막혀 있는 경우가 많음
const UA = navigator.userAgent || "";
const IN_APP =
  /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|Line\/|everytimeApp|DaumApps/i.test(
    UA,
  );

// 카톡에서 열면 기본 브라우저로 다시 열기
if (/KAKAOTALK/i.test(UA)) {
  location.href =
    "kakaotalk://web/openExternal?url=" + encodeURIComponent(location.href);
}
let crop = { sx: 0, sy: 0, sw: 1, sh: 1 };

let handPose = null,
  modelReady = false,
  detecting = false;
let hands = [];
const DEBUG = /[?&]debug/.test(location.search);
let debugInfo = null;
let holdMs = 0,
  heartPt = null;

let photo = null; // 방금 찍은 사진 (p5.Graphics)
let curStroke = null; // 카메라 화면에 그리는 중인 선
let fading = []; // 하트로 인식 안 된 선 (사라지는 중)
let rating = DEFAULT_SCORE; // 1~100
let sliding = false; // 점수 바 드래그 중

let myItems = null; // null이면 불러오는 중
let friendItems = null;
let rankItems = [];
let scrollY = 0;
let scrollVel = 0;
let loadToken = 0;
let uploading = false;
let detailItem = null;
let detailFrom = "my";
let delArmed = false;

let howto = { state: "closed", t0: 0 }; // closed | opening | open | closing
let floaters = [];
let heartMaskData = null;
let tinted = {};

let flash = 0;
let fadeIn = 0; // 화면 바뀔 때 부드럽게
let toastMsg = "",
  toastT = 0;

const pointer = {
  down: false,
  x: 0,
  y: 0,
  sx: 0,
  sy: 0,
  moved: false,
  lastY: 0,
  lastT: 0,
};

/* =========================================================
   p5 기본 함수
   ========================================================= */
function preload() {
  for (const k in ASSETS) {
    if (ASSETS[k]) {
      img[k] = loadImage(
        ASSETS[k],
        () => {},
        () => {
          img[k] = null;
          console.warn("이미지 못 찾음:", ASSETS[k]);
        },
      );
    }
  }
}

function setup() {
  pixelDensity(Math.min(2, displayDensity()));
  const cnv = createCanvas(windowWidth, windowHeight);
  fit();
  DB.init();
  makeTintedHearts();
  makeFloaters();

  const el = cnv.elt;
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", () => {
    pointer.down = false;
    curStroke = null;
    sliding = false;
  });
  el.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      scrollBy_(e.deltaY / s);
    },
    { passive: false },
  );

  // 손 인식 모델은 미리 불러 둠
  if (typeof ml5 !== "undefined") {
    handPose = ml5.handPose({ maxHands: 2, flipped: false }, () => {
      modelReady = true;
      tryDetect();
    });
  } else {
    console.warn("ml5를 못 불러왔어요 — 손하트 인식 없이 동작");
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopCamera();
    else if (scene === "camera") startCamera();
  });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  fit();
  makeFloaters();
}

function fit() {
  s = Math.min(width / W, height / H);
  ox = (width - W * s) / 2;
  // my / friends 는 위에 붙이고 아래로 배경이 이어짐, 나머지는 가운데
  oy = scene === "my" || scene === "friends" ? 0 : (height - H * s) / 2;
}

function draw() {
  background(C.bg);
  updateScroll();

  push();
  translate(ox, oy);
  scale(s);

  if (scene === "main") drawMain();
  else if (scene === "camera") drawCamera();
  else if (scene === "review") drawReview();
  else if (scene === "my") drawMy();
  else if (scene === "friends") drawFriends();
  else if (scene === "detail") drawDetail();
  pop();

  drawFloaters();

  push();
  translate(ox, oy);
  scale(s);
  if (scene === "main" && howto.state !== "closed") drawHowto();
  if (uploading) {
    noStroke();
    fill(253, 212, 242, 170);
    rect(-ox / s, -oy / s, width / s, height / s);
    loadingDots(W / 2, H / 2);
  }
  drawToast();
  pop();

  if (fadeIn > 0) {
    noStroke();
    fill(253, 212, 242, fadeIn);
    rect(0, 0, width, height);
    fadeIn -= 32;
  }
  if (flash > 0) {
    noStroke();
    fill(255, flash);
    rect(0, 0, width, height);
    flash -= 20;
  }
}

/* =========================================================
   화면 이동
   ========================================================= */
function goto(next) {
  if (scene === "camera" && next !== "camera") stopCamera();
  scene = next;
  fadeIn = 255;
  curStroke = null;
  fading = [];
  holdMs = 0;
  heartPt = null;
  delArmed = false;
  scrollVel = 0;
  howto.state = "closed";
  fit();
  if (next === "camera") startCamera();
}

/* =========================================================
   main
   ========================================================= */
function drawMain() {
  drawAsset("mainBg", { x: 0, y: 0, w: W, h: H }, () => {});
}

function mainButtons() {
  const m = L.main;
  // 작은 하트 먼저 (큰 하트와 살짝 겹쳐서)
  return [
    { heart: m.my, fn: () => openMy() },
    { heart: m.howto, fn: () => openHowto() },
    { heart: m.friends, fn: () => openFriends() },
    { heart: m.collect, fn: () => goto("camera") },
  ];
}

/* ---------- how to use : 오른쪽 아래에서 올라오는 안내문 ---------- */
function openHowto() {
  howto.state = "opening";
  howto.t0 = millis();
}

function closeHowto() {
  if (howto.state === "closing") return;
  howto.state = "closing";
  howto.t0 = millis();
}

function drawHowto() {
  const h = L.howto;
  const t = constrain((millis() - howto.t0) / h.dur, 0, 1);
  if (howto.state === "opening" && t >= 1) howto.state = "open";
  if (howto.state === "closing" && t >= 1) {
    howto.state = "closed";
    return;
  }
  const p =
    howto.state === "closing"
      ? 1 - t * t * t
      : howto.state === "open"
        ? 1
        : easeOutBack(t);
  const card = img.howtoCard;
  if (!card) return;
  const w = h.w;
  const ch = (card.height / card.width) * w;
  push();
  translate(lerp(h.cx + h.fromX, h.cx, p), lerp(h.cy + h.fromY, h.cy, p));
  rotate(radians(lerp(h.rot + 14, h.rot, p)));
  image(card, -w / 2, -ch / 2, w, ch);
  pop();
}

/* =========================================================
   collect (카메라)
   ========================================================= */
function drawCamera() {
  const v = L.camera.view;

  clipRound(v, () => {
    if (camReady) {
      drawVideo(v);
    } else {
      noStroke();
      fill(255, 236, 248);
      rect(v.x, v.y, v.w, v.h);
      fill(C.pink);
      textAlign(CENTER, CENTER);
      textFont("Oswald");
      if (camError) {
        const msg = CAM_MSG[camError] || CAM_MSG.error;
        textSize(64);
        text(msg[0], v.x + v.w / 2, v.y + v.h / 2 + 150);
        textSize(40);
        text(msg[1], v.x + v.w / 2, v.y + v.h / 2 + 240);
      } else {
        textSize(60);
        text("· · ·", v.x + v.w / 2, v.y + v.h / 2 + 170);
      }
    }
  });

  if (!camReady) markCamReady(); // 이벤트를 놓쳐도 여기서 확인
  updateHeartGesture();

  drawAsset("collectFrame", { x: 0, y: 0, w: W, h: H }, () => {});
  drawCross(L.camera.cross);
  if (camReady) drawIndicator(L.camera.indicator, holdMs / HOLD_MS);

  if (DEBUG) drawDebug();

  // 화면에 그리는 하트 선
  drawStrokes(
    fading.map((f) => f.pts),
    fading.map((f) => f.a),
  );
  fading = fading.filter((f) => (f.a -= 12) > 0);
  if (curStroke) drawStrokes([curStroke]);

  // 손하트 위치 표시
  if (heartPt) {
    const sz = 110 + 50 * (holdMs / HOLD_MS);
    noStroke();
    fill(255, 0, 144, 220);
    heartShape(heartPt.x, heartPt.y - sz * 0.5, sz, sz * 0.9);
  }

  iconBack(L.bar.left);
  iconFlip(L.bar.right);
  pressCircle(L.bar.left);
  pressCircle(L.bar.right);
  pressRect(L.bar.center);
}

function cameraButtons() {
  const b = L.bar;
  return [
    { c: b.left, fn: () => goto("main") },
    {
      c: b.right,
      fn: () => {
        facing = facing === "user" ? "environment" : "user";
        startCamera();
      },
    },
    { r: b.center, fn: () => takePhoto() },
  ];
}

function startCamera() {
  stopCamera();
  camReady = false;
  camError = "";

  if (IN_APP) {
    camError = "inapp";
    return;
  }
  if (!window.isSecureContext) {
    camError = "http";
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    camError = "unsupported";
    return;
  }

  const el = document.createElement("video");
  el.setAttribute("playsinline", "");
  el.setAttribute("webkit-playsinline", "");
  el.setAttribute("muted", "");
  el.setAttribute("autoplay", "");
  el.muted = true;
  el.playsInline = true;
  // iOS에서 숨긴 영상이 멈추지 않게 화면 구석에 아주 작게 둠
  Object.assign(el.style, {
    position: "fixed",
    left: "0",
    top: "0",
    width: "2px",
    height: "2px",
    opacity: "0.01",
    pointerEvents: "none",
    zIndex: "-1",
  });
  document.body.appendChild(el);
  videoEl = el;

  const tryGet = (constraints) =>
    navigator.mediaDevices.getUserMedia(constraints);

  tryGet({
    audio: false,
    video: {
      facingMode: { ideal: facing },
      width: { ideal: 1280 },
      height: { ideal: 720 },
    },
  })
    .catch((err) => {
      // 조건이 안 맞는 폰이면 가장 기본 설정으로 한 번 더
      if (
        err &&
        (err.name === "OverconstrainedError" ||
          err.name === "NotReadableError" ||
          err.name === "AbortError")
      ) {
        return tryGet({ audio: false, video: true });
      }
      throw err;
    })
    .then((stream) => {
      if (videoEl !== el) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      el.onloadeddata = () => markCamReady();
      el.srcObject = stream;
      const p = el.play();
      if (p && p.catch) p.catch(() => {});
    })
    .catch((err) => {
      console.warn("camera error:", err);
      camError = (err && err.name) || "error";
    });
}

function markCamReady() {
  if (camReady || !videoEl) return;
  if (videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
    // ml5가 영상 크기를 읽을 수 있게 실제 크기를 적어줌 (안 하면 손을 못 찾음)
    videoEl.width = videoEl.videoWidth;
    videoEl.height = videoEl.videoHeight;
    camReady = true;
    tryDetect();
  }
}

function stopCamera() {
  if (detecting && handPose) {
    try {
      handPose.detectStop();
    } catch (e) {}
  }
  detecting = false;
  hands = [];
  if (videoEl) {
    if (videoEl.srcObject)
      videoEl.srcObject.getTracks().forEach((t) => t.stop());
    videoEl.remove();
    videoEl = null;
  }
  camReady = false;
}

function tryDetect() {
  if (
    handPose &&
    modelReady &&
    camReady &&
    !detecting &&
    scene === "camera" &&
    videoEl
  ) {
    handPose.detectStart(videoEl, (results) => {
      hands = results;
    });
    detecting = true;
  }
}

// 영상을 카메라 칸 비율에 맞게 꽉 채우기 (잘라내기)
function updateCrop(r) {
  const vw = videoEl.videoWidth,
    vh = videoEl.videoHeight;
  if (!vw || !vh) return false;
  const ratio = r.w / r.h;
  if (vw / vh > ratio) {
    crop.sh = vh;
    crop.sw = vh * ratio;
    crop.sx = (vw - crop.sw) / 2;
    crop.sy = 0;
  } else {
    crop.sw = vw;
    crop.sh = vw / ratio;
    crop.sx = 0;
    crop.sy = (vh - crop.sh) / 2;
  }
  return true;
}

function drawVideo(r) {
  if (!updateCrop(r)) return;
  const ctx = drawingContext;
  push();
  if (facing === "user") {
    // 전면 카메라는 거울처럼
    translate(r.x + r.w, r.y);
    scale(-1, 1);
    ctx.drawImage(videoEl, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, r.w, r.h);
  } else {
    ctx.drawImage(
      videoEl,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      r.x,
      r.y,
      r.w,
      r.h,
    );
  }
  pop();
}

// 영상 좌표 → 디자인 좌표
function mapKp(p) {
  const v = L.camera.view;
  let x = ((p.x - crop.sx) / crop.sw) * v.w;
  const y = ((p.y - crop.sy) / crop.sh) * v.h + v.y;
  if (facing === "user") x = v.w - x;
  return { x: x + v.x, y };
}

/* ---------- 손하트 인식 ---------- */
function updateHeartGesture() {
  let found = null;
  if (camReady && hands && hands.length) {
    for (const h of hands) {
      const p = fingerHeart(h);
      if (p) {
        found = p;
        break;
      }
    }
  }

  if (found) {
    heartPt = mapKp(found);
    holdMs += deltaTime;
    if (holdMs >= HOLD_MS) {
      holdMs = 0;
      takePhoto();
    }
  } else {
    heartPt = null;
    holdMs = Math.max(0, holdMs - deltaTime * 2);
  }
}

// 손하트: 엄지 끝이 검지(끝~둘째 마디) 근처에 겹쳐 있고,
//        중지·약지·새끼는 접혀 있으면 손하트로 봐요.
// 잘 안 되면 주소 뒤에 ?debug 를 붙여서 숫자를 보며 HEART 값을 조절하세요.
const HEART = {
  touch: 0.55, // 엄지 끝 ~ 검지 거리 (손바닥 길이 대비, 클수록 느슨)
  curl: 1.45, // 접힌 손가락 판정 (클수록 느슨)
};

function fingerHeart(h) {
  const k = h.keypoints;
  if (!k || k.length < 21) return null;
  const d = (a, b) => dist(k[a].x, k[a].y, k[b].x, k[b].y);

  const palm = d(0, 9); // 손목 ~ 중지 뿌리
  if (palm < 15) return null;

  const touch = Math.min(d(4, 8), d(4, 7), d(4, 6)) / palm;
  const curls = [
    [12, 9],
    [16, 13],
    [20, 17],
  ].map(([tip, mcp]) => d(tip, 0) / d(mcp, 0));
  const curled = curls.filter((c) => c < HEART.curl).length >= 2; // 셋 중 둘만 접혀도 OK

  debugInfo = {
    touch: touch.toFixed(2),
    curls: curls.map((c) => c.toFixed(2)).join(" / "),
  };

  if (touch < HEART.touch && curled) {
    return { x: (k[4].x + k[7].x) / 2, y: (k[4].y + k[7].y) / 2 };
  }
  return null;
}

// ?debug 일 때: 손 관절 점과 판정 숫자 보기
function drawDebug() {
  noStroke();
  for (const h of hands || []) {
    (h.keypoints || []).forEach((p, i) => {
      const q = mapKp(p);
      fill(
        [4, 6, 7, 8].includes(i) ? C.pink : i === 0 || i === 9 ? C.mint : 255,
      );
      circle(q.x, q.y, 24);
    });
  }
  fill(0, 150);
  rect(110, 460, 1230, 300, 40);
  fill(255);
  textFont("monospace");
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  textSize(44);
  text(
    `model ${modelReady ? "ready" : "loading"} · hands ${hands ? hands.length : 0}`,
    150,
    490,
  );
  if (debugInfo) {
    text(`touch ${debugInfo.touch}  (< ${HEART.touch})`, 150, 565);
    text(`curl  ${debugInfo.curls}  (< ${HEART.curl})`, 150, 640);
  }
  if (!hands || !hands.length) debugInfo = null;
}

/* ---------- 화면에 그린 하트 인식 ----------
   한 번에 이어서 그린 선이 크게 한 바퀴 돌아 시작점 근처로 돌아오면 하트로 봐요. */
function isHeartDrawing(pts) {
  if (pts.length < 12) return false;
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity,
    len = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
    if (i) len += dist(p.x, p.y, pts[i - 1].x, pts[i - 1].y);
  }
  const size = Math.max(maxX - minX, maxY - minY);
  if (size < 200) return false; // 너무 작음
  const a = pts[0],
    b = pts[pts.length - 1];
  const closed = dist(a.x, a.y, b.x, b.y) < size * 0.4; // 시작점 근처로 돌아옴
  return closed && len > size * 2.2;
}

/* ---------- 촬영 ---------- */
function takePhoto(mark) {
  if (!camReady || !videoEl) {
    toast("카메라 준비 중");
    return;
  }
  const v = L.camera.view;
  if (!updateCrop(v)) return;

  const g = createGraphics(PHOTO_W, PHOTO_H);
  g.pixelDensity(1);
  const ctx = g.drawingContext;
  if (facing === "user") {
    ctx.translate(PHOTO_W, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(
    videoEl,
    crop.sx,
    crop.sy,
    crop.sw,
    crop.sh,
    0,
    0,
    PHOTO_W,
    PHOTO_H,
  );
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // 화면에 그린 하트를 사진에 같이 넣기
  if (mark) {
    const k = PHOTO_W / v.w;
    g.noFill();
    g.strokeJoin(ROUND);
    g.strokeCap(ROUND);
    for (const [col, wgt] of [
      [255, LINE.draw + LINE.glow * 2],
      [C.pink, LINE.draw],
    ]) {
      g.stroke(col);
      g.strokeWeight(wgt * k);
      smoothPath(mark, g, k, v.x, v.y);
    }
  }

  if (photo) photo.remove();
  photo = g;
  curStroke = null;
  rating = DEFAULT_SCORE;
  flash = 255;
  goto("review");
}

/* =========================================================
   review : 찍은 사진에 점수 매기기
   왼쪽 동그라미 = 다시 찍기, collect! = 저장
   ========================================================= */
function drawReview() {
  const v = L.camera.view;
  clipRound(v, () => {
    if (photo) image(photo, v.x, v.y, v.w, v.h);
  });
  drawAsset("collectFrame", { x: 0, y: 0, w: W, h: H }, () => {});

  scoreNumber(L.score, rating);
  scoreSlider(L.slider, rating);

  iconBack(L.bar.left);
  pressCircle(L.bar.left);
  pressRect(L.bar.center);
}

function reviewButtons() {
  return [
    { c: L.bar.left, fn: () => goto("camera") }, // 다시 찍기
    { r: L.bar.center, fn: () => saveCurrent() },
  ];
}

function drawStrokes(list, alphas) {
  noFill();
  strokeJoin(ROUND);
  strokeCap(ROUND);
  list.forEach((st, i) => {
    if (st.length < 2) return;
    const a = alphas ? alphas[i] : 255;
    stroke(255, a * 0.9);
    strokeWeight(LINE.draw + LINE.glow * 2);
    smoothPath(st, window);
    const c = color(C.pink);
    c.setAlpha(a);
    stroke(c);
    strokeWeight(LINE.draw);
    smoothPath(st, window);
  });
}

// 손 떨림을 줄여 부드러운 선으로 (g: 그릴 대상, k: 배율)
function smoothPath(pts, g, k = 1, offX = 0, offY = 0) {
  const P = (p) => [(p.x - offX) * k, (p.y - offY) * k];
  g.beginShape();
  g.curveVertex(...P(pts[0]));
  for (const p of pts) g.curveVertex(...P(p));
  g.curveVertex(...P(pts[pts.length - 1]));
  g.endShape();
}

function saveCurrent() {
  if (!photo || uploading) return;
  if (!ME.name) {
    askName(() => saveCurrent());
    return;
  }

  const data = photo.elt.toDataURL("image/jpeg", 0.72);
  const doc = {
    uid: ME.uid,
    name: ME.name,
    img: data,
    score: rating,
    t: Date.now(),
  };

  uploading = true;
  DB.addPhoto(doc)
    .then((id) => {
      loadImage(data, (im) => (thumbs[id] = im));
      uploading = false;
      toast("collected ♡");
      openMy();
    })
    .catch((err) => {
      console.warn("upload error:", err);
      uploading = false;
      toast("upload ✕");
    });
}

/* =========================================================
   my : 내가 모은 귀여움 (최신순, 스크롤)
   ========================================================= */
function openMy() {
  myItems = null;
  scrollY = 0;
  goto("my");
  const token = ++loadToken;
  DB.photosByUser(ME.uid)
    .then((arr) => {
      if (token !== loadToken) return;
      myItems = arr;
      arr.forEach(loadThumb);
    })
    .catch((err) => {
      console.warn(err);
      if (token === loadToken) {
        myItems = [];
        toast("load ✕");
      }
    });
}

function mySlotCount() {
  const n = myItems ? myItems.length : 0;
  return Math.max(6, n + (n % 2));
}

function mySlot(i) {
  const m = L.my;
  const row = Math.floor(i / 2);
  return {
    x: m.rowX[row % 3][i % 2],
    y: m.top + row * m.rowGap - scrollY,
    w: m.slot.w,
    h: m.slot.h,
  };
}

function myMaxScroll() {
  const m = L.my;
  const rows = Math.ceil(mySlotCount() / 2);
  const bottom = m.top + (rows - 1) * m.rowGap + m.slot.h + 140;
  return Math.max(0, bottom - height / s);
}

function drawMy() {
  drawAsset("myBg", { x: 0, y: 0, w: W, h: PAGE_H }, () => {});
  const m = L.my;
  clipRect({ x: 0, y: m.clipTop, w: W, h: PAGE_H }, () => {
    for (let i = 0; i < mySlotCount(); i++) {
      const r = mySlot(i);
      if (r.y > height / s || r.y + r.h < m.clipTop - 40) continue;
      const it = myItems && myItems[i];
      photoCard(r, m.slot.r, m.border, it);
    }
  });
  if (myItems === null) loadingDots(W / 2, 1300);
  iconBack({ x: 172, y: 177, r: 95 });
  pressCircle(m.back);
}

function myButtons() {
  return [{ c: L.my.back, fn: () => goto("main") }];
}

function tapMy(p) {
  if (!myItems || p.y < L.my.clipTop) return;
  for (let i = 0; i < mySlotCount(); i++) {
    if (!inRect(p, mySlot(i))) continue;
    if (myItems[i]) openDetail(myItems[i], "my");
    else if (myItems.length === 0) goto("camera"); // 비어 있으면 바로 수집하러
    return;
  }
}

/* =========================================================
   friends : 친구들의 귀여움 + 랭킹
   왼쪽 랭킹(모두의 사진 점수 1~3위)은 고정, 오른쪽 사진만 스크롤
   ========================================================= */
function openFriends() {
  friendItems = null;
  rankItems = [];
  scrollY = 0;
  goto("friends");
  const token = ++loadToken;
  Promise.all([DB.recentPhotos(60), DB.bestPhotos(3)])
    .then(([recent, best]) => {
      if (token !== loadToken) return;
      friendItems = recent.filter((p) => p.uid !== ME.uid);
      rankItems = best;
      friendItems.forEach(loadThumb);
      best.forEach(loadThumb);
    })
    .catch((err) => {
      console.warn(err);
      if (token === loadToken) {
        friendItems = [];
        toast("load ✕");
      }
    });
}

function friendCount() {
  return Math.max(4, friendItems ? friendItems.length : 0);
}

function friendCard(i) {
  const f = L.friends;
  return {
    x: f.xs[i % 2],
    y: f.top + i * f.gap - scrollY,
    w: f.card.w,
    h: f.card.h,
  };
}

function friendsMaxScroll() {
  const f = L.friends;
  const bottom = f.top + (friendCount() - 1) * f.gap + f.card.h + 160;
  return Math.max(0, bottom - height / s);
}

function drawFriends() {
  drawAsset("friendsBg", { x: 0, y: 0, w: W, h: PAGE_H }, () => {});
  const f = L.friends;

  // 오른쪽 사진들 (스크롤)
  clipRect({ x: f.clipLeft, y: f.clipTop, w: W, h: PAGE_H }, () => {
    for (let i = 0; i < friendCount(); i++) {
      const r = friendCard(i);
      if (r.y > height / s || r.y + r.h + 120 < f.clipTop) continue;
      const it = friendItems && friendItems[i];
      photoCard(r, f.card.r, f.border, it);
      if (it) {
        scoreHeart(r.x + r.w - 87, r.y + r.h - 89, 128, it.score);
        namePill(it.name, r.x + 18, r.y + 18, 78);
      }
    }
  });

  // 랭킹 (고정)
  const ctx = drawingContext;
  rankItems.forEach((it, i) => {
    const pos = f.rank[i];
    const hp = heartPhoto(it);
    const mw = img.heartMask.width,
      mh = img.heartMask.height;
    if (hp) ctx.drawImage(hp, pos.x, pos.y, mw, mh);
    const over = img["rankOver" + (i + 1)];
    if (over) image(over, pos.x, pos.y);
    scoreOutline(it.score, pos.x + mw / 2, pos.y + mh * 0.58, 96);
    namePill(it.name, pos.x + mw / 2 - 90, pos.y + mh * 0.68, 76, true);
  });

  if (friendItems === null) loadingDots(1090, 1300);
  iconBack({ x: 178, y: 175, r: 95 });
  pressCircle(f.back);
}

function friendsButtons() {
  return [{ c: L.friends.back, fn: () => goto("main") }];
}

function tapFriends(p) {
  const f = L.friends;
  // 랭킹 하트
  for (let i = 0; i < rankItems.length; i++) {
    const pos = f.rank[i];
    const box = {
      x: pos.x,
      y: pos.y,
      w: img.heartMask.width,
      h: img.heartMask.height,
    };
    if (inHeart(p, box)) return openDetail(rankItems[i], "friends");
  }
  if (!friendItems || p.x < f.clipLeft || p.y < f.clipTop) return;
  for (let i = 0; i < friendItems.length; i++) {
    if (inRect(p, friendCard(i))) return openDetail(friendItems[i], "friends");
  }
}

/* =========================================================
   detail : 사진 크게 보기
   왼쪽 동그라미 = 뒤로, 오른쪽 동그라미 = 삭제(내 사진만, 두 번 누르기)
   ========================================================= */
function openDetail(it, from) {
  detailItem = it;
  detailFrom = from;
  const keep = scrollY;
  goto("detail");
  scrollY = keep;
}

function backFromDetail() {
  const keep = scrollY;
  scene = detailFrom;
  fadeIn = 255;
  fit();
  scrollY = keep;
}

function drawDetail() {
  const it = detailItem;
  if (!it) {
    goto("main");
    return;
  }
  const v = L.camera.view;
  const th = thumbs[it.id];
  clipRound(v, () => {
    noStroke();
    fill(C.mint);
    rect(v.x, v.y, v.w, v.h);
    if (th) imageCover(th, v.x, v.y, v.w, v.h, 0);
  });
  drawAsset("collectFrame", { x: 0, y: 0, w: W, h: H }, () => {});

  // collect! 글자 위에 점수와 이름
  const c = L.bar.center;
  noStroke();
  fill(C.white);
  rect(c.x + 20, c.y + 45, c.w - 40, c.h - 90, 40);
  scoreOutline(it.score, c.x + c.w / 2, c.y + c.h / 2, 150);
  namePill(it.name, v.x + 40, v.y + 40, 80);

  const mine = it.uid === ME.uid;
  if (mine) {
    // 오른쪽 동그라미에 삭제 표시
    const r = L.bar.right;
    stroke(C.white);
    strokeWeight(14);
    strokeCap(ROUND);
    const u = delArmed ? 46 : 36;
    line(r.x - u, r.y - u, r.x + u, r.y + u);
    line(r.x + u, r.y - u, r.x - u, r.y + u);
  }
  iconBack(L.bar.left);
  pressCircle(L.bar.left);
  if (mine) pressCircle(L.bar.right);
}

function detailButtons() {
  const list = [{ c: L.bar.left, fn: () => backFromDetail() }];
  if (detailItem && detailItem.uid === ME.uid) {
    list.push({
      c: L.bar.right,
      fn: () => {
        if (!delArmed) {
          delArmed = true;
          toast("한 번 더 누르면 삭제");
          return;
        }
        const it = detailItem;
        uploading = true;
        DB.deletePhoto(it.id)
          .then(() => {
            uploading = false;
            detailFrom === "my" ? openMy() : openFriends();
          })
          .catch((err) => {
            console.warn(err);
            uploading = false;
            toast("delete ✕");
          });
      },
    });
  }
  return list;
}

/* =========================================================
   사진 칸 / 사진 불러오기
   ========================================================= */
function loadThumb(it) {
  if (thumbs[it.id] || thumbs[it.id] === false) return;
  thumbs[it.id] = false; // 불러오는 중
  loadImage(it.img, (im) => {
    thumbs[it.id] = im;
  });
}

// 민트 칸 + 줄무늬 테두리 (사진이 있으면 사진으로 채움)
function photoCard(r, radius, widths, it) {
  const cols = ["#FFFFFF", "#E8A8E5", "#CFEBFF", "#8ED9C4", "#FFFFFF"];
  let e = widths.reduce((a, b) => a + b, 0);
  noStroke();
  for (let k = 0; k < widths.length; k++) {
    fill(cols[k]);
    rect(r.x - e, r.y - e, r.w + 2 * e, r.h + 2 * e, radius + e);
    e -= widths[k];
  }
  fill(C.mint);
  rect(r.x, r.y, r.w, r.h, radius);
  const th = it && thumbs[it.id];
  if (th) imageCover(th, r.x, r.y, r.w, r.h, radius);
}

// 하트 모양으로 자른 사진 (랭킹용)
function heartPhoto(it) {
  if (heartCache[it.id]) return heartCache[it.id];
  const th = thumbs[it.id];
  const m = img.heartMask;
  if (!th || !m) return null;
  const c = document.createElement("canvas");
  c.width = m.width;
  c.height = m.height;
  const x = c.getContext("2d");
  const k = Math.max(c.width / th.width, c.height / th.height);
  const sw = c.width / k,
    sh = c.height / k;
  x.drawImage(
    th.canvas,
    (th.width - sw) / 2,
    (th.height - sh) / 2,
    sw,
    sh,
    0,
    0,
    c.width,
    c.height,
  );
  x.globalCompositeOperation = "destination-in";
  x.drawImage(m.canvas, 0, 0);
  heartCache[it.id] = c;
  return c;
}

// 작은 하트 + 점수 (friends 카드 오른쪽 아래)
function scoreHeart(x, y, size, score) {
  const ctx = drawingContext;
  if (tinted.white)
    ctx.drawImage(tinted.white, x - 6, y - 6, size + 12, size + 12);
  if (tinted.pink) ctx.drawImage(tinted.pink, x, y, size, size);
  scoreOutline(score, x + size / 2, y + size * 0.45, size * 0.36);
}

function makeTintedHearts() {
  const m = img.heartMask;
  if (!m) return;
  const mk = (col) => {
    const c = document.createElement("canvas");
    c.width = m.width;
    c.height = m.height;
    const x = c.getContext("2d");
    x.drawImage(m.canvas, 0, 0);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = col;
    x.fillRect(0, 0, c.width, c.height);
    return c;
  };
  tinted.pink = mk(C.pink);
  tinted.white = mk(C.white);
}

/* =========================================================
   떠다니는 작은 하트 (모든 화면)
   ========================================================= */
function makeFloaters() {
  floaters = [];
  for (let i = 0; i < FLOATERS; i++) floaters.push(newFloater(random(height)));
}

function newFloater(y) {
  return {
    x: random(width),
    y,
    size: random(0.75, 1.15),
    speed: random(0.35, 0.9),
    phase: random(TWO_PI),
    sway: random(10, 30),
    spin: random(-0.15, 0.15),
  };
}

function drawFloaters() {
  const im = img.heartSmall;
  if (!im) return;
  const t = millis() / 1000;
  for (const f of floaters) {
    const w = im.width * s * f.size,
      h = im.height * s * f.size;
    f.y -= f.speed * (deltaTime / 16.7) * (height / 800);
    if (f.y < -h * 2) Object.assign(f, newFloater(height + h * 2));
    push();
    translate(f.x + Math.sin(t * 1.3 + f.phase) * f.sway, f.y);
    rotate(Math.sin(t + f.phase) * f.spin);
    image(im, -w / 2, -h / 2, w, h);
    pop();
  }
}

/* =========================================================
   이름 입력
   ========================================================= */
function askName(done) {
  const wrap = document.createElement("div");
  Object.assign(wrap.style, {
    position: "fixed",
    inset: "0",
    zIndex: "10",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "16px",
    background: "rgba(253,212,242,0.94)",
  });
  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = 12;
  input.placeholder = "nickname";
  input.value = ME.name || "";
  Object.assign(input.style, {
    font: "bold 20px sans-serif",
    textAlign: "center",
    width: "64vw",
    padding: "14px 20px",
    border: "2px solid #FF0090",
    borderRadius: "999px",
    outline: "none",
    color: "#2B1A22",
    background: "#fff",
  });
  const ok = document.createElement("button");
  ok.textContent = "OK ♡";
  Object.assign(ok.style, {
    font: "bold 18px Oswald, sans-serif",
    padding: "12px 36px",
    border: "none",
    borderRadius: "999px",
    background: "#FF0090",
    color: "#fff",
  });
  const cancel = document.createElement("button");
  cancel.textContent = "✕";
  Object.assign(cancel.style, {
    position: "absolute",
    top: "20px",
    right: "20px",
    width: "44px",
    height: "44px",
    border: "none",
    borderRadius: "50%",
    background: "#fff",
    color: "#FF0090",
    font: "bold 18px sans-serif",
  });
  const submit = () => {
    const v = input.value.trim();
    if (!v) {
      input.focus();
      return;
    }
    ME.name = v;
    try {
      localStorage.setItem("cc.name", v);
    } catch (e) {}
    wrap.remove();
    done && done();
  };
  ok.onclick = submit;
  cancel.onclick = () => wrap.remove();
  input.onkeydown = (e) => {
    if (e.key === "Enter") submit();
  };
  wrap.append(input, ok, cancel);
  document.body.appendChild(wrap);
  setTimeout(() => input.focus(), 50);
}

/* =========================================================
   데이터 (Firebase Firestore / 설정 전에는 이 폰에만 저장)
   ========================================================= */
const DB = {
  fs: null,

  init() {
    const cfg = window.FIREBASE_CONFIG;
    const ok =
      cfg &&
      cfg.apiKey &&
      !/여기/.test(cfg.apiKey) &&
      typeof firebase !== "undefined";
    if (ok) {
      try {
        firebase.initializeApp(cfg);
        this.fs = firebase.firestore();
      } catch (e) {
        console.warn("Firebase 설정 오류:", e);
      }
    }
    if (!this.fs) console.warn("Firebase 설정 전 — 이 폰에만 저장돼요");
  },

  get online() {
    return !!this.fs;
  },

  addPhoto(doc) {
    if (this.fs)
      return this.fs
        .collection("photos")
        .add(doc)
        .then((ref) => ref.id);
    const arr = this._local("photos");
    const id = "p" + Date.now();
    arr.push({ id, ...doc });
    return this._save("photos", arr).then(() => id);
  },

  photosByUser(uid) {
    if (this.fs) {
      return this.fs
        .collection("photos")
        .where("uid", "==", uid)
        .get()
        .then((snap) =>
          snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => b.t - a.t),
        );
    }
    return Promise.resolve(
      this._local("photos")
        .filter((p) => p.uid === uid)
        .sort((a, b) => b.t - a.t),
    );
  },

  // 모두의 최근 사진 (friends 화면용)
  recentPhotos(n) {
    if (this.fs) {
      return this.fs
        .collection("photos")
        .orderBy("t", "desc")
        .limit(n)
        .get()
        .then((snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }
    return Promise.resolve(
      this._local("photos")
        .sort((a, b) => b.t - a.t)
        .slice(0, n),
    );
  },

  bestPhotos(n) {
    if (this.fs) {
      return this.fs
        .collection("photos")
        .orderBy("score", "desc")
        .limit(n)
        .get()
        .then((snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }
    return Promise.resolve(
      this._local("photos")
        .sort((a, b) => b.score - a.score || b.t - a.t)
        .slice(0, n),
    );
  },

  deletePhoto(id) {
    if (this.fs) return this.fs.collection("photos").doc(id).delete();
    return this._save(
      "photos",
      this._local("photos").filter((p) => p.id !== id),
    );
  },

  _local(key) {
    try {
      return JSON.parse(localStorage.getItem("cc." + key)) || [];
    } catch (e) {
      return [];
    }
  },
  _save(key, arr) {
    try {
      localStorage.setItem("cc." + key, JSON.stringify(arr));
      return Promise.resolve();
    } catch (e) {
      return Promise.reject(e);
    }
  },
};

/* =========================================================
   터치 입력
   ========================================================= */
function toDesign(e) {
  const r = e.target.getBoundingClientRect();
  return { x: (e.clientX - r.left - ox) / s, y: (e.clientY - r.top - oy) / s };
}

function currentButtons() {
  if (scene === "main") return mainButtons();
  if (scene === "camera") return cameraButtons();
  if (scene === "review") return reviewButtons();
  if (scene === "my") return myButtons();
  if (scene === "friends") return friendsButtons();
  if (scene === "detail") return detailButtons();
  return [];
}

// 버튼 모양: c = 동그라미, r = 네모, heart = 하트
function hitButton(p, b) {
  if (b.c) return dist(p.x, p.y, b.c.x, b.c.y) <= b.c.r;
  if (b.heart) return inHeart(p, b.heart);
  return inRect(p, b.r);
}

function onDown(e) {
  e.preventDefault();
  if (uploading) return;
  try {
    e.target.setPointerCapture(e.pointerId);
  } catch (err) {}
  const p = toDesign(e);
  Object.assign(pointer, {
    down: true,
    x: p.x,
    y: p.y,
    sx: p.x,
    sy: p.y,
    moved: false,
    lastY: p.y,
    lastT: performance.now(),
  });
  scrollVel = 0;

  const onBtn = currentButtons().some((b) => hitButton(p, b));

  // 카메라 화면에 하트 그리기 시작
  if (scene === "camera" && camReady && !onBtn && inRect(p, L.camera.view)) {
    curStroke = [p];
  }
  // 점수 바 드래그
  if (scene === "review" && inRect(p, L.slider)) {
    sliding = true;
    rating = sliderValue(L.slider, p.x);
  }
}

function onMove(e) {
  if (!pointer.down) return;
  e.preventDefault();
  const p = toDesign(e);
  pointer.x = p.x;
  pointer.y = p.y;
  if (dist(p.x, p.y, pointer.sx, pointer.sy) > 24) pointer.moved = true;

  if (sliding) {
    rating = sliderValue(L.slider, p.x);
    return;
  }
  if (curStroke) {
    const last = curStroke[curStroke.length - 1];
    if (dist(p.x, p.y, last.x, last.y) > 5) curStroke.push(p);
  }
  if ((scene === "my" || scene === "friends") && pointer.moved) {
    const dy = p.y - pointer.lastY;
    const now = performance.now();
    scrollBy_(-dy);
    scrollVel = (-dy / Math.max(1, now - pointer.lastT)) * 16;
    pointer.lastT = now;
  }
  pointer.lastY = p.y;
}

function onUp(e) {
  if (!pointer.down) return;
  pointer.down = false;
  const p = toDesign(e);

  if (sliding) {
    sliding = false;
    return;
  }
  if (curStroke) {
    const st = curStroke;
    curStroke = null;
    if (isHeartDrawing(st)) {
      takePhoto(st);
      return;
    }
    if (st.length > 2) fading.push({ pts: st, a: 255 });
    if (pointer.moved) return;
  }
  if (pointer.moved) return;

  // how to use 가 열려 있으면 아무 데나 눌러서 닫기
  if (scene === "main" && howto.state !== "closed") {
    closeHowto();
    return;
  }

  for (const b of currentButtons()) {
    if (hitButton(p, b) && hitButton({ x: pointer.sx, y: pointer.sy }, b)) {
      b.fn();
      return;
    }
  }
  if (scene === "my") tapMy(p);
  if (scene === "friends") tapFriends(p);
  if (
    scene === "camera" &&
    camError &&
    !["inapp", "http", "unsupported"].includes(camError)
  )
    startCamera();
}

/* ---------- 스크롤 (손을 떼도 살짝 미끄러짐) ---------- */
function scrollBy_(d) {
  if (scene === "my") scrollY = constrain(scrollY + d, 0, myMaxScroll());
  if (scene === "friends")
    scrollY = constrain(scrollY + d, 0, friendsMaxScroll());
}

function updateScroll() {
  if (pointer.down || Math.abs(scrollVel) < 0.3) return;
  scrollBy_(scrollVel);
  scrollVel *= 0.93;
}

/* =========================================================
   그리기 도우미
   ========================================================= */
function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

// 하트 모양 안을 눌렀는지 (heart_mask 이미지로 판정)
function inHeart(p, r) {
  if (!inRect(p, r)) return false;
  const m = img.heartMask;
  if (!m) return true;
  if (!heartMaskData)
    heartMaskData = m.canvas
      .getContext("2d")
      .getImageData(0, 0, m.width, m.height).data;
  const u = Math.floor(((p.x - r.x) / r.w) * (m.width - 1));
  const v = Math.floor(((p.y - r.y) / r.h) * (m.height - 1));
  return heartMaskData[(v * m.width + u) * 4 + 3] > 60;
}

// 그래픽이 있으면 이미지, 없으면 임시 도형
function drawAsset(key, r, fallback) {
  if (img[key]) image(img[key], r.x, r.y, r.w, r.h);
  else fallback(r);
}

// 누르는 동안 동그라미·버튼이 살짝 밝아짐
function isPressing(hit) {
  return (
    pointer.down && !pointer.moved && !curStroke && !sliding && hit(pointer)
  );
}

function pressCircle(c) {
  if (!isPressing((p) => dist(p.sx, p.sy, c.x, c.y) <= c.r)) return;
  noStroke();
  fill(255, 110);
  circle(c.x, c.y, c.r * 1.7);
}

function pressRect(r) {
  if (!isPressing((p) => inRect({ x: p.sx, y: p.sy }, r))) return;
  noStroke();
  fill(255, 90);
  rect(r.x + 30, r.y + 60, r.w - 60, r.h - 120, 60);
}

function clipRect(r, fn) {
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(r.x, r.y, r.w, r.h);
  drawingContext.clip();
  fn();
  drawingContext.restore();
}

function clipRound(r, fn) {
  drawingContext.save();
  drawingContext.beginPath();
  if (drawingContext.roundRect)
    drawingContext.roundRect(r.x, r.y, r.w, r.h, r.r);
  else drawingContext.rect(r.x, r.y, r.w, r.h);
  drawingContext.clip();
  fn();
  drawingContext.restore();
}

function heartShape(cx, top, w, h) {
  const x = cx,
    y = top;
  beginShape();
  vertex(x, y + h * 0.28);
  bezierVertex(
    x + w * 0.08,
    y,
    x + w * 0.5,
    y - h * 0.02,
    x + w * 0.5,
    y + h * 0.32,
  );
  bezierVertex(x + w * 0.5, y + h * 0.6, x + w * 0.12, y + h * 0.75, x, y + h);
  bezierVertex(
    x - w * 0.12,
    y + h * 0.75,
    x - w * 0.5,
    y + h * 0.6,
    x - w * 0.5,
    y + h * 0.32,
  );
  bezierVertex(x - w * 0.5, y - h * 0.02, x - w * 0.08, y, x, y + h * 0.28);
  endShape(CLOSE);
}

function heartR(r) {
  heartShape(r.x + r.w / 2, r.y, r.w, r.h);
}

// 점수 바: 왼쪽 1점 ~ 오른쪽 100점
function scoreSlider(r, score) {
  const pad = r.h * 0.45;
  const x0 = r.x + pad,
    x1 = r.x + r.w - pad,
    cy = r.y + r.h / 2;
  const kx = map(score, 1, 100, x0, x1);
  noStroke();
  fill(255, 230);
  rect(r.x, r.y + r.h * 0.2, r.w, r.h * 0.6, r.h * 0.3);
  strokeCap(ROUND);
  stroke(C.bg);
  strokeWeight(18);
  line(x0, cy, x1, cy);
  stroke(C.pink);
  line(x0, cy, kx, cy);
  const ks = r.h * 0.75;
  noStroke();
  fill(C.white);
  heartShape(kx, cy - ks * 0.5, ks * 1.15, ks * 1.05);
  fill(C.pink);
  heartShape(kx, cy - ks * 0.42, ks, ks * 0.9);
}

function sliderValue(r, x) {
  const pad = r.h * 0.45;
  return Math.round(
    constrain(map(x, r.x + pad, r.x + r.w - pad, 1, 100), 1, 100),
  );
}

// 흰 글씨 + 분홍 테두리 숫자
function scoreOutline(score, x, y, size) {
  push();
  textFont("Oswald");
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  textSize(size);
  stroke(C.pink);
  strokeWeight(size * 0.14);
  strokeJoin(ROUND);
  fill(C.white);
  text(score, x, y);
  pop();
}

function scoreNumber(r, score) {
  scoreOutline(score, r.x + r.w / 2, r.y + r.h / 2, 300);
}

function imageCover(im, x, y, w, h, radius) {
  const ir = im.width / im.height,
    r = w / h;
  let sw, sh, sx, sy;
  if (ir > r) {
    sh = im.height;
    sw = sh * r;
    sx = (im.width - sw) / 2;
    sy = 0;
  } else {
    sw = im.width;
    sh = sw / r;
    sx = 0;
    sy = (im.height - sh) / 2;
  }
  drawingContext.save();
  drawingContext.beginPath();
  if (drawingContext.roundRect) drawingContext.roundRect(x, y, w, h, radius);
  else drawingContext.rect(x, y, w, h);
  drawingContext.clip();
  image(im, x, y, w, h, sx, sy, sw, sh);
  drawingContext.restore();
}

/* ---------- 동그라미 버튼 위 아이콘 (흰 선) ---------- */
// 뒤로가기: ←
function iconBack(c) {
  const u = c.r * 0.82;
  push();
  noFill();
  stroke(C.white);
  strokeWeight(u * 0.17);
  strokeCap(ROUND);
  strokeJoin(ROUND);
  line(c.x + u * 0.42, c.y, c.x - u * 0.42, c.y);
  line(c.x - u * 0.42, c.y, c.x - u * 0.06, c.y - u * 0.36);
  line(c.x - u * 0.42, c.y, c.x - u * 0.06, c.y + u * 0.36);
  pop();
}

// 카메라 전환: 서로 도는 화살표 두 개
function iconFlip(c) {
  const u = c.r * 0.82;
  const rr = u * 0.46;
  const w = u * 0.16;
  push();
  noFill();
  stroke(C.white);
  strokeWeight(w);
  strokeCap(ROUND);
  strokeJoin(ROUND);
  arc(c.x, c.y, rr * 2, rr * 2, PI * 1.08, PI * 1.85);
  arc(c.x, c.y, rr * 2, rr * 2, PI * 0.08, PI * 0.85);
  // 화살촉 (오른쪽 위, 왼쪽 아래)
  const ax = c.x + rr * cos(PI * 1.85),
    ay = c.y + rr * sin(PI * 1.85);
  line(ax, ay, ax - u * 0.3, ay - u * 0.02);
  line(ax, ay, ax + u * 0.02, ay - u * 0.3);
  const bx = c.x + rr * cos(PI * 0.85),
    by = c.y + rr * sin(PI * 0.85);
  line(bx, by, bx + u * 0.3, by + u * 0.02);
  line(bx, by, bx - u * 0.02, by + u * 0.3);
  pop();
}

// 가운데 + (흰 선에 분홍 테두리)
function drawCross(c) {
  strokeCap(SQUARE);
  for (const [col, w] of [
    [C.pink, 10],
    [C.white, 5],
  ]) {
    stroke(col);
    strokeWeight(w);
    line(c.x - c.r, c.y, c.x + c.r, c.y);
    line(c.x, c.y - c.r, c.x, c.y + c.r);
  }
}

function drawIndicator(r, t) {
  // 손하트를 유지하는 만큼 아래부터 차오름
  push();
  const pop_ = 1 + 0.12 * t;
  translate(r.x + r.w / 2, r.y + r.h / 2);
  scale(pop_);
  translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
  noStroke();
  fill(255, 90);
  heartR(r);
  if (t > 0) {
    drawingContext.save();
    drawingContext.beginPath();
    drawingContext.rect(r.x - 10, r.y + r.h * (1 - t), r.w + 20, r.h * t + 10);
    drawingContext.clip();
    fill(C.pink);
    heartR(r);
    drawingContext.restore();
  }
  noFill();
  stroke(255, 230);
  strokeWeight(LINE.ui);
  heartR(r);
  pop();
}

// 누가 찍었는지 이름표
function namePill(name, x, y, h, centered) {
  push();
  textFont("sans-serif");
  textStyle(BOLD);
  textSize(h * 0.48);
  const tw = textWidth(name || "?") + h * 0.8;
  if (centered) x = x + 90 - tw / 2;
  noStroke();
  fill(255, 235);
  rect(x, y, tw, h, h / 2);
  fill(C.pink);
  textAlign(CENTER, CENTER);
  text(name || "?", x + tw / 2, y + h * 0.5);
  pop();
}

function loadingDots(cx, cy) {
  noStroke();
  for (let i = 0; i < 3; i++) {
    const a = 0.5 + 0.5 * sin(millis() / 180 - i * 0.9);
    fill(255, 0, 144, 90 + 165 * a);
    heartShape(cx + (i - 1) * 110, cy - 30 - a * 16, 80, 72);
  }
}

function easeOutBack(t) {
  const c1 = 1.2,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/* ---------- 짧은 알림 ---------- */
function toast(msg) {
  toastMsg = msg;
  toastT = 90;
}

function drawToast() {
  if (toastT <= 0) return;
  toastT--;
  const a = Math.min(1, toastT / 20) * 255;
  const y =
    scene === "camera" || scene === "review" || scene === "detail" ? 1830 : 330;
  textFont("Oswald");
  textSize(64);
  const tw = textWidth(toastMsg) + 120;
  noStroke();
  fill(255, 0, 144, a);
  rect(W / 2 - tw / 2, y, tw, 120, 60);
  fill(255, a);
  textAlign(CENTER, CENTER);
  text(toastMsg, W / 2, y + 56);
}
