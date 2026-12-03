/* Lighto LED TL-buis landingspagina (Gloeilampgoedkoop)
   Hero: scroll-gestuurde canvas-animatie volgens "How to Build $8K Website Scroll Animations":
   AI start- en eindframe -> AI-video -> genummerde WebP-frames -> vooraf laden -> GSAP ScrollTrigger pin + scrub.
   Mobiel en reduced motion: één statisch eindframe. */

// ---------- Productgegevens (gloeilampgoedkoop.nl, 3 december 2026) ----------
const PRODUCT_URL = "https://gloeilampgoedkoop.nl/lighto-led-tl-buis-t8-9w-110lm-60cm-830-warm-wit-vervangt-18w-tl-buis-conventioneel-em.html";
const CAT_URLS = {
  t8: "https://gloeilampgoedkoop.nl/led-tl/t8-led-tl-buizen.html",
  t5: "https://gloeilampgoedkoop.nl/led-tl/t5-led-tl-buizen.html",
  all: "https://gloeilampgoedkoop.nl/led-tl.html",
};
const UTM = "utm_source=lighto-tl-landing&utm_medium=referral&utm_campaign=schoolopdracht";
const TIERS = [ { min: 100, price: 1.74 }, { min: 25, price: 1.85 }, { min: 1, price: 2.05 } ];
const FEE = 0.07, FREE_SHIP = 99, MAX_QTY = 100;
const W_OLD = 18, W_LED = 9, LIFE_H = 50000;

// ---------- Instellingen animatie ----------
const FRAME_DIR = "assets/frames/";
const FRAME_NAME = (i) => `f_${String(i).padStart(4, "0")}.webp`;
const FRAME_COUNT_FALLBACK = 145;
const SCROLL_LENGTH = "+=420%";
const STAGE_BG = "#2c3337";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = () => window.innerWidth < 768;
const staticHero = reduced || isMobile();
document.documentElement.classList.toggle("is-static", staticHero);

gsap.registerPlugin(ScrollTrigger);

const euro = (n) => "€ " + n.toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const euro0 = (n) => "€ " + Math.round(n).toLocaleString("nl-NL");
const unitPrice = (q) => TIERS.find((t) => q >= t.min).price;
const link = (url, content, extra = "") => `${url}?${UTM}&utm_content=${content}${extra}`;

// ---------- CTA-links met UTM ----------
function setCtas() {
  document.querySelectorAll(".js-cta").forEach((a) => {
    a.href = link(PRODUCT_URL, a.dataset.cta || "cta", `&qty=${state.qty}`);
  });
}
document.querySelectorAll(".js-cat").forEach((a) => {
  a.href = link(CAT_URLS[a.dataset.cat] || CAT_URLS.all, "cat-" + a.dataset.cat);
});

// ---------- Smooth scroll (desktop) ----------
let lenis = null;
if (!staticHero && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: -64 });
    else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  })
);

// ---------- Loader ----------
const loader = document.getElementById("loader");
const loaderFill = document.getElementById("loaderFill");
const loaderPct = document.getElementById("loaderPct");
function setLoad(p) {
  loaderPct.textContent = Math.round(p * 100);
  loaderFill.setAttribute("width", String(252 * p));
}
function hideLoader() {
  setLoad(1);
  loader.classList.add("is-done");
  document.body.classList.remove("is-loading");
  ScrollTrigger.refresh();
}

// ---------- Hero-sequentie ----------
const canvas = document.getElementById("seqCanvas");
const ctx = canvas.getContext("2d");
const frames = [];
let frameCount = FRAME_COUNT_FALLBACK;
let current = -1;

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
  const keep = current; current = -1; draw(Math.max(keep, 0));
}

