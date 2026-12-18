/* 5-Minute Kanji site scripts. No dependencies. */

// ---- Waitlist -------------------------------------------------------------
// Paste your Kit form ID here (the number in the form's embed URL,
// e.g. https://app.kit.com/forms/1234567/subscriptions -> "1234567").
const KIT_FORM_ID = "10350727"; // Kit embed uid 6c2d7167f0

(function waitlist() {
  const forms = document.querySelectorAll("form[data-waitlist]");
  if (!forms.length) return;

  const ref = new URLSearchParams(location.search).get("ref") || "";

  forms.forEach((form) => {
    const status = form.querySelector(".waitlist-status");
    const button = form.querySelector("button[type=submit]");
    const say = (text, tone) => { status.textContent = text; status.dataset.tone = tone || ""; };

    if (KIT_FORM_ID) form.action = `https://app.kit.com/forms/${KIT_FORM_ID}/subscriptions`;
    const refField = form.querySelector("input[name=referrer]");
    if (refField) refField.value = location.href;
    const tagField = form.querySelector("input[name='fields[ref]']");
    if (tagField) tagField.value = ref;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = form.querySelector("input[type=email]");
      if (!email.checkValidity()) {
        say("Enter an email address, like name@example.com.", "error");
        email.focus();
        return;
      }
      if (!KIT_FORM_ID) {
        say("The waitlist isn't connected yet. Email blinklabsapps@gmail.com and we'll add you.", "error");
        return;
      }
      button.disabled = true;
      say("Joining…");
      try {
        const res = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || (data.status && data.status !== "success")) throw new Error();
        form.classList.add("is-done");
        say("You're on the list. Check your inbox to confirm your email.", "ok");
      } catch {
        button.disabled = false;
        say("That didn't go through. Check your connection and try again.", "error");
      }
    });
  });
})();

