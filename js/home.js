/* Home page: price hills, loading screen, the four small demos, languages and milestones. */
(() => {
  const P = window.PROJECT, C = P.components, W = window.WFP, { $, $$, code, picker } = window.SITE;
  const root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = (t) => 1 - Math.pow(1 - t, 3), mix = (a, b, t) => a + (b - a) * t;
  const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const label = (i) => `${M[+W.months[i].slice(5) - 1]} ${W.months[i].slice(0, 4)}`;
  const N = W.months.length, GAP = 3, LAST = N - 1 - GAP, START = W.months.indexOf("2024-01");
  const rs = (v) => `Rs ${v.toLocaleString("en")}`;

  /* ================= hero: every hill is a real price history ================= */
  const hero = $("#hero"), cv = $("#hills"), ctx = cv.getContext("2d"), range = $("#when"), tagP = $("#tagP"), tagH = $("#tagH");
  range.max = LAST;
  let w = 0, h = 0, L = 0, R = 0, fit = 1, month = START, front = 0, rise = 1, sway = 0;

  /* smooth curve that passes through every real value and never overshoots */
  function smooth(v) {
    const d = v.slice(1).map((y, k) => y - v[k]);
    const m = v.map((_, k) => (k === 0 ? d[0] : k === v.length - 1 ? d[k - 1] : d[k - 1] * d[k] <= 0 ? 0 : (2 * d[k - 1] * d[k]) / (d[k - 1] + d[k])));
    return (x) => {
      if (x <= 0) return v[0];
      if (x >= v.length - 1) return v[v.length - 1];
      const k = Math.floor(x), t = x - k, t2 = t * t, t3 = t2 * t;
      return v[k] * (2 * t3 - 3 * t2 + 1) + m[k] * (t3 - 2 * t2 + t) + v[k + 1] * (3 * t2 - 2 * t3) + m[k + 1] * (t3 - t2);
    };
  }
  /* places from far to near: base line, height (share of the scene), colour, bands */
  const SPOT = [
    { b: .70, a: .20, c: [205, 211, 184] }, { b: .78, a: .19, c: [160, 184, 146] },
    { b: .87, a: .18, c: [104, 142, 104] }, { b: 1, a: .40, c: [44, 88, 60] },
  ];
  const hills = W.series.map((s) => ({ s, f: smooth(s.v), max: Math.max(...s.v), at: null, from: null, to: null }));
  const seat = () => { const far = hills.filter((_, k) => k !== front); return new Map([...far.map((x, k) => [x, SPOT[k]]), [hills[front], SPOT[3]]]); };
  seat().forEach((spot, x) => { x.at = { ...spot }; });

  const X = (k) => L + (k / (N - 1)) * (R - L);
  const floor = () => h - (w < 760 ? 112 : 72);
  const scene = () => (w < 760 ? 330 : h * .92) * fit;
  const baseY = (at) => floor() - (1 - at.b) * scene() * .82;
  const ridge = (x, k) => baseY(x.at) - (x.f(k) / x.max) * x.at.a * scene();

  function size() {
    const r = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height; L = w < 760 ? 18 : 30; R = w - L; fit = 1;
    /* on a wide screen the highest peak, with its label, stays below the buttons */
    if (w >= 760) fit = Math.max(.5, Math.min(1, (floor() - ($(".cta").getBoundingClientRect().bottom - r.top) - 78) / (scene() * SPOT[3].a)));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    range.style.width = `${X(LAST) - L + 24}px`; range.style.marginLeft = `${L - 12}px`;
    paint();
  }
  function paint() {
    if (!w) return;
    ctx.clearRect(0, 0, w, h);
    const step = 5;
    [...hills].sort((a, b) => a.at.b - b.at.b).forEach((x) => {
      const near = (x.at.a - .18) / .22, isFront = x === hills[front], lift = isFront ? 0 : (1 - rise) * h * .3, dx = isFront ? 0 : sway * (1.25 - x.at.b) * 26;
      const yb = baseY(x.at), bands = Math.round(mix(6, 11, Math.max(0, near))), pts = [];
      for (let px = -20; px <= w + 20; px += step) pts.push([px, ridge(x, ((px - dx - L) / (R - L)) * (N - 1))]);
      ctx.globalAlpha = isFront ? rise : Math.min(1, rise * 1.4);
      for (let n = 0; n < bands; n++) {
        const k = Math.pow(1 - n / bands, 1.15), y = (p) => yb - (yb - p[1]) * k + lift;
        const soil = n % 4 === 2 ? .55 * Math.max(.25, near) : 0, tone = (n % 2 ? 9 : -4) - n * 1.6;
        const col = x.at.c.map((v, q) => Math.round(mix(v + tone, [150, 92, 58][q], soil)));
        ctx.beginPath(); pts.forEach((p, q) => (q ? ctx.lineTo(p[0], y(p)) : ctx.moveTo(p[0], y(p))));
        ctx.lineTo(w + 20, h + 20); ctx.lineTo(-20, h + 20); ctx.closePath();
        ctx.fillStyle = `rgb(${col})`; ctx.fill();
        if (n) { ctx.strokeStyle = `rgba(20,38,28,${.10 + .16 * Math.max(0, near)})`; ctx.lineWidth = 1; ctx.stroke(); }
        if (near > .5 && n < bands - 1) { /* rows of plants along each terrace */
          const k2 = Math.pow(1 - (n + .5) / bands, 1.15);
          ctx.beginPath(); pts.forEach((p, q) => { const yy = yb - (yb - p[1]) * k2; q ? ctx.lineTo(p[0], yy) : ctx.moveTo(p[0], yy); });
          ctx.setLineDash([2, 6]); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(190,216,160,.42)"; ctx.stroke(); ctx.setLineDash([]);
        }
      }
      ctx.globalAlpha = 1;
      if (!isFront) return;
      /* the growing months, then the price line and its two points */
      const a = X(month), b = X(month + GAP);
      if (rise > .02) {
        ctx.globalAlpha = rise;
        ctx.beginPath(); ctx.moveTo(a, floor());
        for (let px = a; px <= b; px += 3) ctx.lineTo(px, ridge(x, ((px - L) / (R - L)) * (N - 1)));
        ctx.lineTo(b, ridge(x, month + GAP)); ctx.lineTo(b, floor()); ctx.closePath(); ctx.fillStyle = "rgba(232,121,58,.42)"; ctx.fill(); ctx.globalAlpha = 1;
      }
      ctx.beginPath(); pts.forEach((p, q) => (q ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.strokeStyle = "#13201A"; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke();
      if (rise > .02) [[a, month, "#13201A"], [b, month + GAP, "#B8481A"]].forEach(([px, k, c]) => {
        ctx.beginPath(); ctx.arc(px, ridge(x, k), 8, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#F7F5EE"; ctx.stroke();
      });
    });
    tags();
  }
  function tags() {
    const x = hills[front], m = Math.round(month), pw = tagP.offsetWidth, hw = tagH.offsetWidth, th = tagP.offsetHeight, g = 16;
    const cl = (v, tw) => Math.max(8, Math.min(w - tw - 8, v));
    let ax = cl(X(month) - pw - 2, pw), ay = ridge(x, month) - th - g, bx = cl(X(month + GAP) + 2, hw), by = ridge(x, month + GAP) - th - g;
    if (ax + pw + 4 > bx && Math.abs(ay - by) < th + 4) { if (ay < by) ay = by - th - 6; else by = ay - th - 6; }
    tagP.style.transform = `translate(${ax}px,${ay}px)`; tagH.style.transform = `translate(${bx}px,${by}px)`;
    if (tagP.dataset.k === `${front}-${m}`) return;
    tagP.dataset.k = `${front}-${m}`;
    const a = x.s.v[m], b = x.s.v[m + GAP], pc = Math.round((Math.abs(b - a) / a) * 100), name = x.s.name.toLowerCase();
    tagP.innerHTML = `<small>Plant, ${label(m)}</small>${rs(a)}`; tagH.innerHTML = `<small>Harvest, ${label(m + GAP)}</small>${rs(b)}`;
    $("#chg").textContent = pc ? `${pc}% ${b < a ? "less" : "more"}` : "No change"; $("#chg").classList.toggle("up", b >= a);
    $("#chgText").textContent = `Plant ${name} in ${label(m)} at ${rs(a)} per kg, and by ${label(m + GAP)} the price is ${rs(b)}.`;
    range.value = m; range.setAttribute("aria-valuetext", `Plant in ${label(m)}, ${rs(a)}. Harvest in ${label(m + GAP)}, ${rs(b)}.`);
  }

  /* one animation at a time per name */
  const runs = {};
  function run(name, ms, step, done) {
    cancelAnimationFrame(runs[name]);
    if (still || ms === 0) { step(1); done && done(); return; }
    const t0 = performance.now();
    const f = (now) => { const t = Math.min(1, Math.max(0, (now - t0) / ms)); step(t); if (t < 1) runs[name] = requestAnimationFrame(f); else done && done(); };
    runs[name] = requestAnimationFrame(f);
  }
  function toMonth(m, ms = 260) {
    m = Math.max(0, Math.min(LAST, m));
    if (toMonth.goal === m) return;
    toMonth.goal = m; const a = month;
    run("month", ms, (t) => { month = mix(a, m, ease(t)); paint(); });
  }
  toMonth.goal = START;
  let ready = false;
  picker($("#crops"), W.series.map((s, k) => [String(k), s.name]), "0", (v) => {
    front = +v; seat().forEach((spot, x) => { x.from = { ...x.at }; x.to = spot; });
    run("crop", ready ? 650 : 0, (t) => {
      const e = ease(t);
      hills.forEach((x) => { x.at = { b: mix(x.from.b, x.to.b, e), a: mix(x.from.a, x.to.a, e), c: x.from.c.map((c, q) => mix(c, x.to.c[q], e)) }; });
      paint();
    });
  });
  range.addEventListener("input", () => toMonth(+range.value));
  const monthAt = (e) => Math.round(((e.clientX - cv.getBoundingClientRect().left - L) / (R - L)) * (N - 1) - GAP / 2);
  cv.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") { sway = 0.5 - e.clientX / w; }
    if (e.pointerType === "mouse" ? e.offsetY > h * .46 : e.buttons) toMonth(monthAt(e)); else paint();
  });
  cv.addEventListener("pointerdown", (e) => { if (e.offsetY > h * .4) toMonth(monthAt(e)); });
  cv.addEventListener("pointerleave", () => { const a = sway; run("sway", 500, (t) => { sway = mix(a, 0, ease(t)); paint(); }); });
  new ResizeObserver(size).observe(hero); size(); document.fonts?.addEventListener("loadingdone", size);
  ready = true;

  /* ================= loading screen: the price line draws, then the hills rise under it ================= */
  if (root.classList.contains("intro") && scrollY < 40) {
    const box = $("#loader"), svg = $("svg", box), when = $(".lm b", box);
    rise = 0; month = 0; paint();
    const off = cv.getBoundingClientRect().top;
    let d = ""; for (let px = -20; px <= w + 20; px += 5) d += `${d ? "L" : "M"}${px} ${(ridge(hills[front], ((px - L) / (R - L)) * (N - 1)) + off).toFixed(1)}`;
    svg.innerHTML = `<path d="${d}" fill="none" stroke="#13201A" stroke-width="3" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
    const path = $("path", svg); let drawn = false, fonts = false;
    const go = () => {
      if (!drawn || !fonts) return;
      root.classList.add("lift"); box.classList.add("off");
      run("rise", 1000, (t) => { rise = ease(t); paint(); });
      toMonth.goal = -1; toMonth(START, 1300);
      setTimeout(() => root.classList.remove("intro", "lift"), 1300);
    };
    run("draw", 1500, (t) => { path.setAttribute("stroke-dashoffset", 1 - t); when.textContent = label(Math.round(t * (N - 1))); }, () => { drawn = true; go(); });
    const sheet = $("#fonts"), css = sheet.media === "all" ? Promise.resolve() : new Promise((r) => sheet.addEventListener("load", r));
    /* wait for the fonts, but never longer than 2.2 seconds */
    Promise.race([css.then(() => document.fonts?.ready), new Promise((r) => setTimeout(r, 2200))]).then(() => { fonts = true; go(); });
  } else root.classList.remove("intro");

  /* ================= the four parts ================= */
  const DEMO = {
    C2: `<div class="clip"><p lang="si"><mark data-f="1">නුවරඑළියේ</mark> <mark data-f="0">ගංවතුර</mark>, <mark data-f="2">එළවළු වගාවන්ට</mark> <mark data-f="3">හානි</mark></p><small>“Floods in Nuwara Eliya damage vegetable crops”</small></div>
      <div class="fields">${[["Event", "Flood"], ["Region", "Nuwara Eliya"], ["Crops", "Vegetables"], ["Severity", "High"]].map(([a, b], k) => `<button data-f="${k}"><small>${a}</small><b>${b}</b></button>`).join("")}</div>
      <div class="meter"><span>Shock index</span><div><i></i></div></div><div><button class="pick" data-again>Read it again</button></div>`,
    C1: `<div class="band"><svg viewBox="0 0 560 300" role="img" aria-label="Example price range around a flood"></svg></div><div class="picks" role="group" aria-label="When the range widens"></div><p class="res" aria-live="polite"></p>`,
    C3: `<div class="plots" aria-hidden="true">${"<i></i>".repeat(100)}</div><div class="legend"></div>
      <div class="supply"><i></i><em style="left:45%">What the market can sell</em></div>
      <div class="ctl"><div class="how" role="group" aria-label="Kind of advice"></div><div><span>Farmers who follow it</span><div class="picks up" role="group" aria-label="Farmers who follow the advice"></div></div></div><p class="res" aria-live="polite"></p>`,
    C4: `<div class="picks" role="group" aria-label="Language of the question"></div><div class="chat" aria-live="polite"></div>`,
  };
  const TITLE = { C2: "It reads the news", C1: "It widens the price range early", C3: "It stops everyone planting the same crop", C4: "It checks every figure before answering" };
  $("#stack").innerHTML = P.flow.map((id, i) => `<article class="part ${id}" id="part-${id}" style="--i:${i}"><div class="txt"><div>${code(id)}</div><h3>${TITLE[id]}</h3><p>${C[id].plain}</p><p lang="si">${C[id].si}</p>
    <p class="who"><b>${C[id].member}</b>Judged by: ${C[id].metric}<br><a href="data.html?c=${id}#tree">See its datasets</a></p></div><div class="demo">${DEMO[id]}</div></article>`).join("");
  /* the cards slide over each other, so bring a covered card back when the keyboard reaches it */
  $("#stack").addEventListener("focusin", (e) => {
    const part = e.target.closest(".part"), next = part.nextElementSibling;
    if (!e.target.matches(":focus-visible") || !next || getComputedStyle(part).position !== "sticky") return;
    if (next.getBoundingClientRect().top > e.target.getBoundingClientRect().bottom + 4) return;
    const i = [...part.parentNode.children].indexOf(part), top = $("#stack").getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + i * (part.offsetHeight + 26) - 82 - i * 12, behavior: "instant" });
  });
  /* runs a demo the first time it is seen */
  const seen = (el, fn) => { const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: .45 }); o.observe(el); };
  const later = () => { const t = []; return (steps) => { t.splice(0).forEach(clearTimeout); steps.forEach(([ms, fn]) => (still ? fn() : t.push(setTimeout(fn, ms)))); }; };

  { /* C2 */
    const box = $("#part-C2 .demo"), marks = $$("mark", box), fields = $$(".fields button", box), bar = $(".meter i", box), plan = later();
    const read = () => {
      marks.forEach((m) => m.classList.remove("on")); fields.forEach((f) => f.classList.remove("in", "lit")); bar.style.width = "12%";
      plan([...fields.map((f, k) => [450 + k * 520, () => { marks.forEach((m) => m.classList.toggle("on", still || m.dataset.f === f.dataset.f)); f.classList.add("in"); }]),
        [2700, () => { marks.forEach((m) => m.classList.add("on")); bar.style.width = "82%"; }]]);
    };
    const lit = (k) => { fields.forEach((f) => f.classList.toggle("lit", f.dataset.f === k)); marks.forEach((m) => m.classList.toggle("on", k == null || m.dataset.f === k)); };
    [...fields, ...marks].forEach((n) => { n.addEventListener("pointerenter", () => fields[3].classList.contains("in") && lit(n.dataset.f)); n.addEventListener("pointerleave", () => fields[3].classList.contains("in") && lit(null)); });
    fields.forEach((f) => { f.addEventListener("focus", () => lit(f.dataset.f)); f.addEventListener("click", () => lit(f.dataset.f)); });
    $("[data-again]", box).addEventListener("click", read); seen(box, read);
  }
  { /* C1: illustration */
    const box = $("#part-C1 .demo"), svg = $("svg", box), res = $(".res", box), K = 22, T = 11;
    const price = [50, 53, 49, 52, 55, 51, 54, 50, 53, 56, 53, 58, 84, 106, 122, 118, 108, 97, 90, 84, 80, 77, 74];
    const mid = price.map((_, k) => (k <= T ? 52.5 : 52.5 + 30 * Math.min(1, (k - T) / 5)));
    const half = { early: price.map((_, k) => (k < T ? 9 : k === T ? 16 : Math.min(55, 38 + (k - T) * 6) - Math.max(0, k - T - 5) * 4)), late: price.map((_, k) => (k <= T + 3 ? 9 : Math.min(46, 9 + (k - T - 3) * 14) - Math.max(0, k - T - 7) * 4)) };
    const x = (k) => 18 + (k / K) * 524, y = (v) => 262 - v * 1.6;
    let cur = half.late.slice();
    const draw = () => {
      const fs = svg.clientWidth < 420 ? 25 : 17;
      const up = cur.map((q, k) => `${x(k)},${y(mid[k] + q)}`), dn = cur.map((q, k) => `${x(k)},${y(mid[k] - q)}`).reverse();
      svg.innerHTML = `<polygon points="${[...up, ...dn].join(" ")}" fill="#2F5FB3" opacity=".28"/><line x1="${x(T)}" x2="${x(T)}" y1="34" y2="262" stroke="#13201A" stroke-width="2" stroke-dasharray="5 5"/>
        <text x="${x(T) - 10}" y="46" text-anchor="end" font-size="${fs}" font-weight="600" fill="#13201A">News reports a flood</text><line x1="18" x2="542" y1="262" y2="262" stroke="#13201A" stroke-width="2"/><text x="18" y="${264 + fs}" font-size="${fs}" fill="#4F5B53">Weeks</text>
        <polyline points="${price.map((v, k) => `${x(k)},${y(v)}`).join(" ")}" fill="none" stroke="#13201A" stroke-width="2.5"/>` +
        price.map((v, k) => { const miss = Math.abs(v - mid[k]) > cur[k]; return `<circle cx="${x(k)}" cy="${y(v)}" r="${miss ? 7 : 4}" fill="${miss ? "#E8793A" : "#13201A"}" stroke="#fff" stroke-width="${miss ? 2 : 0}"/>`; }).join("");
    };
    picker($(".picks", box), [["early", "Our way: when the news breaks"], ["late", "Usual way: after misses"]], "late", (v) => {
      const a = cur.slice(), miss = price.filter((p, k) => Math.abs(p - mid[k]) > half[v][k]).length;
      run("band", 700, (t) => { cur = a.map((q, k) => mix(q, half[v][k], ease(t))); draw(); });
      res.innerHTML = miss ? `<span class="bad">${miss} ${miss === 1 ? "week" : "weeks"}</span> outside the range, just when the farmer needs it.` : `<span class="good">Every week</span> stays inside the range.`;
    });
    seen(box, () => setTimeout(() => $('[data-v="early"]', box).getAttribute("aria-pressed") !== "true" && $('[data-v="early"]', box).click(), still ? 0 : 1500));
  }
  { /* C3: illustration */
    const box = $("#part-C3 .demo"), plots = $$(".plots i", box), CROPS = [["Carrot", "#E8793A"], ["Beans", "#2F5E41"], ["Cabbage", "#8DB27A"], ["Pumpkin", "#DDB04A"]];
    const seats = plots.map((_, k) => (k * 37) % 100); /* fixed shuffle: which farmers follow first */
    $(".legend", box).innerHTML = CROPS.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join("");
    let same = true, n = 50;
    const draw = () => {
      let carrots = 0;
      plots.forEach((p, k) => { const c = same && seats[k] < n ? 0 : (seats[k] + Math.floor(seats[k] / 20)) % 4; if (!c) carrots++; p.style.background = CROPS[c][1]; });
      $(".supply i", box).style.width = `${carrots}%`;
      $(".res", box).innerHTML = `${carrots} of 100 plots grow carrot. ` + (carrots > 45 ? '<span class="bad">Glut: the price falls.</span>' : '<span class="good">No glut.</span>');
    };
    picker($(".how", box), [["1", "Same advice"], ["", "Spread advice"]], "1", (v) => { same = !!v; draw(); });
    picker($(".up", box), [["20", "20%"], ["50", "50%"], ["80", "80%"]], "50", (v) => { n = +v; draw(); });
  }
  { /* C4: example values from the TAF slides */
    const box = $("#part-C4 .demo"), chat = $(".chat", box), plan = later();
    const T = {
      si: ["මේ මහ කන්නේ බෝංචි දැම්මොත් හොඳද? දඹුල්ලේ කිලෝවක් කීයද?", "දඹුල්ලේ බෝංචි කිලෝවක් <b>රු. 650</b> වෙයි.", "අස්වැන්න කාලයේ කිලෝවක් <b>රු. 380–520</b> අතර වෙයි (90% පරාසය). අතිරික්ත අස්වැන්නක අවදානමකුත් තියෙනවා."],
      en: ["Is it good to plant beans this Maha season? How much is a kilo at Dambulla?", "Beans at Dambulla will be <b>Rs 650</b> per kg.", "At harvest, expect <b>Rs 380–520</b> per kg (90% range). There is also a glut warning."],
      sg: ["Me Maha bonchi danna hondada? Dambulle kilo ekak keeyada?", "Dambulle bonchi kilo ekak <b>Rs 650</b> wei.", "Aswenna kale kilo ekak <b>Rs 380–520</b> athara wei (90% range). Glut warning ekakuth thiyenawa."],
    };
    let started = false;
    const ask = (l) => {
      const at = l === "si" ? ' lang="si"' : "";
      chat.innerHTML = `<div class="msg me"${at}>${T[l][0]}</div><div class="msg bot draft"><small>Draft answer</small><span${at}>${T[l][1]}</span></div><div class="msg bot fixed"><small>Checked answer</small><span${at}>${T[l][2]}</span></div>`;
      const d = $(".draft", chat);
      plan([[1300, () => { d.classList.add("flag"); $("small", d).textContent = "Draft answer: Rs 650 is not in the C1 forecast"; }], [2300, () => $(".fixed", chat).classList.add("in")]]);
    };
    picker($(".picks", box), [["si", "සිංහල"], ["en", "English"], ["sg", "Singlish"]], "si", (l) => { if (started) ask(l); });
    seen(box, () => { started = true; ask($('[aria-pressed="true"]', box).dataset.v); });
  }

  /* ================= languages ================= */
  $("#sets").innerHTML = P.datasets.map((d) => `<li data-l="${d.lang.join(" ")}"><a href="data.html?d=${d.id}">${d.name}<small>${Object.keys(d.use).join(", ")}</small></a></li>`).join("");
  picker($("#langPicks"), Object.entries(P.languages), "si", (l) => {
    let n = 0; $$("#sets li").forEach((li) => { const on = li.dataset.l.split(" ").includes(l); li.classList.toggle("on", on); n += on; });
    $("#langCount").textContent = `${P.languages[l]}: ${n} of ${P.datasets.length} datasets`;
  });

  /* ================= milestones ================= */
  const tabs = $("#path"), mile = $("#mile");
  tabs.innerHTML = P.milestones.map((m, i) => `<button role="tab" id="t-${m.id}" aria-controls="mile" class="${m.state}" data-i="${i}"><b>${m.name}</b><span>${m.date || "Date to be confirmed"}</span></button>`).join("");
  const open = (i, focus) => {
    const m = P.milestones[i], list = (a) => `<ul>${a.map((t) => `<li>${t}</li>`).join("")}</ul>`;
    $$("button", tabs).forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; if (focus && k === i) b.focus(); });
    mile.setAttribute("aria-labelledby", `t-${m.id}`);
    mile.innerHTML = `<p>${m.goal}${m.result ? ` ${m.result}` : ""}</p><div class="jobs">${m.tasks.all ? `<div><b>All members</b>${list(m.tasks.all)}</div>` : ["C1", "C2", "C3", "C4"].map((id) => `<div>${code(id)}${list(m.tasks[id])}</div>`).join("")}</div>
      <div class="acts">${m.materials.map(([t, u]) => `<a href="${u}">${t}</a>`).join("")}<a href="roadmap.html#${m.id}">Open in the roadmap</a></div>`;
  };
  tabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) open(+b.dataset.i); });
  tabs.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); open((+document.activeElement.dataset.i + d + P.milestones.length) % P.milestones.length, true); } });
  open(Math.max(0, P.milestones.findIndex((m) => m.state === "now")));

  /* ================= team ================= */
  $("#people").innerHTML = ["C1", "C2", "C3", "C4"].map((id) => `<a class="${id}" href="data.html?c=${id}#tree"><b>${C[id].member}</b>${C[id].reg}<br>${id}: ${C[id].short}</a>`).join("");
  $("#sup").textContent = `Supervisor: ${P.supervisor}. Co-supervisor: ${P.coSupervisor}.`;
})();
