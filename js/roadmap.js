/* Roadmap page: five milestones as five stages of one crop, the member task tree in the soil, and the six-week timeline.
   Milestones, tasks, dates and weeks come from project.js. */
(() => {
  const P = window.PROJECT, C = P.components, { $, $$, code, picker } = window.SITE;
  const IDS = ["C1", "C2", "C3", "C4"], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const field = $("#field"), scene = $("#scene"), roots = $("#roots"), stops = $("#stops"), cards = $("#cards"), about = $("#about");
  const TINT = { C1: "#8DB0EC", C2: "#C3A6F0", C3: "#F0A070", C4: "#8AD0AB", all: "#E9DDBF" };
  const narrow = () => innerWidth < 860;
  const STATE = { done: "Done", now: "We are here", next: "" };
  let sel = Math.max(0, P.milestones.findIndex((m) => m.state === "now")), who = "all";

  /* ================= one carrot, from seed (0) to harvest (4), drawn at the origin with the soil line at y = 0 ================= */
  const ROOT = [22, 36, 60, 86, 112], WIDE = [0, 2.5, 9, 15, 21], TOP = [0, 30, 58, 80, 98], FRONDS = [0, 2, 4, 6, 8];
  function frond(angle, len) {
    const a = (angle * Math.PI) / 180, tip = [Math.sin(a) * len, -Math.cos(a) * len], bend = [tip[0] * .25, tip[1] * .62];
    const at = (t) => [2 * (1 - t) * t * bend[0] + t * t * tip[0], 2 * (1 - t) * t * bend[1] + t * t * tip[1]];
    let d = `M0 0Q${bend} ${tip}`;
    for (let t = .3; t <= 1; t += .115) {
      const [x, y] = at(t), l = len * .2 * (1.15 - t * .75), dir = Math.atan2(tip[0], -tip[1]) + (t - .5) * .4;
      [-1, 1].forEach((s) => { const b = dir + s * .95; d += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.sin(b) * l).toFixed(1)} ${(-Math.cos(b) * l).toFixed(1)}`; });
    }
    return d;
  }
  function carrot(i, k) {
    const L = ROOT[i] * k, w = WIDE[i] * k, h = TOP[i] * k, n = FRONDS[i];
    let leaves = "";
    for (let q = 0; q < n; q++) {
      const s = n === 1 ? 0 : (q / (n - 1)) * 2 - 1;
      leaves += `<path d="${frond(s * (i === 1 ? 34 : 46), h * (1 - Math.abs(s) * .22))}" stroke="${q % 2 ? "#3F7A50" : "#2B5F3E"}" stroke-width="${i > 2 ? 2.4 : 2}" fill="none" stroke-linecap="round"/>`;
    }
    if (i === 0) return `<ellipse cx="0" cy="${15 * k}" rx="${6 * k}" ry="${8 * k}" fill="#EBCF9A"/><path d="M0 ${22 * k}q3 4 0 9" stroke="#EBCF9A" stroke-width="2" fill="none"/>`;
    const rings = [.2, .36, .52, .68].map((t, q) => { const r = w * (1 - t * .85) * .7, s = q % 2 ? 1 : -1; return `<path d="M${s * r} ${L * t}h${-s * r * .9}" stroke="#B95520" stroke-width="1.6" stroke-linecap="round"/>`; }).join("");
    const hairs = [.4, .6, .78].map((t, q) => { const s = q % 2 ? 1 : -1, r = w * (1 - t * .8); return `<path d="M${s * r} ${L * t}q${s * 9} 3 ${s * 15} 11" stroke="#D9B98C" stroke-width="1.2" fill="none" opacity=".7"/>`; }).join("");
    const body = i === 1 ? `<path d="M0 0Q3 ${L / 2} 0 ${L}" stroke="#EBCF9A" stroke-width="3" fill="none" stroke-linecap="round"/>`
      : `${hairs}<path d="M${-w} ${w * .35}Q${-w * .9} ${-w * .25} 0 ${-w * .22}Q${w * .9} ${-w * .25} ${w} ${w * .35}C${w * .85} ${L * .45} ${w * .25} ${L * .8} 0 ${L}C${-w * .25} ${L * .8} ${-w * .85} ${L * .45} ${-w} ${w * .35}Z" fill="#E8793A"/>${rings}`;
    return `<g class="leaves">${leaves}</g>${body}`;
  }

  /* ================= the ground and the five plants ================= */
  let W = 0, H = 0, ground = 0, size = 1;
  const X = (i) => { const b = $$("button", stops)[i].getBoundingClientRect(), f = field.getBoundingClientRect(); return b.left - f.left + b.width / 2; };
  const soilY = (x) => ground + Math.sin(x / 170) * 4 + Math.sin(x / 61) * 2;
  function drawScene() {
    W = field.clientWidth; H = scene.clientHeight; size = narrow() ? .62 : 1; ground = H - ROOT[4] * size - 26;
    const line = (dy, amp) => { let d = `M0 ${H + 2}V${soilY(0) + dy}`; for (let x = 0; x <= W + 20; x += 20) d += `L${x} ${(soilY(x) + dy + Math.sin(x / 90 + dy) * amp).toFixed(1)}`; return `${d}V${H + 2}Z`; };
    let stones = "";
    for (let q = 0; q < W / 46; q++) { const x = (q * 137.5) % W, y = ground + 26 + ((q * 53) % Math.max(20, H - ground - 34)); stones += `<ellipse cx="${x}" cy="${y}" rx="${2 + (q % 4)}" ry="${1.5 + (q % 3)}" fill="#8A7450" opacity=".55"/>`; }
    scene.setAttribute("viewBox", `0 0 ${W} ${H}`);
    scene.innerHTML = `<path d="${line(0, 0)}" fill="#6E5836"/><path d="${line(20, 3)}" fill="#5C4929"/><path d="${line(66, 5)}" fill="#4C3C22"/>${stones}` +
      P.milestones.map((m, i) => `<g class="plant ${m.state}" data-i="${i}" transform="translate(${X(i)} ${soilY(X(i)).toFixed(1)})"><g class="grow">${carrot(i, size)}</g></g>`).join("");
    mark();
  }
  const mark = () => $$(".plant", scene).forEach((p) => p.classList.toggle("on", who !== "all" || +p.dataset.i === sel));

  /* ================= the tree: roots from the plant to the cards ================= */
  function drawRoots(grow) {
    if (narrow()) { roots.innerHTML = ""; return; }
    const f = field.getBoundingClientRect();
    const top = scene.getBoundingClientRect().top - f.top, base = cards.getBoundingClientRect().top - f.top;
    roots.setAttribute("viewBox", `0 0 ${f.width} ${f.height}`);
    const line = $$(".card", cards).map((c, k) => {
      const r = c.getBoundingClientRect(), i = who === "all" ? sel : k, x1 = X(i), y1 = top + soilY(x1) + (ROOT[i] + (i ? -1 : 8)) * size, x2 = r.left - f.left + r.width / 2, y2 = base + c.offsetTop, m = y1 + (y2 - y1) * .55;
      return { d: `M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`, x2, y2, tint: TINT[c.dataset.c] };
    });
    const old = $$("path", roots);
    if (!grow && old.length === line.length) {      /* the page moved: keep the lines, so a growing root keeps growing */
      line.forEach((l, i) => { old[i].setAttribute("d", l.d); const dot = old[i].nextElementSibling; dot.setAttribute("cx", l.x2); dot.setAttribute("cy", l.y2); });
      return;
    }
    roots.innerHTML = line.map((l) => `<path d="${l.d}" stroke="${l.tint}" pathLength="1"/><circle cx="${l.x2}" cy="${l.y2}" r="5" fill="${l.tint}"/>`).join("");
    roots.classList.toggle("grow", !!grow && !still);
  }

  function card(cls, head, list) {
    return `<li class="card ${cls === "all" ? "" : cls}" data-c="${cls}"><h3>${head}</h3>${list.length ? `<ul>${list.map((t) => `<li>${t}</li>`).join("")}</ul>` : ""}</li>`;
  }
  function draw(grow = true) {
    const m = P.milestones[sel];
    $$("button", stops).forEach((b, i) => { b.setAttribute("aria-selected", i === sel); b.tabIndex = i === sel ? 0 : -1; });
    field.classList.toggle("solo", who !== "all");
    if (who === "all") {
      about.innerHTML = `<h2>${m.name}</h2><p>${m.goal}${m.result ? ` ${m.result}` : ""} <b>${m.date || "Date to be confirmed"}.</b></p>`;
      $("#mats").innerHTML = m.materials.map(([t, u]) => `<a class="btn" href="${u}">${t}</a>`).join("");
      cards.innerHTML = m.tasks.all ? m.tasks.all.map((t) => card("all", `<span>${t}<small>All members</small></span>`, [])).join("") : IDS.map((id) => card(id, `${code(id)}<span>${C[id].member}<small>${C[id].short}</small></span>`, m.tasks[id])).join("");
    } else {
      about.innerHTML = `<h2>${C[who].member}</h2><p>${C[who].plain} <b>Judged by: ${C[who].metric}.</b></p>`;
      $("#mats").innerHTML = `<a class="btn" href="data.html?c=${who}#tree">See its datasets</a>`;
      cards.innerHTML = P.milestones.map((x) => card(x.tasks.all ? "all" : who, x.name, x.tasks.all || x.tasks[who])).join("");
    }
    cards.setAttribute("aria-label", who === "all" ? `Tasks for ${m.name}` : `Tasks of ${C[who].member}`);
    cards.classList.toggle("anim", grow && !still);
    mark(); drawRoots(grow);
  }

  stops.innerHTML = P.milestones.map((m, i) => `<button role="tab" aria-controls="cards" class="${m.state}" data-i="${i}"><i>${i + 1}</i><b>${m.name}</b><span>${STATE[m.state] || m.date || "Date to be confirmed"}</span></button>`).join("");
  const open = (i, focus) => {
    sel = i; if (who !== "all") $('#who [data-v="all"]').click(); else draw();
    history.replaceState(null, "", `#${P.milestones[i].id}`);
    if (focus) $$("button", stops)[i].focus();
  };
  stops.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) open(+b.dataset.i); });
  stops.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], n = P.milestones.length;
    if (d) { e.preventDefault(); open((+document.activeElement.dataset.i + d + n) % n, true); }
  });
  const fromHash = () => { const i = P.milestones.findIndex((m) => `#${m.id}` === location.hash); if (i >= 0) { sel = i; if (who !== "all") $('#who [data-v="all"]').click(); else draw(); scrollTo(0, 0); } };
  addEventListener("hashchange", fromHash);
  picker($("#who"), [["all", "All members"], ...IDS.map((id) => [id, id, id])], "all", (v) => { who = v; draw(); });
  $$("#who button").forEach((b) => { const c = C[b.dataset.v]; if (c) { b.title = c.member; b.setAttribute("aria-label", `${b.dataset.v}, ${c.member}`); } });
  fromHash();

  if (!still) { scene.classList.add("sprout"); setTimeout(() => scene.classList.remove("sprout"), 1900); }
  const relay = () => { drawScene(); drawRoots(); };
  let wide = 0;
  new ResizeObserver(() => { if (field.clientWidth !== wide) { wide = field.clientWidth; relay(); } }).observe(field);
  document.fonts?.addEventListener("loadingdone", relay);

  /* ================= first six weeks ================= */
  const plan = $("#plan"), LAST = 6;
  plan.innerHTML = `<div class="corner">Week</div>` + Array.from({ length: LAST }, (_, k) => `<button class="wk" data-w="${k + 1}" style="grid-column:${k + 2}" aria-label="Week ${k + 1}">${k + 1}</button>`).join("") +
    IDS.map((id, r) => `<div class="row ${id}" style="grid-row:${2 + r * 2}/span 2"><div>${code(id)}<b>${C[id].member}</b></div></div>` +
      P.weeks.map(([w, t], k) => { const [a, b] = w.split("–").map(Number); return `<div class="job ${id}" data-a="${a}" data-b="${b}" data-who="${id} · ${C[id].member}" style="grid-column:${a + 1}/${b + 2};grid-row:${2 + r * 2 + (k % 2)}"><small>Weeks ${w}</small>${t[id]}</div>`; }).join("")).join("");
  const week = (n) => {
    $$(".wk", plan).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.w === n));
    $$(".job", plan).forEach((j) => j.classList.toggle("on", +j.dataset.a <= n && n <= +j.dataset.b));
  };
  plan.addEventListener("click", (e) => {
    const b = e.target.closest(".wk"), j = e.target.closest(".job");
    if (b) week(+b.dataset.w); else if (j && !j.classList.contains("on")) week(+j.dataset.a);
  });
  week(1);
})();
