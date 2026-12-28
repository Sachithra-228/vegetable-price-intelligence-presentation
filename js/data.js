/* Data map page: datasets flow into four terraces, one for each component, and on to the farmer.
   Datasets, parameters, hand-offs and backups come from project.js. */
(() => {
  const P = window.PROJECT, C = P.components, ORDER = P.flow, { $, $$, code, picker } = window.SITE;
  const IDS = ["C1", "C2", "C3", "C4"], query = new URLSearchParams(location.search);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const set = (id) => P.datasets.find((d) => d.id === id), hand = (id) => P.handoffs.find((h) => h.id === id);
  const usedBy = (d) => Object.keys(d.use), langText = (d) => d.lang.map((l) => P.languages[l]).join(", ");
  const params = (list) => list.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join("");
  const field = $("#field"), map = $("#map"), info = $("#info"), land = $("#land"), lines = $("#lines"), sources = $("#sources");
  const narrow = () => !sources.offsetWidth;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0]);
  let sel = null, fail = false;

  /* ================= the map ================= */
  sources.innerHTML = P.datasets.map((d) => `<button class="node ${d.status === "build" ? "build" : ""}" data-n="${d.id}">${d.name}</button>`).join("");
  const box = (h) => `<button class="node out ${h.from}" data-n="${h.id}">${h.name}</button>`;
  $("#hill").innerHTML = ORDER.map((id) => {
    const next = P.handoffs.find((h) => h.from === id), n = P.datasets.filter((d) => d.use[id]).length;
    return `<button class="node comp ${id}" data-n="${id}"><i>${id}</i><span><b>${C[id].short}</b><small>${n} datasets</small></span></button>${next ? box(next) : ""}`;
  }).join("") + P.handoffs.filter((h) => P.handoffs.find((x) => x.from === h.from) !== h).map(box).join("") +
    `<p class="farmer" data-n="farmer"><b>The farmer</b> gets a checked answer in Sinhala, English or Singlish</p>`;
  const node = (id) => $(`[data-n="${id}"]`, map), nodes = $$(".node", map);
  const edges = [
    ...P.datasets.flatMap((d) => usedBy(d).map((c) => ({ a: d.id, b: c, col: c, data: true }))),
    ...P.handoffs.flatMap((h) => [{ a: h.from, b: h.id, col: h.from }, ...h.to.map((c) => ({ a: h.id, b: c, col: h.from }))]),
    { a: "C4", b: "farmer", col: "C4" },
  ];

  /* green steps behind the terraces, down to the soil under the farmer */
  function drawLand() {
    const f = field.getBoundingClientRect(), W = f.width, H = f.height, soil = node("farmer").getBoundingClientRect().top - f.top - 14;
    const wave = (x, y) => y + Math.sin(x / 150 + y) * 4;
    const step = (x0, y0, fill, rows) => {
      let top = `M${x0 - 46} ${H}C${x0 - 30} ${y0 + 70} ${x0 - 36} ${y0 + 8} ${x0 + 14} ${wave(x0 + 14, y0)}`, d = "";
      for (let x = x0 + 40; x <= W + 30; x += 30) top += `L${x} ${wave(x, y0).toFixed(1)}`;
      for (let r = 1; r <= rows; r++) { d += `M${x0 - 20 + r * 3} ${wave(x0, y0) + r * 15 + 4}`; for (let x = x0 + 10; x <= W + 30; x += 30) d += `L${x} ${(wave(x, y0) + r * 15).toFixed(1)}`; }
      return `<path d="${top}V${H}Z" fill="${fill}"/><path d="${d}" class="crop"/>`;
    };
    const greens = ["#A9C79E", "#86B083", "#5F9468", "#3F7A50"];
    let g = `M0 ${H}V${soil}`;
    for (let x = 0; x <= W + 30; x += 30) g += `L${x} ${wave(x, soil).toFixed(1)}`;
    land.setAttribute("viewBox", `0 0 ${W} ${H}`);
    land.innerHTML = ORDER.map((id, i) => { const r = node(id).getBoundingClientRect(); return step(r.left - f.left - 18, r.top - f.top + r.height * .42, greens[i], 9); }).join("") + `<path d="${g}V${H}Z" fill="#6E5836"/>`;
  }

  function drawLines() {
    const o = map.getBoundingClientRect(), into = {};
    if (!o.width) return;
    const at = (id) => { const r = node(id).getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, h: r.height, x: (r.left + r.right) / 2 - o.left, y: (r.top + r.bottom) / 2 - o.top }; };
    edges.forEach((e) => { if (e.data) (into[e.b] = into[e.b] || []).push(e); });
    const side = at("h-events");
    const path = (e) => {
      const a = at(e.a), b = at(e.b);
      if (e.data) {                                   /* spread the ends down the side of the terrace */
        const k = into[e.b].indexOf(e), y = b.t + (b.h * (k + 1)) / (into[e.b].length + 1), m = a.r + (b.l - a.r) * .5;
        return `M${a.r} ${a.y}C${m} ${a.y} ${m} ${y} ${b.l} ${y}`;
      }
      if (e.b === "h-events") return `M${a.r} ${a.y}Q${side.x} ${a.y} ${side.x} ${b.t}`;
      if (e.a === "h-events") return `M${side.x + 12} ${a.b}V${b.y - 6}Q${side.x + 12} ${b.y + 14} ${b.r} ${b.y + 14}`;
      if (e.a === "h-forecast" && e.b === "C4") return `M${a.r} ${a.y}H${side.x - 26}Q${side.x - 12} ${a.y} ${side.x - 12} ${a.y + 14}V${b.y - 26}Q${side.x - 12} ${b.y - 12} ${side.x - 26} ${b.y - 12}H${b.r}`;
      const x = e.a[0] === "h" ? a.x : e.b[0] === "h" ? b.x : a.x;
      return `M${x} ${a.b}V${b.t}`;
    };
    lines.innerHTML = `<defs>${ORDER.map((c) => `<marker id="ar${c}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--${c})"/></marker>`).join("")}</defs>` +
      edges.map((e, i) => {
        if (e.data && narrow()) return "";
        const d = path(e);
        return `${e.data ? "" : `<path class="bed" d="${d}"/>`}<path data-e="${i}" class="${e.data ? "in" : "pass"}" style="stroke:var(--${e.col})" ${e.b[0] === "C" && !e.data ? `marker-end="url(#ar${e.col})"` : ""} d="${d}"/><path class="water" data-w="${i}" d="${d}"/>`;
      }).join("");
  }

  /* everything that is linked to one box; "far" links are the later steps on the way to the farmer */
  function trace(id) {
    const on = new Set([id]), hit = new Set(), far = new Set();
    const take = (e, i, into) => { into.add(i); on.add(e.a); on.add(e.b); };
    if (C[id]) {
      edges.forEach((e, i) => {
        if (e.a === id || e.b === id) take(e, i, hit);
        if ((hand(e.b) && e.b !== id && hand(e.b).to.includes(id)) || (hand(e.a) && hand(e.a).from === id)) take(e, i, hit);
      });
      return { on, hit, far };
    }
    edges.forEach((e, i) => { if (e.a === id || e.b === id) take(e, i, hit); });
    const walk = edges.filter((e) => e.a === id).map((e) => e.b), seen = new Set(walk);
    while (walk.length) {
      const at = walk.shift();
      edges.forEach((e, i) => { if (e.a !== at) return; if (!hit.has(i)) take(e, i, far); if (!seen.has(e.b)) { seen.add(e.b); walk.push(e.b); } });
    }
    return { on, hit, far };
  }

  function light(id) {
    const { on, hit, far } = id ? trace(id) : { on: new Set(), hit: new Set(), far: new Set() };
    const down = fail && id === sel, spare = down && set(id) && set(set(id).swap), dry = new Set(), gap = new Set();
    if (down) {
      edges.forEach((e, i) => { if (e.a === id) { dry.add(i); hit.delete(i); far.delete(i); } });
      if (spare) {
        on.add(spare.id);
        edges.forEach((e, i) => { if (e.a === spare.id && set(id).use[e.b]) hit.add(i); });
        usedBy(set(id)).filter((c) => !spare.use[c]).forEach((c) => gap.add(c));
      }
    }
    map.classList.toggle("live", !!id);
    nodes.concat(node("farmer")).forEach((n) => {
      const k = n.dataset.n;
      n.classList.toggle("on", on.has(k)); n.classList.toggle("sel", k === sel);
      n.classList.toggle("down", !!down && k === id); n.classList.toggle("spare", !!spare && k === spare.id); n.classList.toggle("gap", gap.has(k));
      if (k !== "farmer") n.setAttribute("aria-pressed", k === sel);
    });
    $$("[data-e]", lines).forEach((p) => { const i = +p.dataset.e; p.classList.toggle("on", hit.has(i)); p.classList.toggle("far", far.has(i)); p.classList.toggle("dry", dry.has(i)); });
    $$("[data-w]", lines).forEach((p) => p.classList.toggle("on", hit.has(+p.dataset.w) || far.has(+p.dataset.w)));
  }

  /* ================= the panel beside the map ================= */
  const uses = (o) => `<ul class="uses">${Object.entries(o.use).map(([c, t]) => `<li>${code(c)}<span>${t}</span></li>`).join("")}</ul>`;
  const facts = (d) => `<dl class="facts"><dt>Languages</dt><dd>${langText(d)}</dd><dt>Years</dt><dd>${d.years}</dd><dt>Format</dt><dd>${d.format}</dd><dt>Backup</dt><dd>${d.backup}</dd></dl>${d.note ? `<p class="note">${d.note}</p>` : ""}`;
  const toggle = (ask) => `<button class="btn what" data-fail>${fail ? "Put it back" : ask}</button>`;
  function failed(d) {
    const s = set(d.swap);
    if (!s) return `<p class="note"><b>Backup:</b> ${d.backup}.</p>`;
    const ok = usedBy(d).filter((c) => s.use[c]), no = usedBy(d).filter((c) => !s.use[c]);
    return `<div class="note"><b>${s.name} takes over</b> for ${list(ok)}. Years: ${s.years}.${s.note ? `<br>${s.note}` : ""}</div>` +
      (no.length ? `<p class="note warn"><b>${list(no)} still ${no.length > 1 ? "need" : "needs"} a backup.</b> ${s.name} does not feed ${no.join(" or ")}.</p>` : "");
  }
  function panel() {
    const d = set(sel), h = hand(sel), c = C[sel];
    if (c) {
      const got = P.handoffs.filter((x) => x.to.includes(sel)), gives = P.handoffs.filter((x) => x.from === sel);
      info.innerHTML = `<p class="${sel}">${code(sel)} ${c.member}</p><h3>${c.short}</h3><p>${c.plain}</p>
        <p class="sub">Uses</p><p>${P.datasets.filter((x) => x.use[sel]).length} datasets${got.length ? `, plus ${got.map((g) => `${g.name.toLowerCase()} from ${g.from}`).join(", ")}` : ""}</p>
        <p class="sub">Gives</p><p>${gives.length ? gives.map((g) => `${g.name} to ${g.to.join(" and ")}`).join("<br>") : "The final answer to the farmer"}</p>
        <a class="btn what" href="#tree">See every parameter</a>
        <p class="sub">Settings</p><ul class="params">${params(c.settings)}</ul>`;
    } else if (d) info.innerHTML = `<p>${d.kind}</p><h3>${d.name}</h3>${d.swap ? toggle("What if this source fails?") : ""}${fail ? failed(d) : ""}${uses(d)}<p class="sub">Parameters</p><ul class="params">${params(d.params)}</ul>${facts(d)}`;
    else if (h) info.innerHTML = `<p>Made by ${code(h.from)} ${C[h.from].member}</p><h3>${h.name}</h3>${toggle("What if it is late?")}${fail ? `<p class="note">${h.backup}</p>` : ""}<p class="sub">Given to</p>${uses(h)}<p class="sub">Planned fields</p><ul class="params">${params(h.params)}</ul>`;
    else info.innerHTML = `<h3>Follow the data to the farmer</h3><p>Datasets on the left feed the four components. Each component passes its result down the hill until the farmer gets an answer.</p>
      <p>Select any box to see its path and its parameters. Dashed boxes are data the team makes.</p>
      <p class="sub">Try one</p><p class="try"><button class="btn" data-go="harti">Follow HARTI prices</button><button class="btn" data-go="harti" data-off>See HARTI fail</button><button class="btn" data-go="h-index">Follow the shock index</button></p>`;
    info.scrollTop = 0;
  }
  const paint = () => { panel(); light(sel); };

  /* ================= one member's tree ================= */
  const leaf = (name, why, share, body) => `<details class="leaf"><summary><b>${name}</b><span class="w">${why}</span><span class="share">${share}</span></summary><div class="in">${body}</div></details>`;
  function tree(id) {
    const c = C[id], mine = P.datasets.filter((d) => d.use[id]);
    const row = (d) => { const o = usedBy(d).filter((x) => x !== id); return leaf(d.name, d.use[id], o.length ? `also ${o.map(code).join("")}` : "", `<ul class="chips">${params(d.params)}</ul>${facts(d)}`); };
    const branch = (t, rows) => (rows.length ? `<div class="branch"><h4>${t}</h4>${rows.join("")}</div>` : "");
    $("#treeBox").className = `tree ${id}`;
    $("#treeBox").innerHTML = `<div class="root"><b>${id} · ${c.member}</b><h3>${c.title}</h3><p>${c.plain}</p>
      <dl>${c.settings.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}<dt>Judged by</dt><dd>${c.metric}</dd></dl></div><div class="branches">` +
      branch("Data from public sources", mine.filter((d) => d.status !== "build").map(row)) +
      branch("Data this member makes", mine.filter((d) => d.status === "build").map(row)) +
      branch("Comes from other members", P.handoffs.filter((h) => h.to.includes(id)).map((h) => leaf(h.name, h.use[id], `from ${code(h.from)}`, `<ul class="chips">${params(h.params)}</ul><p class="note"><b>If it is late:</b> ${h.backup}</p>`))) +
      branch("Goes to other members", P.handoffs.filter((h) => h.from === id).map((h) => leaf(h.name, h.to.map((t) => h.use[t]).join(" "), `to ${h.to.map(code).join("")}`, `<ul class="chips">${params(h.params)}</ul>`))) + `</div>`;
  }

  /* ================= one choice drives the map and the tree ================= */
  const press = (at, v) => $$("button", at).forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
  let ready = false;
  function choose(id, off = false) {
    sel = id; fail = off;
    press($("#who"), C[id] ? id : "all");
    if (C[id]) { press($("#tabs"), id); tree(id); }
    paint();
  }
  /* on a phone the map has no panel, so open the matching row of the tree */
  function openRow(id) {
    const d = set(id), h = hand(id), glide = still || !ready ? "instant" : "smooth";
    choose(C[id] ? id : d ? usedBy(d)[0] : h.from);
    if (C[id]) return $("#tree").scrollIntoView({ behavior: glide });
    const row = $$(".leaf").find((x) => $("b", x).textContent === (d || h).name);
    row.open = true; row.scrollIntoView({ block: "center", behavior: glide });
  }
  const open = (id) => {
    if (narrow()) return openRow(id);
    choose(id); field.scrollIntoView({ behavior: still || !ready ? "instant" : "smooth" });
  };

  picker($("#tabs"), IDS.map((id) => [id, `${id}<span class="wide"> · ${C[id].member}</span>`, id]), "C1", (id) => ready && choose(id));
  tree("C1");
  picker($("#who"), [["all", "All members"], ...IDS.map((id) => [id, id, id])], "all", (v) => ready && choose(v === "all" ? null : v));
  $$("#who button").forEach((b) => { const c = C[b.dataset.v]; if (c) { b.title = c.member; b.setAttribute("aria-label", `${b.dataset.v}, ${c.member}`); } });
  map.addEventListener("click", (e) => {
    const n = e.target.closest(".node");
    if (!n) return choose(null);
    if (narrow()) return openRow(n.dataset.n);
    choose(n.dataset.n === sel ? null : n.dataset.n);
    if (info.getBoundingClientRect().top < 40) field.scrollIntoView({ behavior: still ? "instant" : "smooth" });
  });
  map.addEventListener("pointerover", (e) => { const n = e.target.closest(".node"); if (!sel && e.pointerType === "mouse") light(n && n.dataset.n); });
  map.addEventListener("pointerleave", () => light(sel));
  info.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) { choose(go.dataset.go, "off" in go.dataset); ($("[data-fail]", info) || info).focus({ preventScroll: true }); }
    else if (e.target.closest("[data-fail]")) { fail = !fail; paint(); $("[data-fail]", info).focus({ preventScroll: true }); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && sel && $("#menu").hidden) choose(null); });

  /* ================= languages and years ================= */
  const FROM = 2005, TO = 2027, pct = (y) => ((Math.min(Math.max(y, FROM), TO) - FROM) / (TO - FROM)) * 100;
  const bar = (d) => (d.span ? `<span class="bar"><i class="${/target/.test(d.years) ? "aim" : ""} ${d.span[0] < FROM ? "older" : ""}" style="left:${pct(d.span[0]).toFixed(1)}%;right:${(100 - pct(d.span[1] || TO)).toFixed(1)}%"></i></span>` : "") + `<small>${d.years}</small>`;
  const STATUS = { ready: ["ok", "Source checked"], build: ["", "Team will build it"], confirm: ["todo", "To confirm"] };
  const count = (l) => P.datasets.filter((d) => l === "all" || d.lang.includes(l)).length;
  picker($("#langPick"), [["all", "All"], ...Object.entries(P.languages)].map(([l, t]) => [l, `${t} <small>${count(l)}</small>`]), "all", (l) => {
    $("#dataTable").innerHTML = `<thead><tr><th scope="col">Dataset</th>${IDS.map((c) => `<th scope="col" class="m">${c}</th>`).join("")}<th scope="col">Languages</th><th scope="col" class="yr">Years<span class="axis">${[2005, 2010, 2015, 2020, 2025].map((y) => `<i style="left:${pct(y)}%">${y}</i>`).join("")}</span></th><th scope="col">Backup</th><th scope="col">Status</th></tr></thead><tbody>` +
      P.datasets.filter((d) => l === "all" || d.lang.includes(l)).map((d) => `<tr><th scope="row"><button data-d="${d.id}">${d.name}</button><small>${d.kind}</small></th>${IDS.map((c) => `<td class="m">${d.use[c] ? code(c) : ""}</td>`).join("")}<td>${langText(d)}</td><td class="yr">${bar(d)}</td><td>${d.backup}</td><td class="${STATUS[d.status][0]}">${STATUS[d.status][1]}</td></tr>`).join("") + "</tbody>";
  });
  $("#dataTable").addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (b) open(b.dataset.d); });
  $("#openList").innerHTML = P.open.map(([t, d, w]) => `<li><h3>${t}</h3><p>${d}</p><small>${w}</small></li>`).join("");

  /* ================= start: data.html?c=C3#tree chooses a member, data.html?d=harti opens a dataset ================= */
  const draw = () => { drawLand(); drawLines(); light(sel); };
  draw(); paint();
  if (!still) { field.classList.add("enter"); setTimeout(() => field.classList.remove("enter"), 1900); }
  if (C[query.get("c")]) choose(query.get("c"));
  else if (set(query.get("d"))) open(query.get("d"));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  ready = true;
  new ResizeObserver(draw).observe(map);
  document.fonts?.addEventListener("loadingdone", draw);
})();
