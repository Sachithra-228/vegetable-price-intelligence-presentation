/* Slide player and interactive pieces. Plain JavaScript, no build step. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const SVGNS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs = {}, parent) => {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  };

  const stage = $("#stage");
  const slides = $$("#deck > section");
  const NOTES = window.NOTES || [];
  const enter = {};          // slide id -> function run when the slide opens
  const revealTimers = [];   // timers for the automatic point-by-point reveal
  let cur = 0;

  /* ---------- scaling ---------- */
  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  addEventListener("resize", fit);
  fit();

  /* ---------- navigation ---------- */
  const frags = (sl) => $$(".fragment", sl);

  function go(i, { allShown = false } = {}) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, k) => {
      s.classList.toggle("past", k < i);
      s.classList.remove("active");
      s.setAttribute("aria-hidden", k !== i);
    });
    const sl = slides[i];
    frags(sl).forEach((f) => f.classList.toggle("visible", allShown));
    void sl.offsetWidth;               // restart CSS arrival animations
    sl.classList.add("active");
    $$("svg", sl).forEach((svg) => { try { svg.setCurrentTime(0); svg.unpauseAnimations(); } catch (e) { /* no SMIL */ } });
    cur = i;
    revealTimers.splice(0).forEach(clearTimeout);
    if (!allShown) frags(sl).forEach((f, k) => revealTimers.push(setTimeout(() => f.classList.add("visible"), 700 + k * 650)));
    history.replaceState(null, "", "#" + (i + 1));
    updateUI();
    if (enter[sl.id]) enter[sl.id](sl);
    startTimer();
  }
  /* points appear by themselves; a key press first finishes the reveal, then moves on */
  function next() {
    const hidden = frags(slides[cur]).filter((f) => !f.classList.contains("visible"));
    if (hidden.length) { revealTimers.splice(0).forEach(clearTimeout); hidden.forEach((f) => f.classList.add("visible")); return; }
    if (cur < slides.length - 1) go(cur + 1);
  }
  function prev() {
    if (cur > 0) go(cur - 1, { allShown: true });
  }

  /* ---------- toolbar, progress, notes ---------- */
  const bar = $("#bar"), notes = $("#notes"), overview = $("#overview");
  function updateUI() {
    const n = NOTES[cur] || {};
    $("#count").textContent = `${cur + 1} / ${slides.length}`;
    $("#progress i").style.width = `${((cur + 1) / slides.length) * 100}%`;
    $("#progress i").style.background = n.color || "#E8793A";
    $("#who i").style.background = n.color || "#E8793A";
    $("#who b").textContent = n.name || "";
    if (!notes.hidden) fillNotes();
    $$(".thumb", overview).forEach((t, k) => t.classList.toggle("cur", k === cur));
  }
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function fillNotes() {
    const n = NOTES[cur];
    if (!n) return;
    $(".nt", notes).innerHTML = `${cur + 1}. ${esc(n.title)}<small>${esc(n.name)} · about ${n.time}</small>`;
    $(".nb", notes).style.setProperty("--c", n.color);
    $(".nb", notes).innerHTML = n.say.map((p) => `<p>${esc(p)}</p>`).join("") +
      (n.ask ? `<div class="ask"><b>IF ASKED</b><strong>${esc(n.ask[0])}</strong><br>${esc(n.ask[1])}</div>` : "");
  }
  function toggleNotes(force) {
    notes.hidden = force === undefined ? !notes.hidden : !force;
    $("#notesBtn").classList.toggle("on", !notes.hidden);
    if (!notes.hidden) fillNotes();
  }

  function buildOverview() {
    const grid = $(".grid", overview);
    if (grid.children.length) return;
    slides.forEach((sl, k) => {
      const t = document.createElement("div");
      t.className = "thumb";
      t.innerHTML = `<div class="frame"></div><div class="cap"><span>${k + 1}. ${esc(sl.dataset.title || sl.id)}</span><i>${esc((NOTES[k] || {}).name || "")}</i></div>`;
      const clone = sl.cloneNode(true);
      clone.removeAttribute("id");
      $$("[id]", clone).forEach((e) => e.removeAttribute("id"));
      $$(".fragment", clone).forEach((f) => f.classList.add("visible"));
      clone.classList.add("active");
      $(".frame", t).appendChild(clone);
      t.addEventListener("click", () => { toggleOverview(false); go(k); });
      grid.appendChild(t);
    });
  }
  function sizeThumbs() {
    $$(".thumb .frame", overview).forEach((f) => {
      const sec = f.firstElementChild;
      if (sec) sec.style.transform = `scale(${f.clientWidth / 1920})`;
    });
  }
  function toggleOverview(force) {
    overview.hidden = force === undefined ? !overview.hidden : !force;
    $("#gridBtn").classList.toggle("on", !overview.hidden);
    if (!overview.hidden) { buildOverview(); requestAnimationFrame(sizeThumbs); updateUI(); }
  }
  addEventListener("resize", () => { if (!overview.hidden) sizeThumbs(); });

  function toggleFull() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  /* timer starts at the first move */
  let t0 = null, timerId = null;
  function startTimer() {
    if (t0 !== null || cur === 0) return;
    t0 = Date.now();
    timerId = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      $("#timerBtn").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    }, 500);
  }
  $("#timerBtn").addEventListener("click", () => { clearInterval(timerId); t0 = null; $("#timerBtn").textContent = "00:00"; });

  $("#prevBtn").addEventListener("click", prev);
  $("#nextBtn").addEventListener("click", next);
  $("#notesBtn").addEventListener("click", () => toggleNotes());
  $("#notesClose").addEventListener("click", () => toggleNotes(false));
  $("#gridBtn").addEventListener("click", () => toggleOverview());
  $("#fsBtn").addEventListener("click", toggleFull);

  addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select")) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (!overview.hidden && k === "Escape") return toggleOverview(false);
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
    else if (k === "Home") go(0);
    else if (k === "End") go(slides.length - 1);
    else if (k === "n" || k === "N") toggleNotes();
    else if (k === "o" || k === "O") toggleOverview();
    else if (k === "f" || k === "F") toggleFull();
    else if (k === "Escape") toggleNotes(false);
    hintGone();
  });

  /* swipe on touch screens */
  let sx = null;
  stage.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 60) (dx < 0 ? next : prev)();
    sx = null;
  });

  /* hide the toolbar when the mouse rests */
  let idle;
  function wake() {
    bar.classList.remove("hide");
    clearTimeout(idle);
    idle = setTimeout(() => { if (!bar.matches(":hover")) bar.classList.add("hide"); }, 2600);
  }
  addEventListener("mousemove", wake);
  wake();
  const hint = $("#hint");
  function hintGone() { hint.classList.add("gone"); }
  setTimeout(hintGone, 6000);

  /* ---------- slide 3: real WFP price chart ---------- */
  const MONTHS = ["2023-06", "2023-07", "2023-08", "2023-09", "2023-10", "2023-11", "2023-12", "2024-01", "2024-02",
    "2024-03", "2024-04", "2024-05", "2024-06", "2024-07", "2024-08", "2024-09", "2024-10", "2024-11",
    "2024-12", "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06", "2025-07", "2025-08", "2025-09"];
  const SERIES = [
    { name: "Carrot", color: "#B8481A", on: true, v: [465, 537, 497, 315, 313, 411, 555, 1299, 782, 460, 359, 280, 430, 538, 374, 300, 207, 216, 312, 375, 802, 812, 576, 943, 648, 455, 509, 363] },
    { name: "Tomato", color: "#2F5FB3", on: true, v: [330, 450, 248, 205, 219, 319, 672, 676, 849, 391, 181, 191, 488, 450, 301, 270, 347, 335, 459, 411, 278, 318, 613, 887, 510, 190, 211, 242] },
    { name: "Cabbage", color: "#2B7A52", on: false, v: [368, 300, 274, 204, 221, 335, 505, 683, 580, 487, 280, 221, 295, 378, 362, 321, 253, 211, 305, 266, 402, 388, 424, 525, 485, 361, 307, 288] },
    { name: "Pumpkin", color: "#7146A8", on: false, v: [167, 190, 180, 141, 127, 150, 225, 238, 334, 302, 201, 158, 211, 263, 214, 153, 174, 192, 238, 230, 224, 230, 282, 266, 222, 185, 139, 120] },
  ];
  const MNAME = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthLabel = (m) => `${MNAME[+m.slice(5) - 1]} ${m.slice(0, 4)}`;

  const chart = $("#priceChart");
  if (chart) {
    const W = 1100, H = 480, L = 80, R = 990, T = 60, B = 420, YMAX = 1400;
    const X = (i) => L + (i * (R - L)) / (MONTHS.length - 1);
    const Y = (v) => B - (v / YMAX) * (B - T);
    const svg = svgEl("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, "aria-label": "Monthly median retail price of carrot, tomato, cabbage and pumpkin in Sri Lanka, June 2023 to September 2025 (WFP data)." }, chart);
    const txt = (x, y, s, a = {}) => { const t = svgEl("text", { x, y, "font-size": 24, fill: "#4F5B53", "font-family": "Inter, Arial, sans-serif", ...a }, svg); t.textContent = s; return t; };
    [0, 500, 1000].forEach((v) => {
      svgEl("path", { d: `M${L} ${Y(v)} H${R}`, stroke: v ? "#DDD8CA" : "#B9B3A3", "stroke-width": 2, "stroke-dasharray": v ? "6 8" : "" }, svg);
      txt(L - 12, Y(v) + 8, v ? v.toLocaleString("en") : "Rs 0", { "text-anchor": "end" });
    });
    ["2023-06", "2024-01", "2025-01", "2025-09"].forEach((m) => txt(X(MONTHS.indexOf(m)), B + 38, monthLabel(m), { "text-anchor": "middle" }));
    const lines = SERIES.map((s) => {
      const p = svgEl("path", { d: "M" + s.v.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(" L"), fill: "none", stroke: s.color, "stroke-width": s.name === "Carrot" ? 7 : 5, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
      p.style.transition = "opacity .3s ease";
      return p;
    });
    const ann = svgEl("g", {}, svg);
    svgEl("circle", { cx: X(7), cy: Y(1299), r: 12, fill: "#B8481A" }, ann);
    svgEl("circle", { cx: X(16), cy: Y(207), r: 12, fill: "#B8481A" }, ann);
    const a1 = svgEl("text", { x: X(7) + 20, y: Y(1299) + 8, "font-size": 28, "font-weight": 700, fill: "#13201A", "font-family": "Inter, Arial, sans-serif" }, ann); a1.textContent = "Rs 1,299 / kg · Jan 2024";
    const a2 = svgEl("text", { x: X(16) + 20, y: Y(207) + 34, "font-size": 28, "font-weight": 700, fill: "#13201A", "font-family": "Inter, Arial, sans-serif" }, ann); a2.textContent = "Rs 207 / kg · Oct 2024";
    ann.style.transition = "opacity .3s ease";
    const cross = svgEl("path", { d: "", stroke: "#13201A", "stroke-width": 2, "stroke-dasharray": "4 6", opacity: 0 }, svg);
    const dots = SERIES.map((s) => svgEl("circle", { r: 9, fill: s.color, stroke: "#F7F5EE", "stroke-width": 3, opacity: 0 }, svg));
    const hit = svgEl("rect", { x: L - 20, y: T - 20, width: R - L + 40, height: B - T + 40, fill: "transparent" }, svg);

    const chips = document.createElement("div");
    chips.className = "chips";
    SERIES.forEach((s, k) => {
      const b = document.createElement("button");
      b.className = "chip-btn" + (s.on ? " on" : "");
      b.style.setProperty("--c", s.color);
      b.textContent = s.name;
      b.addEventListener("click", () => { s.on = !s.on; b.classList.toggle("on", s.on); paint(); });
      chips.appendChild(b);
    });
    chart.appendChild(chips);
    const tip = document.createElement("div");
    tip.className = "tip";
    chart.appendChild(tip);

    function paint() {
      lines.forEach((p, k) => (p.style.opacity = SERIES[k].on ? 1 : 0));
      ann.style.opacity = SERIES[0].on ? 1 : 0;
    }
    function draw() {
      lines.forEach((p) => {
        const len = p.getTotalLength();
        p.style.transition = "none";
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
        void p.getBoundingClientRect();
        p.style.transition = "stroke-dashoffset 2.2s cubic-bezier(.3,.6,.2,1) .3s, opacity .3s ease";
        p.style.strokeDashoffset = 0;
      });
    }
    function toLocal(e) {
      const r = svg.getBoundingClientRect();
      return (e.clientX - r.left) * (W / r.width);
    }
    hit.addEventListener("mousemove", (e) => {
      const i = Math.max(0, Math.min(MONTHS.length - 1, Math.round(((toLocal(e) - L) / (R - L)) * (MONTHS.length - 1))));
      cross.setAttribute("d", `M${X(i)} ${T - 20} V${B}`);
      cross.setAttribute("opacity", 1);
      let top = B;
      SERIES.forEach((s, k) => {
        dots[k].setAttribute("cx", X(i)); dots[k].setAttribute("cy", Y(s.v[i]));
        dots[k].setAttribute("opacity", s.on ? 1 : 0);
        if (s.on) top = Math.min(top, Y(s.v[i]));
      });
      tip.innerHTML = `<b>${monthLabel(MONTHS[i])}</b>` + SERIES.filter((s) => s.on).map((s) => `<div><i style="background:${s.color}"></i>${s.name}: Rs ${s.v[MONTHS.indexOf(MONTHS[i])].toLocaleString("en")}</div>`).join("");
      const tx = X(i) > W / 2 ? X(i) - 24 - tip.offsetWidth : X(i) + 24;
      tip.style.left = `${tx}px`;
      tip.style.top = `${Math.max(0, Math.min(H - tip.offsetHeight, top - 40))}px`;
      tip.style.opacity = 1;
    });
    hit.addEventListener("mouseleave", () => {
      tip.style.opacity = 0; cross.setAttribute("opacity", 0); dots.forEach((d) => d.setAttribute("opacity", 0));
    });
    paint();
    enter.problem = draw;
  }

  /* ---------- slide 6: system boxes ---------- */
  const sysText = $("#sysText"), sysTag = $("#sysTag");
  if (sysText) {
    const base = [sysTag.textContent, sysText.textContent];
    const show = (tag, text) => { sysTag.textContent = tag; sysText.textContent = text; };
    $$(".sys").forEach((c) => {
      const on = () => { $$(".sys").forEach((x) => x.classList.toggle("lit", x === c)); show(c.dataset.name.toUpperCase(), c.dataset.info); };
      c.addEventListener("mouseenter", on);
      c.addEventListener("focus", on);
      c.addEventListener("click", on);
    });
    $(".sys").parentElement.addEventListener("mouseleave", () => { $$(".sys").forEach((x) => x.classList.remove("lit")); show(...base); });
  }

  /* ---------- slide 7: data outage ---------- */
  $$(".outage tr").slice(1).forEach((tr) => tr.addEventListener("click", () => tr.classList.toggle("down")));
  enter.data = (sl) => $$(".outage tr.down", sl).forEach((tr) => tr.classList.remove("down"));

  /* ---------- slide 9: C1 bands ---------- */
  $$(".tg[data-band]").forEach((b) => b.addEventListener("click", () => {
    b.classList.toggle("on");
    $(`.band-${b.dataset.band}`).classList.toggle("band-off", !b.classList.contains("on"));
  }));
  $$('[data-replay="c1"]').forEach((b) => b.addEventListener("click", () => {
    const svg = b.closest("section").querySelector("svg");
    try { svg.setCurrentTime(0); } catch (e) { /* no SMIL */ }
  }));

  /* ---------- slide 11: C2 event extraction ---------- */
  const typeTimers = [];
  function runExtract(sl) {
    typeTimers.splice(0).forEach(clearTimeout);
    const fields = $$(".typed", sl);
    const score = $(".score-line", sl);
    fields.forEach((f) => { f.dataset.text = f.dataset.text || f.textContent; f.textContent = ""; f.classList.remove("typing"); });
    score.classList.add("wait");
    let t = 900;
    fields.forEach((f) => {
      const word = f.dataset.text;
      typeTimers.push(setTimeout(() => f.classList.add("typing"), t));
      [...word].forEach((ch, k) => typeTimers.push(setTimeout(() => { f.textContent = word.slice(0, k + 1); }, t + 60 * (k + 1))));
      t += 60 * word.length + 250;
      typeTimers.push(setTimeout(() => f.classList.remove("typing"), t));
    });
    typeTimers.push(setTimeout(() => score.classList.remove("wait"), t + 200));
  }
  enter["c2-method"] = runExtract;
  $$('[data-replay="c2"]').forEach((b) => b.addEventListener("click", () => runExtract(b.closest("section"))));

  /* ---------- slide 13: C3 loss widget ---------- */
  const lw = $("#lossWidget");
  if (lw) {
    const MU = 165, SD = 35, LO = 40, HI = 300, W = 760, H = 290, L = 20, R = 740, B = 240, T = 20;
    const X = (p) => L + ((p - LO) / (HI - LO)) * (R - L);
    const pdf = (p) => Math.exp(-0.5 * ((p - MU) / SD) ** 2);
    const Y = (d) => B - d * (B - T);
    const erf = (x) => { // Abramowitz-Stegun 7.1.26
      const s = Math.sign(x); x = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * x);
      const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
      return s * y;
    };
    const cdf = (p) => 0.5 * (1 + erf((p - MU) / (SD * Math.SQRT2)));
    lw.innerHTML = `<p class="ttl">Try it: harvest price for one crop (illustration)</p>
      <div class="ctl"><label><span>Cost of cultivation</span><b id="costVal">Rs 120</b></label>
      <input id="costIn" type="range" min="70" max="240" step="5" value="120" aria-label="Cost of cultivation in rupees per kg">
      <div class="alpha"><span>Farmer’s limit α:</span><button data-a="0.05">5%</button><button data-a="0.10" class="on">10%</button><button data-a="0.20">20%</button></div></div>
      <div class="out"><span>P(loss) = <b id="pVal">10%</b></span><span id="verdict" class="verdict-badge yes">Advise ✓</span></div>`;
    const svg = svgEl("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, "aria-label": "Bell curve of the expected harvest price. The shaded area left of the cost line is the chance of a loss." });
    lw.insertBefore(svg, lw.querySelector(".ctl"));
    const pts = [];
    for (let p = LO; p <= HI; p += 2) pts.push([X(p), Y(pdf(p))]);
    const shade = svgEl("path", { fill: "#B8481A", opacity: 0.85 }, svg);
    svgEl("path", { d: "M" + pts.map((q) => q.join(" ")).join(" L"), fill: "none", stroke: "#13201A", "stroke-width": 5 }, svg);
    svgEl("path", { d: `M${L} ${B} H${R}`, stroke: "#7A7F78", "stroke-width": 2 }, svg);
    const line = svgEl("path", { stroke: "#B8481A", "stroke-width": 4, "stroke-dasharray": "8 6" }, svg);
    const lab = svgEl("text", { "font-size": 24, "font-weight": 700, fill: "#B8481A", "font-family": "Inter, Arial, sans-serif", y: T + 44 }, svg);
    const ax = svgEl("text", { x: (L + R) / 2, y: B + 38, "font-size": 24, fill: "#4F5B53", "text-anchor": "middle", "font-family": "Inter, Arial, sans-serif" }, svg);
    ax.textContent = "Harvest price (Rs / kg) →";
    let alpha = 0.1;
    function update() {
      const c = +$("#costIn").value;
      const xs = X(c);
      const under = pts.filter((q) => q[0] <= xs);
      shade.setAttribute("d", under.length ? `M${L} ${B} L` + under.map((q) => q.join(" ")).join(" L") + ` L${xs} ${Y(pdf(c))} L${xs} ${B} Z` : "");
      line.setAttribute("d", `M${xs} ${T} V${B}`);
      lab.textContent = `Cost: Rs ${c}`;
      const right = xs > W * 0.62;
      lab.setAttribute("x", right ? xs - 12 : xs + 12);
      lab.setAttribute("text-anchor", right ? "end" : "start");
      const p = cdf(c);
      $("#costVal").textContent = `Rs ${c}`;
      $("#pVal").textContent = `${(p * 100).toFixed(p < 0.1 ? 1 : 0)}%`;
      const ok = p <= alpha + 1e-9;
      const v = $("#verdict");
      v.className = "verdict-badge " + (ok ? "yes" : "no");
      v.textContent = ok ? "Advise ✓" : "Don’t advise ✗";
    }
    $("#costIn").addEventListener("input", update);
    $$(".alpha button", lw).forEach((b) => b.addEventListener("click", () => {
      alpha = +b.dataset.a;
      $$(".alpha button", lw).forEach((x) => x.classList.toggle("on", x === b));
      update();
    }));
    update();
  }

  /* ---------- slide 15: C4 claim check ---------- */
  const checkTimers = [];
  function runCheck(sl) {
    checkTimers.splice(0).forEach(clearTimeout);
    const d = $(".draft", sl), r = $(".repaired", sl);
    d.classList.remove("flagged");
    r.classList.add("wait");
    checkTimers.push(setTimeout(() => d.classList.add("flagged"), 1500));
    checkTimers.push(setTimeout(() => r.classList.remove("wait"), 2700));
  }
  enter["c4-method"] = runCheck;
  $$('[data-replay="c4"]').forEach((b) => b.addEventListener("click", () => runCheck(b.closest("section"))));

  /* ---------- start ---------- */
  addEventListener("hashchange", () => {
    const n = parseInt(location.hash.slice(1), 10);
    if (Number.isFinite(n) && n - 1 !== cur) go(n - 1);
  });
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0);
})();