// ---- Stroke-order drawing ----------------------------------------------------
// Paths from KanjiVG (CC BY-SA 3.0, Ulrich Apel), the same data the app uses.
const KANJI = {
  "済": [
    ["M17.88,15.25c4.55,1.43,11.74,5.87,12.88,8.09", 11.5, 16.5],
    ["M12.38,37.88c4.81,1.39,12.42,5.71,13.62,7.88", 5.5, 39.5],
    ["M13.85,86.42c1.2,0.53,2.43,0.27,3.15-0.97C19.75,80.75,22.5,75,25,69", 5.5, 89.5],
    ["M62.87,11.25c0.82,0.82,1.24,1.75,1.24,3.37c0,4.16-0.02,4.73-0.09,7.72", 53.5, 12.5],
    ["M38.8,25.47c2.62,0.26,5.33,0.46,7.96,0.21c9.74-0.95,29-3.49,39.51-4.16c2.06-0.13,4.98-0.15,6.8,0.26", 38.5, 22.55],
    ["M75.06,25.75c0.32,1.13,0.09,2.19-0.76,3.39C66.38,40.25,53.88,51.38,37.12,58.5", 64.5, 32.5],
    ["M47.72,33.58c8.03-0.08,25.15,11.13,38.89,16.78c2.58,1.06,4.39,1.64,6.98,2.39", 41.25, 36.5],
    ["M47.88,59.75c0.69,0.68,1.09,1.88,1.09,3.07c0,20.18-3.22,28.68-9,35.68", 41.25, 67.55],
    ["M49.97,66.86c8.98-0.82,22.9-2.55,30.78-2.96", 54.75, 63.13],
    ["M49.18,79.2c8.07-0.7,23.3-1.84,31.42-2.15", 53.25, 75.5],
    ["M80.73,56.5c0.89,0.89,1.24,2.25,1.24,3.62c0,3.36-0.01,24.62-0.05,34.38c-0.01,2.34-0.02,4.01-0.03,4.59", 70.5, 57.5],
  ],
  "産": [
    ["M53.75,9.25c1,1,1.5,2.25,1.5,4s0,5.38,0,7.75", 45.5, 9.5],
    ["M29.5,23.7c2.38,0.55,4.54,0.3,6.75,0.11c8.76-0.76,28.51-2.9,39.13-3.61c2.64-0.18,5.25-0.31,7.87,0.13", 21.75, 23.5],
    ["M39.75,27.75c3.12,4.5,5.88,9.88,7.5,14.75", 34.5, 34.5],
    ["M70.91,24.5c0.47,0.75,0.44,1.91,0.37,2.4c-0.49,3.41-4.54,12.24-5.77,14.85", 63.5, 30.13],
    ["M23.75,46.8c3.38,0.45,5.81,0.26,8.74-0.04c14.53-1.5,34.07-3.28,50.26-4.13c3.05-0.16,5.98-0.29,9,0.19", 16.5, 46.5],
    ["M28.25,48.25c0.94,0.94,1.32,2.35,1.18,4.06c-1.8,21.19-8.18,36.44-17.93,46.44", 21.5, 57.5],
    ["M45.01,54.12c0.36,0.93,0.36,1.77,0.18,2.77c-0.77,4.26-5.21,13.11-11.29,18.84", 36.75, 57.13],
    ["M45.16,64.9c2.09,0.35,4,0.23,5.6,0.07c6.67-0.64,21.17-2.28,28.24-3.04c1.84-0.2,3.95,0,5.8,0.14", 50.25, 61.63],
    ["M61.29,50.88c0.98,0.98,1.41,2.49,1.41,3.78c0,0.8-0.19,34.84-0.19,39.86", 67.5, 54.13],
    ["M41.91,80.06c1.86,0.51,4.05,0.15,5.93,0c7.18-0.56,20.17-1.96,27.64-2.6c2.05-0.18,4.27-0.21,6.46,0.19", 40.5, 77.5],
    ["M31.3,96.83c3.43,0.7,5.68,0.81,9.08,0.47c12-1.18,33.82-2.49,44.13-3.14c3.16-0.2,6.7,0.06,9.82,0.75", 21.5, 98.5],
  ],
  "生": [
    ["M31.26,25.89c0.36,1.36,0.35,2.65-0.05,3.79c-2.34,6.69-7.24,17.22-14.96,24.19", 22.75, 25.63],
    ["M31.13,40.67c2.37,0.33,4.03,0.07,5.64-0.12c9.5-1.1,25.15-4.12,35.35-5.83c2.51-0.42,4.86-0.73,7.38-0.33", 36.0, 37.28],
    ["M52.31,12.63c1.28,1.28,2.01,3.12,2.01,5.23c0,4.01,0,65.14,0,69.77", 42.5, 10.5],
    ["M29.38,64.03c2.64,0.67,5.38,0.31,8.04-0.02C49.45,62.51,62.16,61,72.5,59.86c2.38-0.26,4.99-0.76,7.38-0.23", 21.5, 66.13],
    ["M15.75,90.25c3.04,0.75,6.21,0.94,8.4,0.8C40.62,90,68.12,86.5,83.3,85.75c3.63-0.18,7.68,0,10.07,0.73", 8.5, 89.5],
  ],
};

const SVG_NS = "http://www.w3.org/2000/svg";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function el(name, attrs) {
  const node = document.createElementNS(SVG_NS, name);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  return node;
}

function buildPad(svg, char, { numbers = true } = {}) {
  svg.setAttribute("viewBox", "0 0 109 109");
  svg.append(
    el("rect", { class: "frame", x: 0.5, y: 0.5, width: 108, height: 108, rx: 6 }),
    el("line", { class: "guide", x1: 54.5, y1: 4, x2: 54.5, y2: 105 }),
    el("line", { class: "guide", x1: 4, y1: 54.5, x2: 105, y2: 54.5 }),
  );
  const strokes = KANJI[char].map(([d, nx, ny], i) => {
    const path = el("path", { class: "stroke", d });
    svg.append(path);
    let num = null;
    if (numbers) {
      num = el("text", { class: "num", x: nx, y: ny + 2 });
      num.textContent = i + 1;
      svg.append(num);
    }
    return { path, num };
  });
  return strokes;
}