// "cover" tekenen, iets naar rechts geschoven zodat links ruimte is voor de tekst
function draw(i) {
  i = Math.max(0, Math.min(frameCount - 1, i));
  if (i === current) return;
  const img = frames[i];
  if (!img || !img.complete || !img.naturalWidth) return;
  current = i;
  const cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
  const s = Math.max(cw / iw, ch / ih);
  const w = iw * s, h = ih * s;
  // begin iets naar rechts (ruimte voor de tekst), eindig gecentreerd zodat de hele buis in beeld is
  let x = (cw - w) / 2 + cw * 0.1 * (1 - i / Math.max(1, frameCount - 1));
  x = Math.min(0, Math.max(cw - w, x));
  ctx.fillStyle = STAGE_BG;
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(img, x, (ch - h) / 2, w, h);
}

async function getFrameCount() {
  try {
    const r = await fetch(FRAME_DIR + "count.txt", { cache: "no-store" });
    if (r.ok) { const n = parseInt(await r.text(), 10); if (n > 0) return n; }
  } catch (e) { /* fallback */ }
  return FRAME_COUNT_FALLBACK;
}

function preload() {
  return new Promise((resolve) => {
    let done = 0;
    const tick = () => { done++; setLoad(done / frameCount); if (done === frameCount) resolve(); };
    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = tick;
      img.onerror = tick;
      img.src = FRAME_DIR + FRAME_NAME(i);
      frames.push(img);
    }
  });
}

function initSequence() {
  sizeCanvas();
  draw(0);
  const copy = document.querySelector('.hero__copy');
  const calls = gsap.utils.toArray(".hero__callout");
  const shade = document.querySelector(".hero__shade");
  const bar = document.getElementById("heroBar");
  const hint = document.querySelector(".hero__hint");

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".hero__stage",
      start: "top top",
      end: SCROLL_LENGTH,
      pin: true,
      scrub: true,
      anticipatePin: 1,
      onUpdate(self) {
        const p = self.progress;
        draw(Math.round(p * (frameCount - 1)));
        bar.style.transform = `scaleX(${p})`;
      },
    },
  });
  tl.to([copy, hint], { autoAlpha: 0, y: -40, duration: 0.08 }, 0.06)
    .to(shade, { autoAlpha: 0.35, duration: 0.1 }, 0.06)
    .fromTo(calls[0], { autoAlpha: 0, x: -30 }, { autoAlpha: 1, x: 0, duration: 0.07 }, 0.14)
    .to(calls[0], { autoAlpha: 0, x: -30, duration: 0.06 }, 0.34)
    .fromTo(calls[1], { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, duration: 0.07 }, 0.44)
    .to(calls[1], { autoAlpha: 0, x: 30, duration: 0.06 }, 0.64)
    .to(shade, { autoAlpha: 0, duration: 0.1 }, 0.66)
    .fromTo(calls[2], { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.78)
    .to({}, { duration: 0.14 }, 0.86);

  window.addEventListener("resize", () => { if (!isMobile()) sizeCanvas(); });
}

(async function boot() {
  if (staticHero) {
    loader.remove();
    document.body.classList.remove("is-loading");
    return;
  }
  frameCount = await getFrameCount();
  await preload();
  initSequence();
  ScrollTrigger.sort();
  hideLoader();
})();

// ---------- Aan/uit-test ----------
(function duel() {
  const sw = document.getElementById("duelSwitch");
  const box = document.getElementById("duel");
  const old = document.getElementById("tubeOld");
  const led = document.getElementById("tubeLed");
  const wOld = document.getElementById("wOld");
  const wLed = document.getElementById("wLed");
  const out = document.getElementById("duelResult");
  let timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };

  sw.addEventListener("click", () => {
    const on = sw.getAttribute("aria-pressed") !== "true";
    sw.setAttribute("aria-pressed", String(on));
    sw.querySelector(".switch__label").textContent = on ? "Licht uit" : "Licht aan";
    clear();
    if (!on) {
      [old, led].forEach((t) => t.classList.remove("is-on", "is-flick", "is-glow"));
      box.classList.remove("is-lit");
      wOld.textContent = wLed.textContent = "0";
      out.textContent = "Beide staan uit.";
      return;
    }
    // LED: direct vol licht
    led.classList.add("is-on");
    wLed.textContent = String(W_LED);
    box.classList.add("is-lit");
    out.textContent = "De LED-buis is direct aan. De oude buis is nog aan het starten…";
    // Oude TL: starter gloeit, knippert, dan aan
    old.classList.add("is-glow");
    wOld.textContent = String(W_OLD);
    const seq = reduced ? [] : [600, 140, 520, 120, 380, 110];
    let t = 450, lit = false;
    seq.forEach((d) => { t += d; later(t, () => { lit = !lit; old.classList.toggle("is-flick", lit); }); });
    later(t + 260, () => {
      old.classList.remove("is-glow", "is-flick");
      old.classList.add("is-on");
      out.textContent = `De oude buis brandt na ${((t + 260) / 1000).toFixed(1).replace(".", ",")} seconden, en verbruikt het dubbele.`;
    });
  });
})();

