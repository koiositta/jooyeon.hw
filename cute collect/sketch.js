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
  friendsBg: "assets/friends_bg.jpg", // friends 배경 (무늬 + 제목)
  rankLayer: "assets/rank_layer.png", // 랭킹 판 + 하트 + 1st·2nd·3rd (살짝 스크롤됨)
  howtoCard: "assets/howto_card.png", // how to use 안내문
  heartSmall: "assets/heart_small.png", // 떠다니는 작은 하트
  heartMask: "assets/heart_mask.png", // 랭킹 하트 모양 (사진 자르는 틀)
  label1: "assets/label_1st.png", // 1st 글자 (사진 위에 올라감)
  label2: "assets/label_2nd.png", // 2nd
  label3: "assets/label_3rd.png", // 3rd
  photoFrame: "assets/photo_frame.png", // 민트 사진 칸 테두리
  heartBadge: "assets/heart_badge.png", // friends 카드의 작은 점수 하트
  sticker1: "assets/sticker_1.png", // 스티커들 (파일만 바꾸면 스티커도 바뀌어요)
  sticker2: "assets/sticker_2.png",
  sticker3: "assets/sticker_3.png",
  sticker4: "assets/sticker_4.png",
  sticker5: "assets/sticker_5.png",
  sticker6: "assets/sticker_6.png",
};
const STICKER_COUNT = 6;
// 스티커별 크기 배율 (1 = 기본, 작을수록 작아져요)
const STICKER_SCALE = { 1: 0.65, 5: 0.65 };