function animate(strokes) {
  strokes.forEach(({ path, num }) => {
    const len = path.getTotalLength();
    path.getAnimations().forEach((a) => a.cancel());
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;
    if (num) { num.getAnimations().forEach((a) => a.cancel()); num.style.opacity = 0; }
  });
  let t = 250;
  strokes.forEach(({ path, num }) => {
    const len = path.getTotalLength();
    const dur = 120 + len * 4.5;
    path.animate(
      [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
      { duration: dur, delay: t, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" },
    );
    if (num) num.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: t, fill: "forwards" });
    t += dur + 80;
  });
}

document.querySelectorAll("[data-pad]").forEach((svg) => {
  const strokes = buildPad(svg, svg.dataset.pad, { numbers: svg.dataset.numbers !== "off" });
  const replay = document.querySelector(`[data-replay="${svg.id}"]`);
  if (replay) replay.addEventListener("click", () => animate(strokes));
  if (svg.dataset.animate !== "on" || reduceMotion) return;
  // Draw once, when the pad first comes into view (below the fold on phones).
  strokes.forEach(({ path, num }) => {
    path.style.strokeDasharray = path.style.strokeDashoffset = path.getTotalLength();
    if (num) num.style.opacity = 0;
  });
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); animate(strokes); }
  }, { threshold: 0.4 });
  io.observe(svg);
});

// ---- Daily time demo ---------------------------------------------------------
// An illustration of how a fixed budget is split, not live scheduler output.
(function budgetDemo() {
  const root = document.querySelector("[data-budget]");
  if (!root) return;
  const DUE = 120, REV_SEC = 8, NEW_SEC = 55;
  const NEW_BY_MIN = { 5: 3, 10: 5, 15: 7, 20: 9 };
  const fmt = (s) => {
    const m = Math.floor(s / 60), r = s % 60;
    return m ? (r ? `${m} min ${r} sec` : `${m} min`) : `${r} sec`;
  };
  const q = (sel) => root.querySelector(sel);

  function set(min) {
    const fresh = NEW_BY_MIN[min];
    const rev = Math.floor((min * 60 - fresh * NEW_SEC) / REV_SEC);
    const revS = rev * REV_SEC, newS = fresh * NEW_SEC;
    q("[data-total]").textContent = `${min} min`;
    q("[data-rev]").textContent = `${rev} cards`;
    q("[data-rev-time]").textContent = fmt(revS);
    q("[data-new]").textContent = `${fresh} cards`;
    q("[data-new-time]").textContent = fmt(newS);
    q("[data-wait]").textContent = `${DUE - rev} cards`;
    q(".bar .rev").style.flexBasis = `${(revS / (min * 60)) * 100}%`;
    q(".bar .new").style.flexBasis = `${(newS / (min * 60)) * 100}%`;
    root.querySelectorAll(".seg button").forEach((b) =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.min) === min)));
  }
  root.querySelectorAll(".seg button").forEach((b) =>
    b.addEventListener("click", () => set(Number(b.dataset.min))));
  set(10);
})();

// ---- Backlog dot field -------------------------------------------------------
(function queue() {
  const root = document.querySelector("[data-queue]");
  if (!root) return;
  const total = 140, picks = 40, fresh = 5;
  // Deterministic scatter: the scheduler picks by value, not by age.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const chosen = new Set();
  while (chosen.size < picks) chosen.add(Math.floor(Math.pow(rand(), 1.6) * total));
  const frag = document.createDocumentFragment();
  for (let i = 0; i < fresh; i++) { const d = document.createElement("i"); d.className = "fresh"; frag.append(d); }
  for (let i = 0; i < total; i++) {
    const d = document.createElement("i");
    if (chosen.has(i)) d.className = "pick";
    frag.append(d);
  }
  root.append(frag);
})();

document.querySelectorAll("[data-year]").forEach((n) => { n.textContent = new Date().getFullYear(); });

// ---- Share link (confirmed page) ---------------------------------------------
document.querySelectorAll("[data-share]").forEach((btn) => {
  const url = new URL(btn.dataset.share, location.href);
  url.search = "?ref=friend";
  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: "5-Minute Kanji", url: url.href });
        return;
      }
      await navigator.clipboard.writeText(url.href);
      btn.textContent = "Link copied";
    } catch {
      btn.textContent = url.href;
    }
    setTimeout(() => { btn.textContent = label; }, 2500);
  });
});