// ---------- Past hij? ----------
(function quiz() {
  const root = document.getElementById("quiz");
  const qs = [...root.querySelectorAll(".quiz__q")];
  const dots = [...root.querySelectorAll(".quiz__steps li")];
  const res = document.getElementById("quizResult");
  const verdict = document.getElementById("quizVerdict");
  const text = document.getElementById("quizText");
  const cta = document.getElementById("quizCta");
  const show = (i) => {
    qs.forEach((q, n) => q.classList.toggle("is-active", n === i));
    dots.forEach((d, n) => d.classList.toggle("is-on", n <= i));
    res.hidden = true;
  };
  const finish = (kind, title, body, href, label) => {
    qs.forEach((q) => q.classList.remove("is-active"));
    dots.forEach((d) => d.classList.add("is-on"));
    verdict.className = "quiz__verdict" + (kind === "ok" ? "" : kind === "warn" ? " is-warn" : " is-no");
    verdict.textContent = title;
    text.textContent = body;
    cta.href = href;
    cta.textContent = label;
    res.hidden = false;
    cta.focus({ preventScroll: true });
  };
  const buy = (c) => link(PRODUCT_URL, "quiz-" + c);

  root.addEventListener("click", (e) => {
    const b = e.target.closest(".quiz__opts button");
    if (!b) return;
    const q = b.closest(".quiz__q").dataset.q, a = b.dataset.a;
    if (q === "len") {
      if (a === "60") return show(1);
      if (a === "other") return finish("no", "Deze buis is te kort", "Deze buis is 60 cm. Voor 120 of 150 cm armaturen heeft Gloeilampgoedkoop dezelfde soort T8 LED-buizen in andere lengtes.", link(CAT_URLS.t8, "quiz-len"), "Bekijk T8 LED-buizen");
      return finish("no", "U zoekt een T5-buis", "Deze buis is een T8 (26 mm). Een dunnere buis van 16 mm is een T5; die past niet in dezelfde houders.", link(CAT_URLS.t5, "quiz-t5"), "Bekijk T5 LED-buizen");
    }
    if (q === "starter") {
      if (a === "yes") return finish("ok", "Past, alleen wisselen", "Uw armatuur heeft een conventioneel voorschakelapparaat met starter. Vervang de oude starter door de meegeleverde LED-starter en plaats de buis. Geen gereedschap nodig.", buy("em"), "Bestel bij Gloeilampgoedkoop");
      if (a === "unknown") return finish("warn", "Kijk even in het armatuur", "Haal de kap eraf en zoek een klein rond dopje (de starter, zie de foto). Zit hij er, dan past deze buis met de meegeleverde LED-starter. Zit er geen starter maar wel een elektronisch kastje, dan moet dat eruit.", buy("unknown"), "Bekijk het product");
      return show(2);
    }
    if (q === "ballast") {
      if (a === "hf") return finish("warn", "Past na ombouw", "Deze buis werkt niet op een elektronisch voorschakelapparaat. Laat het voorschakelapparaat verwijderen, dan gaat de buis direct op 230 V. Bij twijfel: laat het een installateur doen.", buy("hf"), "Bestel bij Gloeilampgoedkoop");
      return finish("ok", "Past, direct op 230 V", "Zonder starter en voorschakelapparaat gaat de buis direct op 230 V (bypass). Dat ondersteunt deze buis.", buy("mains"), "Bestel bij Gloeilampgoedkoop");
    }
  });
  document.getElementById("quizReset").addEventListener("click", () => show(0));
})();