/* ---------- 2. 레이아웃 (1449x2576 기준) ---------- */
const L = {
  main: {
    collect: { x: 99, y: 605, w: 1254, h: 1268 },
    my: { x: 53, y: 1681, w: 429, h: 435 },
    howto: { x: 956, y: 1681, w: 430, h: 435 },
    friends: { x: 504, y: 2016, w: 430, h: 435 },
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
      { x: 42, y: 812 },
      { x: 43, y: 1479 },
      { x: 43, y: 2145 },
    ], // 랭킹 하트 (흰 테두리 포함) 위치
    labels: [
      { x: 39, y: 723 },
      { x: 398, y: 1440 },
      { x: 79, y: 2108 },
    ], // 1st, 2nd, 3rd 글자 위치
    badge: { dx: 279, dy: 464 }, // 카드 왼쪽 위에서 점수 하트까지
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

/* ---------- 그래픽 크기 (대지 좌표) ----------
   파일 해상도와 상관없이 이 크기로 그려요.
   (원본 300ppi 파일을 넣어도, 줄인 파일을 넣어도 똑같이 나옴) */
const SIZE = {
  photoFrame: { w: 513, h: 746 }, // my 사진 칸 테두리
  heartBadge: { w: 137, h: 139 }, // friends 카드 점수 하트
  rankHeart: { w: 656, h: 664 }, // 랭킹 하트 (사진이 들어가는 틀)
  heartSmall: { w: 79, h: 53 }, // 떠다니는 하트
  labels: [
    { w: 348, h: 210 }, // 1st
    { w: 282, h: 131 }, // 2nd
    { w: 207, h: 103 }, // 3rd
  ],
};

/* ---------- 3. 설정 ---------- */
const LINE = {
  draw: 12, // 화면에 그리는 하트 선 (분홍)
  glow: 6, // 그 선의 흰 테두리
  ui: 4,
};
const HOLD_MS = 900; // 손하트를 이만큼 유지하면 촬영
const PHOTO_W = 600; // 저장 사진 너비 (높이는 폰 화면 비율대로, Firestore 1MB 제한 안으로)
let PHOTO_H = 1067;
const DEFAULT_SCORE = 50;
const FLOATERS = 9; // 떠다니는 하트 개수

// 카메라가 안 켜질 때 보여줄 짧은 안내 [큰 글씨, 작은 글씨]
const CAM_MSG = {
  NotAllowedError: ["camera is off", "allow camera in settings, then tap ♡"],
  NotFoundError: ["no camera found", "tap to try again ♡"],
  NotReadableError: ["camera is busy", "close the other app, then tap ♡"],
  inapp: ["open in Safari or Chrome", "in-app browsers block the camera"],
  http: ["open with https://", "camera only works on https"],
  unsupported: ["camera not supported", "open in Safari or Chrome"],
  error: ["camera error", "tap to try again ♡"],
};

// 안내 글씨 서체 (그래픽처럼 좁은 헬베티카 볼드)
const FONT =
  '"HelveticaNeue-CondensedBold", "Helvetica Neue Condensed Bold", "Helvetica Neue", Helvetica, "Arial Narrow", Arial, sans-serif';
const FONT_TEXT = '"Helvetica Neue", Helvetica, Arial, sans-serif'; // 코멘트 내용 (한글 포함)

/* ---------- 상태 ---------- */
let img = {}; // 불러온 그래픽
// 베타(아카이브용): index.html에서 window.CC_BETA = true 로 켜요
// · Firebase를 안 쓰고 이 폰에만 저장 (친구들 진짜 사진은 안 보여요)
const BETA = window.CC_BETA === true;
const KEY = BETA ? "ccbeta." : "cc.";

let s = 1,
  ox = 0,
  oy = 0; // 화면 배율 / 여백
let scene = "main";

// 나 (이 폰) — 처음 들어올 때 자동으로 아이디가 생겨요
const ME = {
  uid:
    localStorage.getItem(KEY + "uid") ||
    "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
  name: localStorage.getItem(KEY + "name") || "",
};
localStorage.setItem(KEY + "uid", ME.uid);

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
let userNames = {}; // 사람 id → 지금 닉네임 (닉네임을 바꾸면 예전 사진·코멘트에도 새 이름이 보여요)
let ratings = {}; // 사진 id → 친구들이 매긴 점수 목록
let rateOpen = false; // 친구 사진에 점수 매기는 창이 열려 있는지
let comments = null; // 지금 보고 있는 사진의 코멘트 (null이면 불러오는 중)
let commentToken = 0;
let stickers = {}; // 사진 id → 붙은 스티커 목록
let stickerMode = false; // 스티커 고르는 중
let stickerPick = 0; // 고른 스티커 번호 (1~6, 0이면 아직 안 고름)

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
  // 친구 코드를 맞힌 사람만 들어올 수 있어요 → 그다음 닉네임
  friendGate(syncMyName);
  if (BETA) setTimeout(() => toast("beta♡ photos stay on this phone"), 1200);
  makeTintedHearts();
  makeFloaters();
  // 점수 서체 미리 불러오기
  if (document.fonts) document.fonts.load('100px "Pinyon Script"');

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
  rateOpen = false;
  stickerMode = false;
  stickerPick = 0;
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
// 카메라는 화면 전체에 꽉 차게 (디자인 좌표로 본 화면 전체 영역)
function camView() {
  return { x: -ox / s, y: -oy / s, w: width / s, h: height / s, r: 0 };
}
function drawCamera() {
  const v = camView();

  clipRound(v, () => {
    if (camReady) {
      drawVideo(v);
    } else {
      noStroke();
      fill(255, 236, 248);
      rect(v.x, v.y, v.w, v.h);
      const cx = v.x + v.w / 2,
        cy = v.y + v.h / 2;
      if (camError) {
        const msg = CAM_MSG[camError] || CAM_MSG.error;
        cuteText(msg[0], cx, cy + 150, 96);
        cuteText(msg[1], cx, cy + 260, 50, { fill: C.pink, stroke: null });
      } else {
        cuteText("loading camera ♡", cx, cy + 170, 80);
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
  const v = camView();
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
    toast("camera loading ♡");
    return;
  }
  const v = camView();
  if (!updateCrop(v)) return;

  PHOTO_H = Math.min(1400, Math.round((PHOTO_W * v.h) / v.w));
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
  const v = camView();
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
      toast("upload failed ✕");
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
  Promise.all([loadRatings(), loadUsers(), loadStickers()])
    .then(() => DB.photosByMe(myUids(), ME.name))
    .then((arr) => {
      if (token !== loadToken) return;
      myItems = arr;
      arr.forEach(loadThumb);
    })
    .catch((err) => {
      console.warn(err);
      if (token === loadToken) {
        myItems = [];
        toast("load failed ✕");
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
  Promise.all([
    DB.recentPhotos(200),
    loadRatings(),
    loadUsers(),
    loadStickers(),
  ])
    .then(([recent]) => {
      if (token !== loadToken) return;
      friendItems = recent; // 내 사진도 같이 보여요
      // 랭킹: 모두의 사진을 평균 점수 순으로
      rankItems = recent
        .slice()
        .sort((a, b) => avgScore(b) - avgScore(a) || b.t - a.t)
        .slice(0, 3);
      friendItems.forEach(loadThumb);
      rankItems.forEach(loadThumb);
    })
    .catch((err) => {
      console.warn(err);
      if (token === loadToken) {
        friendItems = [];
        toast("load failed ✕");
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

// 랭킹 판 이미지 위치 (대지 좌표)
const RANK_LAYER = { x: 0, y: 380, w: 740, h: 2680, clipTop: 330 };

function friendsMaxScroll() {
  const f = L.friends;
  const bottom = f.top + (friendCount() - 1) * f.gap + f.card.h + 160;
  return Math.max(0, bottom - height / s, rankMaxScroll());
}

// 랭킹은 판 끝(3rd 하트까지)이 화면에 다 보일 만큼만 살짝 스크롤
function rankMaxScroll() {
  return Math.max(0, RANK_LAYER.y + RANK_LAYER.h + 40 - height / s);
}
function rankOffset() {
  return Math.min(scrollY, rankMaxScroll());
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
        scoreHeart(r.x + f.badge.dx, r.y + f.badge.dy, avgScore(it));
        namePill(nameOf(it), r.x + 18, r.y + 18, 78);
      }
    }
  });

  // 랭킹 (살짝 스크롤)
  const ctx = drawingContext;
  const ry = rankOffset();
  clipRect({ x: 0, y: RANK_LAYER.clipTop, w: W, h: PAGE_H }, () => {
    const rl = img.rankLayer;
    if (rl)
      image(rl, RANK_LAYER.x, RANK_LAYER.y - ry, RANK_LAYER.w, RANK_LAYER.h);
    rankItems.forEach((it, i) => {
      const pos = f.rank[i];
      const hp = heartPhoto(it);
      const mw = SIZE.rankHeart.w,
        mh = SIZE.rankHeart.h;
      if (hp) ctx.drawImage(hp, pos.x, pos.y - ry, mw, mh);
      const lab = img["label" + (i + 1)];
      if (lab)
        image(
          lab,
          f.labels[i].x,
          f.labels[i].y - ry,
          SIZE.labels[i].w,
          SIZE.labels[i].h,
        );
      scoreOutline(avgScore(it), pos.x + mw / 2, pos.y - ry + mh * 0.58, 96);
      namePill(
        nameOf(it),
        pos.x + mw / 2 - 90,
        pos.y - ry + mh * 0.68,
        76,
        true,
      );
    });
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
      y: pos.y - rankOffset(),
      w: SIZE.rankHeart.w,
      h: SIZE.rankHeart.h,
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
  loadComments(it);
}

/* =========================================================
   친구 사진에 점수 매기기 → 평균 점수로 랭킹
   평균 = (찍은 사람이 매긴 점수 + 친구들이 매긴 점수) ÷ 사람 수
   한 사람은 사진 하나에 한 번만 매길 수 있고, 다시 매기면 바뀌어요
   ========================================================= */
const RATE = {
  btn: { x: 545, y: 2075, w: 360, h: 92 }, // "rate ♡" 버튼
  send: { x: 474, y: 2240, w: 500, h: 130 }, // 점수 창의 send 버튼
  close: { x: 1300, y: 600, r: 70 }, // 점수 창 닫기 ✕
};

function loadRatings() {
  return DB.allRatings()
    .then((arr) => {
      ratings = {};
      for (const r of arr)
        (ratings[r.photoId] = ratings[r.photoId] || []).push(r);
    })
    .catch((err) => console.warn(err));
}

// 찍은 사람의 점수는 처음 매긴 점수 하나만 (자기 사진에 또 매긴 건 빼요)
function othersRatings(it) {
  const seen = new Set();
  return (ratings[it.id] || []).filter((r) => {
    if (r.uid === it.uid || r.name === it.name) return false;
    const key = r.name || r.uid; // 한 사람(닉네임)당 하나만
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function ratingCount(it) {
  return 1 + othersRatings(it).length;
}

function avgScore(it) {
  const list = othersRatings(it);
  const sum = list.reduce((a, r) => a + r.score, it.score);
  return Math.round(sum / (list.length + 1));
}

// 내 사진인지 (다른 폰·홈 화면 앱에서 같은 닉네임으로 들어와도 내 사진으로 봄)
function isMine(it) {
  if (it.uid === ME.uid) return true;
  if (!ME.name) return false;
  return it.name === ME.name || userNames[it.uid] === ME.name;
}

// 같은 닉네임을 쓰는 내 아이디들 (Safari·홈 화면 앱·다른 폰)
function myUids() {
  const ids = new Set([ME.uid]);
  if (ME.name)
    for (const uid in userNames) if (userNames[uid] === ME.name) ids.add(uid);
  return [...ids];
}

function myRatingOf(it) {
  const r = (ratings[it.id] || []).find(
    (r) => r.uid === ME.uid || (!!ME.name && r.name === ME.name),
  );
  return r ? r.score : null;
}

function rateButton(it) {
  const b = RATE.btn;
  const done = myRatingOf(it);
  stripePill(drawingContext, b.x, b.y, b.w, b.h);
  cuteText(
    done ? `rated ${done} ♡` : "rate ♡",
    b.x + b.w / 2,
    b.y + b.h / 2 + 3,
    52,
    {
      fill: C.pink,
      stroke: null,
    },
  );
  if (!done) pressRect(b);
}

function openRate() {
  if (!ME.name) {
    askName(() => openRate());
    return;
  }
  if (isMine(detailItem)) return; // 내 사진에는 못 매겨요
  if (myRatingOf(detailItem) !== null) {
    toast("you already rated this ♡"); // 한 사람당 한 번만
    return;
  }
  rating = myRatingOf(detailItem) || DEFAULT_SCORE;
  rateOpen = true;
}

function drawRateBox(it) {
  // 화면을 분홍으로 살짝 덮고 큰 숫자 + 점수 바 + send
  noStroke();
  fill(253, 212, 242, 215);
  rect(-ox / s, -oy / s, width / s, height / s);
  cuteText(`how cute is ${nameOf(it) || "this"}'s?`, W / 2, 1180, 84);
  scoreOutline(rating, W / 2, 1560, 300);
  scoreSlider(L.slider, rating);
  const b = RATE.send;
  stripePill(drawingContext, b.x, b.y, b.w, b.h);
  cuteText("send ♡", b.x + b.w / 2, b.y + b.h / 2 + 4, 76, {
    fill: C.pink,
    stroke: null,
  });
  pressRect(b);
  // 닫기 ✕
  const c = RATE.close;
  noStroke();
  fill(C.pink);
  circle(c.x, c.y, c.r * 1.6);
  stroke(C.white);
  strokeWeight(12);
  strokeCap(ROUND);
  line(c.x - 26, c.y - 26, c.x + 26, c.y + 26);
  line(c.x + 26, c.y - 26, c.x - 26, c.y + 26);
}

function sendRating() {
  const it = detailItem;
  if (!it || isMine(it) || myRatingOf(it) !== null) {
    rateOpen = false;
    return;
  }
  const doc = {
    photoId: it.id,
    uid: ME.uid,
    name: ME.name,
    score: rating,
    t: Date.now(),
  };
  // 화면에 바로 반영
  const list = (ratings[it.id] || []).filter((r) => r.uid !== ME.uid);
  list.push(doc);
  ratings[it.id] = list;
  rateOpen = false;
  toast(`rated ${rating} ♡`);
  DB.setRating(doc).catch((err) => {
    console.warn(err);
    toast("rating failed ✕");
  });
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
  const v = camView();
  const th = thumbs[it.id];
  clipRound(v, () => {
    noStroke();
    fill(C.mint);
    rect(v.x, v.y, v.w, v.h);
    if (th) {
      imageCover(th, v.x, v.y, v.w, v.h, 0);
      drawStickers(it, th, v);
    }
  });
  drawAsset("collectFrame", { x: 0, y: 0, w: W, h: H }, () => {});

  // collect! 글자 위에 점수와 이름
  const c = L.bar.center;
  noStroke();
  fill(C.white);
  rect(c.x + 20, c.y + 45, c.w - 40, c.h - 90, 40);
  scoreOutline(avgScore(it), c.x + c.w / 2, c.y + c.h / 2, 150);
  const n = ratingCount(it);
  if (n > 1)
    cuteText(`avg of ${n} ♡`, c.x + c.w - 40, c.y + c.h / 2 + 4, 40, {
      fill: C.pink,
      stroke: null,
      align: "right",
    });
  drawComments();
  namePill(nameOf(it), W / 2 - 90, 440, 84, true);
  stickerButton();
  commentButton();

  const mine = isMine(it);
  if (!mine) rateButton(it);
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
  if (rateOpen) drawRateBox(it);
  if (stickerMode) drawStickerTray();
}

function detailButtons() {
  if (stickerMode) return stickerTrayButtons();
  if (rateOpen)
    return [
      { r: RATE.send, fn: () => sendRating() },
      { c: RATE.close, fn: () => (rateOpen = false) },
    ];
  const list = [
    { c: L.bar.left, fn: () => backFromDetail() },
    { r: COMMENT.btn, fn: () => writeComment() },
    { r: STICKER.btn, fn: () => openStickers() },
  ];
  if (detailItem && !isMine(detailItem))
    list.push({ r: RATE.btn, fn: () => openRate() });
  if (detailItem && isMine(detailItem)) {
    list.push({
      c: L.bar.right,
      fn: () => {
        if (!delArmed) {
          delArmed = true;
          toast("tap again to delete");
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
            toast("delete failed ✕");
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

// 민트 사진 칸 (일러스트 테두리 이미지) + 사진
// 테두리 이미지는 my 칸(465x698) 기준이라 friends 칸은 비율대로 줄여서 그림
function photoCard(r, radius, widths, it) {
  const k = r.w / L.my.slot.w;
  const fr = img.photoFrame;
  if (fr)
    image(
      fr,
      r.x - 23 * k,
      r.y - 24 * k,
      SIZE.photoFrame.w * k,
      SIZE.photoFrame.h * k,
    );
  else {
    noStroke();
    fill(C.mint);
    rect(r.x, r.y, r.w, r.h, radius);
  }
  const th = it && thumbs[it.id];
  if (th) {
    imageCover(th, r.x, r.y, r.w, r.h, radius);
    clipRound({ x: r.x, y: r.y, w: r.w, h: r.h, r: radius }, () =>
      drawStickers(it, th, r),
    );
  }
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
function scoreHeart(x, y, score) {
  const b = img.heartBadge;
  if (!b) return;
  const bs = SIZE.heartBadge;
  image(b, x, y, bs.w, bs.h);
  scoreOutline(score, x + bs.w / 2, y + bs.h * 0.44, 46);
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
    const w = SIZE.heartSmall.w * s * f.size,
      h = SIZE.heartSmall.h * s * f.size;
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
/* =========================================================
   스티커 : 사진 크게 보기 화면에서 붙이기
   sticker♡ → 아래에서 스티커 고르기 → 사진을 한 번 톡 → 그 자리에 붙어요
   위치·크기는 사진 기준으로 저장해서 friends·my 카드에도 같은 자리에 보여요
   ========================================================= */
const STICKER = {
  btn: { x: 90, y: 2075, w: 360, h: 92 }, // "sticker♡" 버튼
  size: 0.3, // 사진 너비 대비 스티커 너비 (0.3 = 30%)
  tray: { x: 50, y: 2170, w: 1349, h: 330 }, // 아래 스티커 고르는 칸
  close: { x: 1340, y: 2080, r: 62 }, // 닫기 ✕
  placeBottom: 2050, // 이 위쪽 사진을 누르면 붙어요
};

function loadStickers() {
  return DB.allStickers()
    .then((arr) => {
      stickers = {};
      for (const st of arr)
        (stickers[st.photoId] = stickers[st.photoId] || []).push(st);
      for (const id in stickers) stickers[id].sort((a, b) => a.t - b.t);
    })
    .catch((err) => console.warn(err));
}

// 사진(im)이 rect 안에 꽉 차게(잘라서) 그려질 때의 위치 계산
function coverMap(im, r) {
  const k = Math.max(r.w / im.width, r.h / im.height);
  return {
    k,
    sx: (im.width - r.w / k) / 2,
    sy: (im.height - r.h / k) / 2,
  };
}

// 사진 위에 붙은 스티커 그리기 (u, v = 사진 안 위치 0~1, size = 사진 너비 대비)
function drawStickers(it, im, r) {
  const list = stickers[it.id];
  if (!list || !list.length) return;
  const m = coverMap(im, r);
  for (const st of list) {
    const sImg = img["sticker" + st.sticker];
    if (!sImg) continue;
    const x = r.x + (st.u * im.width - m.sx) * m.k;
    const y = r.y + (st.v * im.height - m.sy) * m.k;
    const w = st.size * (STICKER_SCALE[st.sticker] || 1) * im.width * m.k;
    const h = (w * sImg.height) / sImg.width;
    push();
    translate(x, y);
    rotate(st.rot || 0);
    image(sImg, -w / 2, -h / 2, w, h);
    pop();
  }
}

function stickerButton() {
  const b = STICKER.btn;
  stripePill(drawingContext, b.x, b.y, b.w, b.h);
  cuteText("sticker♡", b.x + b.w / 2, b.y + b.h / 2 + 3, 52, {
    fill: C.pink,
    stroke: null,
  });
  pressRect(b);
}

function openStickers() {
  if (!detailItem || !thumbs[detailItem.id]) return;
  stickerMode = true;
  stickerPick = 0;
}

function traySlot(i) {
  const t = STICKER.tray;
  const pad = 30;
  const w = (t.w - pad * 2) / STICKER_COUNT;
  return { x: t.x + pad + i * w, y: t.y + 25, w, h: t.h - 50 };
}

function drawStickerTray() {
  const t = STICKER.tray;
  const ctx = drawingContext;
  // 아래쪽 버튼들을 살짝 가리기
  noStroke();
  fill(253, 212, 242, 225);
  rect(-ox / s, STICKER.placeBottom - 20, width / s, height / s);
  // 안내 글씨
  cuteText(
    stickerPick ? "now tap the photo♡" : "pick a sticker♡",
    W / 2,
    t.y - 90,
    70,
  );
  // 고르는 칸
  stripePill(ctx, t.x, t.y, t.w, t.h, 0.96);
  for (let i = 0; i < STICKER_COUNT; i++) {
    const sImg = img["sticker" + (i + 1)];
    const r = traySlot(i);
    if (stickerPick === i + 1) {
      noStroke();
      fill(255, 0, 144, 45);
      rect(r.x + 6, r.y, r.w - 12, r.h, 40);
    }
    if (!sImg) continue;
    const k = Math.min((r.w - 40) / sImg.width, (r.h - 40) / sImg.height);
    const w = sImg.width * k,
      h = sImg.height * k;
    const bounce =
      stickerPick === i + 1 ? 1.08 + 0.04 * Math.sin(millis() / 150) : 1;
    push();
    translate(r.x + r.w / 2, r.y + r.h / 2);
    scale(bounce);
    image(sImg, -w / 2, -h / 2, w, h);
    pop();
  }
  // 닫기 ✕
  const c = STICKER.close;
  noStroke();
  fill(C.pink);
  circle(c.x, c.y, c.r * 1.6);
  stroke(C.white);
  strokeWeight(11);
  strokeCap(ROUND);
  line(c.x - 22, c.y - 22, c.x + 22, c.y + 22);
  line(c.x + 22, c.y - 22, c.x - 22, c.y + 22);
}

function stickerTrayButtons() {
  const list = [{ c: STICKER.close, fn: () => (stickerMode = false) }];
  for (let i = 0; i < STICKER_COUNT; i++)
    list.push({ r: traySlot(i), fn: () => (stickerPick = i + 1) });
  return list;
}

function placeSticker(p) {
  const it = detailItem;
  const th = it && thumbs[it.id];
  if (!th) return;
  if (!stickerPick) {
    toast("pick a sticker first♡");
    return;
  }
  if (p.y > STICKER.placeBottom) return;
  const v = camView();
  const m = coverMap(th, v);
  const u = (m.sx + (p.x - v.x) / m.k) / th.width;
  const vv = (m.sy + (p.y - v.y) / m.k) / th.height;
  const doc = {
    photoId: it.id,
    uid: ME.uid,
    name: ME.name,
    sticker: stickerPick,
    u: constrain(u, 0, 1),
    v: constrain(vv, 0, 1),
    size: STICKER.size * random(0.9, 1.1),
    rot: random(-0.25, 0.25),
    t: Date.now(),
  };
  // 화면에 바로 붙이고 저장
  (stickers[it.id] = stickers[it.id] || []).push(doc);
  stickerMode = false;
  stickerPick = 0;
  toast("stuck♡");
  DB.addSticker(doc).catch((err) => {
    console.warn(err);
    toast("sticker failed ✕");
  });
}

/* =========================================================
   코멘트 : 사진 크게 보기 화면에서 달기
   무슨 말을 남겨도 끝에 ♡가 붙어요 (말을 예쁘게!)
   ========================================================= */
const COMMENT = {
  btn: { x: 1000, y: 2075, w: 360, h: 92 }, // "코멘트 ♡" 버튼
  bottom: 2050, // 코멘트 말풍선이 쌓이는 맨 아래 y
  x: 90,
  maxW: 1270,
  size: 44, // 글자 크기
  show: 5, // 화면에 보이는 최근 코멘트 수
  max: 30, // 한 코멘트 최대 글자 수
};

// 말 끝에 하트 붙이기
function prettyComment(text) {
  let t = String(text || "")
    .trim()
    .replace(/\s+/g, " ");
  t = t.replace(/[♡♥❤️💗💕💖\s]+$/u, ""); // 이미 붙은 하트는 정리하고
  return t + "♡"; // 하트 하나로 마무리
}

function loadComments(it) {
  comments = null;
  const token = ++commentToken;
  DB.commentsFor(it.id)
    .then((arr) => {
      if (token === commentToken) comments = arr;
    })
    .catch((err) => {
      console.warn(err);
      if (token === commentToken) comments = [];
    });
}

function writeComment() {
  if (!detailItem) return;
  if (!ME.name) {
    askName(() => writeComment());
    return;
  }
  askText("say something cute♡", COMMENT.max, (text) => {
    if (!text.trim()) return;
    const it = detailItem;
    const doc = {
      photoId: it.id,
      uid: ME.uid,
      name: ME.name,
      text: prettyComment(text),
      t: Date.now(),
    };
    // 화면에 먼저 보여 주고 저장
    comments = (comments || []).concat([doc]);
    DB.addComment(doc).catch((err) => {
      console.warn(err);
      toast("comment failed ✕");
    });
  });
}

function commentButton() {
  const b = COMMENT.btn;
  const ctx = drawingContext;
  stripePill(ctx, b.x, b.y, b.w, b.h);
  cuteText("comment♡", b.x + b.w / 2, b.y + b.h / 2 + 3, 52, {
    fill: C.pink,
    stroke: null,
  });
  pressRect(b);
}

// 최근 코멘트를 말풍선으로 아래에서 위로 쌓기
function drawComments() {
  if (!comments) return;
  const ctx = drawingContext;
  const list = comments.slice(-COMMENT.show);
  const fs = COMMENT.size;
  const h = fs * 1.9;
  let y = COMMENT.bottom - h;
  ctx.save();
  ctx.textBaseline = "middle";
  for (let i = list.length - 1; i >= 0; i--) {
    const c = list[i];
    const name = (nameOf(c) || "?") + "  ";
    ctx.font = `bold ${fs * 1.1}px ${FONT}`;
    const nw = ctx.measureText(name).width;
    ctx.font = `${fs}px ${FONT_TEXT}`;
    let body = c.text || "";
    while (
      nw + ctx.measureText(body).width + fs * 1.4 > COMMENT.maxW &&
      body.length > 2
    )
      body = body.slice(0, -3) + "… ♡";
    const w = nw + ctx.measureText(body).width + fs * 1.4;
    // 말풍선 (그래픽처럼 흰·민트·하늘·연보라 줄무늬 테두리)
    stripePill(ctx, COMMENT.x, y, w, h, 0.94);
    // 이름 + 내용
    ctx.font = `bold ${fs * 1.1}px ${FONT}`;
    ctx.fillStyle = C.pink;
    ctx.fillText(name, COMMENT.x + fs * 0.7, y + h / 2);
    ctx.font = `${fs}px ${FONT_TEXT}`;
    ctx.fillStyle = C.ink;
    ctx.fillText(body, COMMENT.x + fs * 0.7 + nw, y + h / 2);
    y -= h + 26;
  }
  ctx.restore();
  if (comments.length > COMMENT.show)
    cuteText(`♡ ${comments.length} comments`, COMMENT.x + 10, y + h / 2, 58, {
      align: "left",
    });
}

function roundRectPath(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// 입력 창 (닉네임·코멘트) — 그래픽처럼 줄무늬 테두리 + 좁은 헬베티카
const STRIPES =
  "0 0 0 3px #fff, 0 0 0 7px #8ED9C4, 0 0 0 11px #CFEBFF, 0 0 0 15px #E8A8E5";
const CSS_FONT =
  '"HelveticaNeue-CondensedBold", "Helvetica Neue", Helvetica, "Arial Narrow", Arial, sans-serif';

function askBox({
  title,
  placeholder,
  value = "",
  maxLen,
  hint,
  button,
  done,
  required,
  cancelable = true,
}) {
  const wrap = document.createElement("div");
  Object.assign(wrap.style, {
    position: "fixed",
    inset: "0",
    zIndex: "10",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "26px",
    background: "rgba(253,212,242,0.95)",
    fontFamily: CSS_FONT,
    fontStretch: "condensed",
  });
  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = maxLen;
  input.placeholder = placeholder;
  input.value = value;
  Object.assign(input.style, {
    font: `700 20px ${CSS_FONT}`,
    fontStretch: "condensed",
    textAlign: "center",
    width: "70vw",
    padding: "14px 20px",
    border: "none",
    borderRadius: "999px",
    outline: "none",
    color: "#FF0090",
    background: "#fff",
    boxShadow: STRIPES,
  });
  const hintEl = document.createElement("div");
  hintEl.textContent = hint || "";
  Object.assign(hintEl.style, {
    font: `700 15px ${CSS_FONT}`,
    fontStretch: "condensed",
    color: "#FF0090",
    letterSpacing: "0.02em",
    textAlign: "center",
    padding: "0 24px",
  });
  const ok = document.createElement("button");
  ok.textContent = button;
  Object.assign(ok.style, {
    font: `700 22px ${CSS_FONT}`,
    fontStretch: "condensed",
    padding: "12px 40px",
    border: "none",
    borderRadius: "999px",
    background: "#FF0090",
    color: "#fff",
    boxShadow: STRIPES,
  });
  const cancel = document.createElement("button");
  cancel.textContent = "✕";
  Object.assign(cancel.style, {
    position: "absolute",
    top: "24px",
    right: "24px",
    width: "44px",
    height: "44px",
    border: "none",
    borderRadius: "50%",
    background: "#FF0090",
    color: "#fff",
    font: `700 18px ${CSS_FONT}`,
  });
  const submit = () => {
    const v = input.value.trim();
    if (required && !v) {
      input.focus();
      return;
    }
    wrap.remove();
    done && done(v);
  };
  ok.onclick = submit;
  cancel.onclick = () => wrap.remove();
  input.onkeydown = (e) => {
    if (e.key === "Enter") submit();
  };
  if (title) {
    const t = document.createElement("div");
    t.textContent = title;
    Object.assign(t.style, {
      font: `700 40px ${CSS_FONT}`,
      fontStretch: "condensed",
      color: "#fff",
      WebkitTextStroke: "1.5px #FF0090",
      letterSpacing: "0.01em",
      marginBottom: "4px",
    });
    wrap.append(t);
  }
  wrap.append(input);
  if (hint) wrap.append(hintEl);
  wrap.append(ok);
  if (cancelable) wrap.append(cancel);
  document.body.appendChild(wrap);
  setTimeout(() => input.focus(), 50);
}

// 코멘트 입력
function askText(placeholder, maxLen, done) {
  askBox({
    title: "comment♡",
    placeholder,
    maxLen,
    hint: "every comment ends with a ♡",
    button: "send♡",
    done,
  });
}

// 닉네임 입력
// 닉네임 입력 (코멘트 창과 헷갈리지 않게 제목·안내를 따로)
function askName(done) {
  askBox({
    title: "nickname♡",
    placeholder: "What's your name?",
    value: ME.name || "",
    maxLen: 12,
    hint: done
      ? "first, your nickname♡"
      : "welcome! friends will see this name♡",
    button: done ? "next♡" : "start♡",
    required: true,
    cancelable: !!done, // 처음 켤 때는 닉네임을 꼭 정해야 해요
    done: (v) => {
      // 이미 있는 닉네임이면 "그 사람 맞아요?" 물어보고 같은 계정으로 이어 줌
      // (Safari / 홈 화면 앱 / 다른 폰에서 들어와도 같은 사람으로)
      DB.findUserByName(v)
        .catch(() => null)
        .then((u) => {
          if (u && u.uid !== ME.uid) {
            askYesNo({
              title: `are you ${v}?♡`,
              hint: "this nickname is already here",
              yes: "yes, it's me♡",
              no: "no, pick another",
              onYes: () => {
                setMyId(u.uid, v);
                done && done();
              },
              onNo: () => askName(done),
            });
          } else {
            setMyId(ME.uid, v);
            done && done();
          }
        });
    },
  });
}

// 내 아이디·닉네임 저장
function setMyId(uid, name) {
  ME.uid = uid;
  ME.name = name;
  userNames[uid] = name;
  try {
    localStorage.setItem(KEY + "uid", uid);
    localStorage.setItem(KEY + "name", name);
  } catch (e) {}
  DB.saveUser(uid, name).catch((err) => console.warn(err));
  // 보던 화면이 my / friends 면 내 사진 기준으로 다시 불러오기
  if (scene === "my") openMy();
  if (scene === "friends") openFriends();
}

// 예 / 아니오 창 (입력창과 같은 스타일)
function askYesNo({ title, hint, yes, no, onYes, onNo }) {
  const wrap = document.createElement("div");
  Object.assign(wrap.style, {
    position: "fixed",
    inset: "0",
    zIndex: "11",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "26px",
    background: "rgba(253,212,242,0.97)",
    fontFamily: CSS_FONT,
    fontStretch: "condensed",
  });
  const t = document.createElement("div");
  t.textContent = title;
  Object.assign(t.style, {
    font: `700 40px ${CSS_FONT}`,
    fontStretch: "condensed",
    color: "#fff",
    WebkitTextStroke: "1.5px #FF0090",
    textAlign: "center",
    padding: "0 20px",
  });
  const h = document.createElement("div");
  h.textContent = hint;
  Object.assign(h.style, {
    font: `700 15px ${CSS_FONT}`,
    fontStretch: "condensed",
    color: "#FF0090",
  });
  const mk = (label, filled, fn) => {
    const b = document.createElement("button");
    b.textContent = label;
    Object.assign(b.style, {
      font: `700 22px ${CSS_FONT}`,
      fontStretch: "condensed",
      padding: "12px 34px",
      border: "none",
      borderRadius: "999px",
      background: filled ? "#FF0090" : "#fff",
      color: filled ? "#fff" : "#FF0090",
      boxShadow: STRIPES,
      minWidth: "60vw",
    });
    b.onclick = () => {
      wrap.remove();
      fn && fn();
    };
    return b;
  };
  wrap.append(t, h, mk(yes, true, onYes), mk(no, false, onNo));
  document.body.appendChild(wrap);
}

// 앱을 켤 때 닉네임 맞추기
// · Firebase에 저장된 내 닉네임이 있으면 그걸 씀 (콘솔에서 고치면 폰에도 반영)
// · 닉네임이 아예 없으면 처음 화면에서 바로 물어봄
//   (코멘트·점수 도중에 닉네임 창이 떠서 헷갈리는 일이 없게)
function syncMyName() {
  DB.getUser(ME.uid)
    .then((u) => {
      if (u && u.name) {
        ME.name = u.name;
        userNames[ME.uid] = u.name;
        try {
          localStorage.setItem(KEY + "name", u.name);
        } catch (e) {}
      } else if (ME.name) {
        DB.saveUser(ME.uid, ME.name).catch(() => {});
      }
    })
    .catch(() => {})
    .then(() => {
      if (!ME.name) setTimeout(() => askName(), 600);
    });
}

/* =========================================================
   친구 코드 (우리끼리만 보기)
   · 처음 한 번만 코드를 물어봐요 (Safari / 홈 화면 앱은 각각 한 번씩)
   · 진짜 코드는 Firebase 보안 규칙 안에만 있어서 코드를 몰라도
     깃허브 파일을 봐서는 알 수 없어요
   ========================================================= */
function friendGate(next) {
  if (!DB.fs || typeof firebase.auth !== "function") return next();
  const auth = firebase.auth();
  const off = auth.onAuthStateChanged((user) => {
    off();
    (user
      ? Promise.resolve(user)
      : auth.signInAnonymously().then((c) => c.user)
    )
      .then((u) => {
        DB.authUid = u.uid;
        return DB.fs.collection("members").doc(u.uid).get();
      })
      .then((d) => (d.exists ? next() : askCode(next)))
      .catch((err) => {
        console.warn("친구 코드 확인 실패:", err);
        askCode(next);
      });
  });
}

function askCode(next, wrong) {
  askBox({
    title: "friend code♡",
    placeholder: "secret code",
    maxLen: 20,
    hint: wrong ? "oops, wrong code♡ try again" : "only friends can come in♡",
    button: "enter♡",
    required: true,
    cancelable: false,
    done: (v) => {
      const go = () =>
        DB.fs
          .collection("members")
          .doc(DB.authUid)
          .set({ code: v, t: Date.now() });
      (DB.authUid
        ? go()
        : firebase
            .auth()
            .signInAnonymously()
            .then((c) => {
              DB.authUid = c.user.uid;
              return go();
            })
      )
        .then(() => {
          toast("welcome♡");
          next();
        })
        .catch(() => askCode(next, true));
    },
  });
}

// 사람 id로 지금 닉네임 찾기 (없으면 저장할 때 쓴 이름)
function nameOf(doc) {
  if (!doc) return "";
  if (doc.uid === ME.uid && ME.name) return ME.name;
  return userNames[doc.uid] || doc.name || "";
}

function loadUsers() {
  return DB.allUsers()
    .then((arr) => {
      for (const u of arr) if (u.uid && u.name) userNames[u.uid] = u.name;
    })
    .catch((err) => console.warn(err));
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
    if (ok && !BETA) {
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

  // 내 사진: 내 아이디들 + 내 닉네임으로 올린 사진 모두 (겹치면 하나로)
  photosByMe(uids, name) {
    const merge = (lists) => {
      const map = new Map();
      for (const l of lists) for (const p of l) map.set(p.id, p);
      return [...map.values()].sort((a, b) => b.t - a.t);
    };
    if (this.fs) {
      const col = this.fs.collection("photos");
      const qs = [];
      for (let i = 0; i < uids.length; i += 10)
        qs.push(col.where("uid", "in", uids.slice(i, i + 10)).get());
      if (name) qs.push(col.where("name", "==", name).get());
      return Promise.all(qs).then((snaps) =>
        merge(
          snaps.map((sn) => sn.docs.map((d) => ({ id: d.id, ...d.data() }))),
        ),
      );
    }
    const all = this._local("photos");
    return Promise.resolve(
      merge([
        all.filter((p) => uids.includes(p.uid) || (name && p.name === name)),
      ]),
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

  // 닉네임 목록 (사람 id → 이름)
  allUsers() {
    if (this.fs)
      return this.fs
        .collection("users")
        .get()
        .then((snap) => snap.docs.map((d) => d.data()));
    return Promise.resolve(this._local("users"));
  },

  // 같은 닉네임을 가진 사람 찾기
  findUserByName(name) {
    if (this.fs)
      return this.fs
        .collection("users")
        .where("name", "==", name)
        .limit(1)
        .get()
        .then((snap) => (snap.empty ? null : snap.docs[0].data()));
    return Promise.resolve(
      this._local("users").find((u) => u.name === name) || null,
    );
  },

  getUser(uid) {
    if (this.fs)
      return this.fs
        .collection("users")
        .doc(uid)
        .get()
        .then((d) => (d.exists ? d.data() : null));
    return Promise.resolve(
      this._local("users").find((u) => u.uid === uid) || null,
    );
  },

  saveUser(uid, name) {
    const doc = { uid, name, t: Date.now() };
    if (this.fs) return this.fs.collection("users").doc(uid).set(doc);
    const arr = this._local("users").filter((u) => u.uid !== uid);
    arr.push(doc);
    return this._save("users", arr);
  },

  // 친구들이 매긴 점수 (사진 id + 사람 id 로 한 개씩)
  allRatings() {
    if (this.fs)
      return this.fs
        .collection("ratings")
        .get()
        .then((snap) => snap.docs.map((d) => d.data()));
    return Promise.resolve(this._local("ratings"));
  },

  setRating(doc) {
    const id = doc.photoId + "_" + doc.uid;
    if (this.fs) return this.fs.collection("ratings").doc(id).set(doc);
    const arr = this._local("ratings").filter(
      (r) => !(r.photoId === doc.photoId && r.uid === doc.uid),
    );
    arr.push(doc);
    return this._save("ratings", arr);
  },

  // 스티커 (photos와 따로 stickers 모음에 저장)
  allStickers() {
    if (this.fs)
      return this.fs
        .collection("stickers")
        .get()
        .then((snap) => snap.docs.map((d) => d.data()));
    return Promise.resolve(this._local("stickers"));
  },

  addSticker(doc) {
    if (this.fs) return this.fs.collection("stickers").add(doc);
    const arr = this._local("stickers");
    arr.push(doc);
    return this._save("stickers", arr);
  },

  // 코멘트 (photos와 따로 comments 모음에 저장)
  commentsFor(photoId) {
    if (this.fs) {
      return this.fs
        .collection("comments")
        .where("photoId", "==", photoId)
        .get()
        .then((snap) =>
          snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => a.t - b.t),
        );
    }
    return Promise.resolve(
      this._local("comments")
        .filter((c) => c.photoId === photoId)
        .sort((a, b) => a.t - b.t),
    );
  },

  addComment(doc) {
    if (this.fs) return this.fs.collection("comments").add(doc);
    const arr = this._local("comments");
    arr.push({ id: "c" + Date.now(), ...doc });
    return this._save("comments", arr);
  },

  _local(key) {
    try {
      return JSON.parse(localStorage.getItem(KEY + key)) || [];
    } catch (e) {
      return [];
    }
  },
  _save(key, arr) {
    // 폰 저장 공간이 꽉 차면 제일 오래된 사진부터 지우고 다시 저장
    for (;;) {
      try {
        localStorage.setItem(KEY + key, JSON.stringify(arr));
        return Promise.resolve();
      } catch (e) {
        if (key !== "photos" || arr.length <= 1) return Promise.reject(e);
        arr.sort((a, b) => a.t - b.t).shift();
      }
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
  if (scene === "camera" && camReady && !onBtn && inRect(p, camView())) {
    curStroke = [p];
  }
  // 점수 바 드래그
  if (
    (scene === "review" || (scene === "detail" && rateOpen)) &&
    inRect(p, L.slider)
  ) {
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
  if (scene === "detail" && stickerMode) placeSticker(p);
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

// 흰 글씨 + 얇은 분홍 테두리 숫자 (Pinyon Script 서체)
// 테두리를 먼저 그리고 흰 글씨를 덮어서, 테두리가 바깥쪽으로만 얇게 보여요
function scoreOutline(score, x, y, size) {
  const ctx = drawingContext;
  ctx.save();
  ctx.font = `${size * 1.15}px "Pinyon Script", "Oswald", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(4, size * 0.045); // 테두리 두께
  ctx.strokeStyle = C.pink;
  ctx.strokeText(String(score), x, y);
  ctx.fillStyle = C.white;
  ctx.fillText(String(score), x, y);
  ctx.restore();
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
  const ctx = drawingContext;
  ctx.save();
  ctx.font = `bold ${h * 0.6}px ${FONT}`;
  const tw = ctx.measureText(name || "?").width + h * 0.9;
  if (centered) x = x + 90 - tw / 2;
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.strokeStyle = C.pink;
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, tw, h, h / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = C.pink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(name || "?", x + tw / 2, y + h * 0.53);
  ctx.restore();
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
  const a = Math.min(1, toastT / 20);
  const y =
    scene === "camera" || scene === "review" || scene === "detail" ? 1830 : 330;
  const ctx = drawingContext;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `bold 66px ${FONT}`;
  const tw = ctx.measureText(toastMsg).width + 120;
  stripePill(ctx, W / 2 - tw / 2, y, tw, 120);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = a;
  cuteText(toastMsg, W / 2, y + 63, 66, { fill: C.pink, stroke: null });
  ctx.restore();
}

// 그래픽 느낌 글씨: 좁은 헬베티카 볼드, 흰 글씨 + 얇은 분홍 테두리
function cuteText(str, x, y, size, opt = {}) {
  const ctx = drawingContext;
  const fillCol = opt.fill || C.white;
  const strokeCol = opt.stroke === undefined ? C.pink : opt.stroke;
  ctx.save();
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = opt.align || "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  if (strokeCol) {
    ctx.lineWidth = Math.max(4, size * 0.08);
    ctx.strokeStyle = strokeCol;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = fillCol;
  ctx.fillText(str, x, y);
  ctx.restore();
}

// 그래픽 느낌 알약 모양: 흰 바탕 + 민트·하늘·연보라 줄무늬 테두리
function stripePill(ctx, x, y, w, h, alpha = 1) {
  const rings = [
    ["#E8A8E5", 13],
    ["#CFEBFF", 9],
    ["#8ED9C4", 5],
    ["#FFFFFF", 2],
  ];
  ctx.save();
  for (const [col, e] of rings) {
    ctx.fillStyle = col;
    roundRectPath(ctx, x - e, y - e, w + 2 * e, h + 2 * e, h / 2 + e);
    ctx.fill();
  }
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = "#FFFFFF";
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.restore();
}
