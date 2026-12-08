// Cute♡Collect archive — 화면 맞추기 · 페이지 이동 · 영상 · 떠다니는 하트

// collect! 하트를 누르면 열리는 베타 주소 (베타 폴더 위치가 다르면 여기만 바꿔요)
const BETA_URL = "https://koiositta.github.io/jooyeon.hw/#cute%20collect";
const W = 1176,
  H = 784;
const stage = document.getElementById("stage");
const side = document.getElementById("side");

// 창 크기에 맞춰 시안 전체를 확대·축소 (아래쪽 기준으로 붙여서, 잘린 그래픽이 화면 끝에 닿게)
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  const left = (innerWidth - W * s) / 2;
  const top = innerHeight - H * s;
  stage.style.transform = `translate(${left}px, ${top}px) scale(${s})`;
}
addEventListener("resize", fit);
fit();

// 페이지 이동 (주소 뒤 #concept 처럼 기억돼요)
const pages = {
  main: document.getElementById("p-main"),
  concept: document.getElementById("p-concept"),
  story: document.getElementById("p-story"),
  video: document.getElementById("p-video"),
};
let cur = null;
function go(name, push = true) {
  if (!pages[name]) name = "main";
  if (name === cur) return;
  const prev = cur && pages[cur];
  if (prev) {
    prev.classList.remove("on");
    prev.classList.add("leave");
    setTimeout(() => prev.classList.remove("leave"), 350);
  }
  // 들어오는 페이지는 살짝 늦게 (나가는 게 먼저 보이게)
  setTimeout(() => pages[name].classList.add("on"), prev ? 120 : 0);
  cur = name;
  const v = document.getElementById("vid");
  if (name !== "video" && v && !v.paused) v.pause();
  document
    .querySelectorAll("#side .hit.link")
    .forEach((a) => a.classList.toggle("on", a.dataset.go === name));
  if (push) history.replaceState(null, "", name === "main" ? location.pathname : "#" + name);
}
document.querySelectorAll("[data-go]").forEach((el) =>
  el.addEventListener("click", () => go(el.dataset.go)),
);
go(location.hash.slice(1) || "main", false);

// collect! 하트를 누르면 베타 열기
document.getElementById("collect").addEventListener("click", () => {
  window.open(BETA_URL, "_blank");
});

// 영상: 하트 재생 버튼을 누르면 카드 안에서 재생
const vbox = document.getElementById("vbox");
const vid = document.getElementById("vid");
document.getElementById("play").addEventListener("click", () => {
  vid.controls = true;
  vid.play();
  vbox.classList.add("playing");
});
vid.addEventListener("error", () => {
  vbox.innerHTML =
    '<div style="height:100%;display:grid;place-items:center;color:#ff0090;font-weight:700;text-align:center">video coming soon♡<br><small>assets/cute_collect.mp4</small></div>';
});

// concept · story 카드 넘기기 (화살표 / 키보드 ← →)
const decks = {};
document.querySelectorAll(".deck").forEach((sec) => {
  const cards = [...sec.querySelectorAll(".deck-card")];
  const prev = sec.querySelector(".arrow.prev");
  const next = sec.querySelector(".arrow.next");
  const d = { i: 0 };
  d.show = (n) => {
    if (n < 0 || n >= cards.length) return;
    cards.forEach((c, k) => {
      c.classList.remove("on", "out-left");
      if (k < n) c.classList.add("out-left");
    });
    cards[n].classList.add("on");
    d.i = n;
    prev.classList.toggle("hide", n === 0);
    next.classList.toggle("hide", n === cards.length - 1);
  };
  prev.addEventListener("click", () => d.show(d.i - 1));
  next.addEventListener("click", () => d.show(d.i + 1));
  d.show(0);
  decks[sec.id.replace("p-", "")] = d;
});
addEventListener("keydown", (e) => {
  const d = decks[cur];
  if (!d) return;
  if (e.key === "ArrowRight") d.show(d.i + 1);
  if (e.key === "ArrowLeft") d.show(d.i - 1);
});

// concept 2번 카드: 앱 화면 사진이 2.6초마다 슥슥 바뀜
document.querySelectorAll(".slides").forEach((box) => {
  const imgs = [...box.querySelectorAll("img")];
  let k = 0;
  setInterval(() => {
    imgs[k].classList.remove("on");
    k = (k + 1) % imgs.length;
    imgs[k].classList.add("on");
  }, 2600);
});

// 앱처럼 작은 하트들이 떠다님
const layer = document.getElementById("hearts");
const hs = [];
for (let i = 0; i < 14; i++) {
  const el = document.createElement("img");
  el.src = "assets/heart_small.png?v=3";
  el.alt = "";
  layer.appendChild(el);
  hs.push({
    el,
    x: Math.random(),
    y: Math.random(),
    v: 0.00006 + Math.random() * 0.0001,
    a: Math.random() * 6.28,
    w: 14 + Math.random() * 16,
  });
}
let last = performance.now();
(function tick(now) {
  const dt = Math.min(50, now - last);
  last = now;
  for (const h of hs) {
    h.y -= h.v * dt;
    h.a += 0.0012 * dt;
    if (h.y < -0.05) {
      h.y = 1.05;
      h.x = Math.random();
    }
    h.el.style.width = h.w + "px";
    h.el.style.transform = `translate(${h.x * innerWidth + Math.sin(h.a) * 20}px, ${
      h.y * innerHeight
    }px) rotate(${Math.sin(h.a * 0.7) * 14}deg)`;
  }
  requestAnimationFrame(tick);
})(last);