// ---------- Gedeelde aantal-staat (bestellen + koopbalk + calculator) ----------
const state = { qty: 1 };
const qInput = document.getElementById("qInput");
const tiers = [...document.querySelectorAll(".tier")];
const chips = [...document.querySelectorAll(".order__chips button")];

function setQty(q, from) {
  q = Math.max(1, Math.min(MAX_QTY, Math.round(Number(q) || 1)));
  state.qty = q;
  const unit = unitPrice(q);
  const total = q * (unit + FEE);
  if (from !== "input") qInput.value = q;
  document.getElementById("sUnit").textContent = euro(unit);
  document.getElementById("sFee").textContent = euro(q * FEE);
  tween(document.getElementById("sTotal"), total, euro);
  const activeMin = TIERS.find((t) => q >= t.min).min;
  tiers.forEach((t) => t.classList.toggle("is-active", +t.dataset.min === activeMin));
  chips.forEach((c) => c.classList.toggle("is-on", +c.dataset.q === q));

  const next = q < 25 ? { n: 25 - q, p: 1.85 } : q < 100 ? { n: 100 - q, p: 1.74 } : null;
  document.getElementById("sNudge").textContent = next
    ? `Nog ${next.n} ${next.n === 1 ? "buis" : "buizen"} erbij en u betaalt ${euro(next.p)} per stuk.`
    : "U betaalt de laagste staffelprijs.";
  const ship = Math.min(1, total / FREE_SHIP);
  document.getElementById("shipBar").style.transform = `scaleX(${ship})`;
  document.getElementById("sShip").textContent = total >= FREE_SHIP
    ? "Gratis bezorgd."
    : `Nog ${euro(FREE_SHIP - total)} tot gratis bezorging.`;
  document.getElementById("orderCta").textContent = `Bestel ${q} ${q === 1 ? "buis" : "buizen"} bij Gloeilampgoedkoop`;

  document.getElementById("bbQty").textContent = q;
  document.getElementById("bbPrice").innerHTML = `<i>${euro(unit)} per stuk · </i>totaal ${euro(total)}`;
  setCtas();
}
qInput.addEventListener("input", () => setQty(qInput.value, "input"));
qInput.addEventListener("blur", () => setQty(qInput.value));
document.getElementById("qMinus").addEventListener("click", () => setQty(state.qty - 1));
document.getElementById("qPlus").addEventListener("click", () => setQty(state.qty + 1));
document.getElementById("bbMinus").addEventListener("click", () => setQty(state.qty - 1));
document.getElementById("bbPlus").addEventListener("click", () => setQty(state.qty + 1));
chips.forEach((c) => c.addEventListener("click", () => setQty(c.dataset.q)));

// Getal laten oplopen naar de nieuwe waarde
function tween(el, to, fmt) {
  const from = parseFloat(el.dataset.v || "0");
  el.dataset.v = to;
  if (reduced) { el.textContent = fmt(to); return; }
  const o = { v: from };
  gsap.to(o, { v: to, duration: 0.45, ease: "power3.out", onUpdate: () => (el.textContent = fmt(o.v)), overwrite: true });
}

// ---------- Besparingscalculator ----------
(function calc() {
  const iQty = document.getElementById("iQty"), iHours = document.getElementById("iHours"), iPrice = document.getElementById("iPrice");
  const fill = (r) => r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min)) * 100 + "%");
  function run() {
    [iQty, iHours, iPrice].forEach(fill);
    const n = +iQty.value, h = +iHours.value, kwhPrice = +iPrice.value / 100;
    document.getElementById("oQty").textContent = n;
    document.getElementById("oHours").textContent = h;
    document.getElementById("oPrice").textContent = euro(kwhPrice);
    const kOld = (W_OLD * n * h * 365) / 1000, kLed = (W_LED * n * h * 365) / 1000;
    const saveKwh = kOld - kLed, saveEur = saveKwh * kwhPrice;
    const cost = n * (unitPrice(n) + FEE);
    const days = saveEur > 0 ? Math.ceil(cost / (saveEur / 365)) : 0;
    tween(document.getElementById("cEuro"), saveEur, euro0);
    document.getElementById("kOld").textContent = Math.round(kOld).toLocaleString("nl-NL") + " kWh";
    document.getElementById("kLed").textContent = Math.round(kLed).toLocaleString("nl-NL") + " kWh";
    document.getElementById("barOld").style.transform = "scaleX(1)";
    document.getElementById("barLed").style.transform = `scaleX(${W_LED / W_OLD})`;
    document.getElementById("cKwh").textContent = Math.round(saveKwh).toLocaleString("nl-NL") + " kWh";
    document.getElementById("cPayback").textContent = days > 365 ? `${(days / 365).toFixed(1).replace(".", ",")} jaar` : `${days} ${days === 1 ? "dag" : "dagen"}`;
    const yrs = LIFE_H / (h * 365);
    document.getElementById("cLife").textContent = `${yrs >= 10 ? Math.round(yrs) : yrs.toFixed(1).replace(".", ",")} jaar`;
    const cta = document.getElementById("calcCta");
    cta.textContent = `Bestel ${n} ${n === 1 ? "buis" : "buizen"} voor ${euro(cost)}`;
    cta.onclick = () => setQty(n);
    cta.dataset.qty = n;
  }
  [iQty, iHours, iPrice].forEach((r) => r.addEventListener("input", run));
  run();
  document.getElementById("calcCta").addEventListener("click", function () {
    this.href = link(PRODUCT_URL, "calc", `&qty=${this.dataset.qty}`);
  });
})();

// ---------- 830 ontcijferd ----------
(function code() {
  const parts = {
    ra: ["Ra > 80", "Het eerste cijfer is de kleurweergave. Een 8 betekent een Ra van meer dan 80: kleuren van hout, huid en verpakkingen zien er natuurlijk uit, geschikt voor woning, werkplaats en kantoor."],
    k: ["3000 K, warm wit", "De laatste twee cijfers zijn de lichtkleur in honderden Kelvin. 30 betekent 3000 K: warm wit, het zachte licht dat de meeste mensen thuis prettig vinden."],
  };
  const tabs = [...document.querySelectorAll(".code__digits button")];
  const select = (b) => {
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t === b)));
    document.getElementById("codeK").textContent = parts[b.dataset.part][0];
    document.getElementById("codeText").textContent = parts[b.dataset.part][1];
  };
  tabs.forEach((b) => {
    b.addEventListener("click", () => select(b));
    b.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const o = tabs[(tabs.indexOf(b) + 1) % tabs.length]; o.focus(); select(o); }
    });
  });
})();

// ---------- Liniaal: buizen groeien in beeld ----------
if (!reduced) {
  gsap.from(".ruler__tube", { scaleX: 0, duration: 1, ease: "power3.out", stagger: 0.12, scrollTrigger: { trigger: "#ruler", start: "top 80%", once: true } });
}

// ---------- Meescrollende koopbalk ----------
const buybar = document.getElementById("buybar");
function toggleBar(on) {
  buybar.classList.toggle("is-on", on);
  buybar.setAttribute("aria-hidden", String(!on));
  buybar.querySelectorAll("button, a").forEach((el) => (on ? el.removeAttribute("tabindex") : el.setAttribute("tabindex", "-1")));
}
const inView = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
const aanEl = document.getElementById("aan"), orderEl = document.querySelector(".order"), closerEl = document.querySelector(".closer");
let barOn = null;
function checkBar() {
  const on = aanEl.getBoundingClientRect().top < innerHeight * 0.6 && !inView(orderEl) && closerEl.getBoundingClientRect().top > innerHeight * 0.9;
  if (on !== barOn) { barOn = on; toggleBar(on); }
}
window.addEventListener("scroll", checkBar, { passive: true });
window.addEventListener("resize", checkBar);
checkBar();

setQty(1);
