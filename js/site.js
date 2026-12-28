/* Draws the project site pages from js/project.js. The slides have their own script (app.js). */
(() => {
  const P = window.PROJECT, C = P.components, ORDER = P.flow;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const code = (id) => `<span class="code ${id}" title="${C[id].title}">${id}</span>`;
  const langText = (d) => d.lang.map((l) => P.languages[l]).join(", ");
  const params = (list) => list.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join("");
  const page = document.body.dataset.page;
  const pad = (i) => String(i + 1).padStart(2, "0");

  /* ---------- navbar ---------- */
  const cur = (p) => (p === page ? ' aria-current="page"' : "");
  $("#nav").innerHTML = `<div class="wrap">
    <a class="brand" href="index.html">Vegetable Price Intelligence<small>${P.group}</small></a>
    <button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="links"><i></i><i></i><i></i></button>
    <nav class="links" id="links" aria-label="Main">
      <a href="index.html"${cur("index.html")}>Home</a>
      <div class="dd"><button aria-expanded="false" aria-controls="menu"${cur("roadmap.html")}>Milestones</button>
        <div class="menu" id="menu" hidden>${P.milestones.map((m, i) => `<a href="roadmap.html#${m.id}"><b>${pad(i)}</b>${m.name}<small>${m.date || "Date to be confirmed"}</small></a>`).join("")}
        <a class="all" href="roadmap.html">Full roadmap</a></div></div>
      <a href="data.html"${cur("data.html")}>Data map</a>
      <a href="index.html#team">Team</a>
      <a class="slides" href="taf.html">TAF slides</a>
    </nav></div>`;
  const nav = $("#nav"), dd = $(".dd > button"), menu = $("#menu"), burger = $(".burger");
  const setMenu = (on) => { menu.hidden = !on; dd.setAttribute("aria-expanded", on); };
  const setNav = (on) => { nav.classList.toggle("open", on); burger.setAttribute("aria-expanded", on); };
  dd.addEventListener("click", () => setMenu(menu.hidden));
  burger.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dd") || e.target.closest(".menu a")) setMenu(false);
    if (!e.target.closest(".nav") || e.target.closest(".links a")) setNav(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!menu.hidden) { setMenu(false); dd.focus(); } else setNav(false);
  });
  $("#footGroup").textContent = `Group ${P.group}`;

  /* one-of-many buttons */
  function picker(box, items, start, onPick) {
    box.innerHTML = items.map(([v, t, cls]) => `<button class="pick ${cls || ""}" data-v="${v}">${t}</button>`).join("");
    const pick = (v) => { $$("button", box).forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v)); onPick(v); };
    box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b.dataset.v); });
    pick(start);
    return pick;
  }

  /* ---------- home ---------- */
  if ($("#plant")) {
    const W = window.WFP, GAP = 3, M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const label = (i) => `${M[+W.months[i].slice(5) - 1]} ${W.months[i].slice(0, 4)}`;
    const last = W.months.length - 1 - GAP;
    const box = $("#plant");
    box.innerHTML = `<div class="bar"><h3>The price when you plant, and when you harvest</h3><div class="picks" role="group" aria-label="Vegetable"></div></div>
      <output for="when"></output><svg role="img" aria-label="Monthly retail price chart"></svg>
      <input id="when" type="range" min="0" max="${last}" value="${W.months.indexOf("2024-01")}" aria-label="Planting month">
      <p class="src">Slide to change the planting month. Harvest is shown three months later; real crops take two to four. Source: WFP food prices, monthly median retail price, Rs per kg.</p>`;
    const svg = $("svg", box), range = $("input", box), out = $("output", box);
    let crop = W.series[0];
    const draw = () => {
      const w = svg.clientWidth, h = svg.clientHeight, L = 8, R = w < 600 ? 34 : 70, T = 34, B = 26, i = +range.value, j = i + GAP;
      const top = Math.ceil(Math.max(...crop.v) / 200) * 200;
      const x = (k) => L + (k / (W.months.length - 1)) * (w - L - R), y = (v) => T + (1 - v / top) * (h - T - B);
      const pt = (k, name, col, dy) => {
        const near = x(k) > w - 130;
        return `<circle cx="${x(k)}" cy="${y(crop.v[k])}" r="8" fill="${col}" stroke="#fff" stroke-width="3"/>
        <text x="${x(k) + (near ? -14 : 14)}" y="${y(crop.v[k]) + dy}" text-anchor="${near ? "end" : "start"}" font-size="16" font-weight="700" fill="${col}" stroke="#fff" stroke-width="5" paint-order="stroke">${name} Rs ${crop.v[k].toLocaleString()}</text>`;
      };
      const step = w < 600 ? 9 : 3;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.innerHTML = `<rect x="${x(i)}" y="${T - 14}" width="${x(j) - x(i)}" height="${h - T - B + 14}" fill="#F3E3D6"/>` +
        [0, top / 2, top].map((v) => `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" stroke="#E4DFD1"/><text x="${w}" y="${y(v) + 5}" text-anchor="end" font-size="14" fill="#4F5B53">${v}</text>`).join("") +
        W.months.map((_, k) => (k % step ? "" : `<text x="${x(k)}" y="${h - 5}" font-size="14" fill="#4F5B53" text-anchor="${k ? "middle" : "start"}">${w < 600 ? label(k).replace(" 20", " '") : label(k)}</text>`)).join("") +
        `<polyline points="${crop.v.map((v, k) => `${x(k)},${y(v)}`).join(" ")}" fill="none" stroke="#13201A" stroke-width="2.6" stroke-linejoin="round"/>` +
        pt(i, "Plant", "#13201A", -12) + pt(j, "Harvest", "#B8481A", crop.v[j] > crop.v[i] ? -14 : Math.min(28, h - B - 5 - y(crop.v[j])));
      range.style.width = `${(last / (W.months.length - 1)) * (w - L - R) + 16}px`;
      const a = crop.v[i], b = crop.v[j], pc = Math.round(Math.abs(b - a) / a * 100);
      const change = pc === 0 ? "about the same price" : `<b>${pc}% ${b < a ? "less" : "more"}</b>`;
      out.innerHTML = `Plant in ${label(i)}, when ${crop.name.toLowerCase()} costs Rs ${a.toLocaleString()} per kg. By ${label(j)} it costs Rs ${b.toLocaleString()}: ${change}.`;
      range.setAttribute("aria-valuetext", label(i));
    };
    range.addEventListener("input", draw);
    const drag = (e) => {
      const r = svg.getBoundingClientRect(), R = r.width < 600 ? 34 : 70;
      range.value = Math.round((e.clientX - r.left - 8) / (r.width - 8 - R) * (W.months.length - 1)); draw();
    };
    svg.addEventListener("pointerdown", (e) => { svg.setPointerCapture(e.pointerId); drag(e); });
    svg.addEventListener("pointermove", (e) => { if (e.buttons) drag(e); });
    picker($(".picks", box), W.series.map((s) => [s.name, s.name]), "Carrot", (v) => { crop = W.series.find((s) => s.name === v); draw(); });
    addEventListener("resize", draw);

    $("#chain").innerHTML = ORDER.map((id) => `<li class="${id}"><h3>${C[id].short}</h3><p>${C[id].plain}</p><p lang="si">${C[id].si}</p>
      <p class="who"><b>${id} · ${C[id].member}</b>Judged by: ${C[id].metric}</p><a href="data.html?c=${id}#tree">Its datasets</a></li>`).join("");
    const by = (l) => P.datasets.filter((d) => d.lang.includes(l)).map((d) => d.name).join(", ");
    $("#langs").innerHTML = ["si", "en", "sg"].map((l) => `<tr><th scope="row">${P.languages[l]}</th><td>${by(l)}</td></tr>`).join("") +
      `<tr><th scope="row">No language</th><td>Weather, exchange rate, fuel and road data are numbers only.</td></tr>`;
    $("#strip").innerHTML = P.milestones.map((m) => `<li class="${m.state}"><a href="roadmap.html#${m.id}"><h3>${m.name}</h3><p>${m.date || "Date to be confirmed"}</p><p>${m.state === "now" ? m.result : m.goal}</p></a></li>`).join("");
    $("#people").innerHTML = ["C1", "C2", "C3", "C4"].map((id) => `<div class="${id}"><b>${C[id].member}</b>${C[id].reg}<br>${id}: ${C[id].short}</div>`).join("");
    $("#sup").textContent = `Supervisor: ${P.supervisor}. Co-supervisor: ${P.coSupervisor}.`;
  }

  /* ---------- roadmap ---------- */
  if ($("#road")) {
    const ids = ["C1", "C2", "C3", "C4"];
    picker($("#who"), [["all", "All members"], ...ids.map((id) => [id, `${id} · ${C[id].member}`, id])], "all", (who) => {
      $("#road").innerHTML = P.milestones.map((m, i) => {
        const limb = (id, cls, name) => `<li class="limb ${cls}">${cls ? code(cls) : ""}<span class="n">${name}</span><ul>${m.tasks[id].map((t) => `<li>${t}</li>`).join("")}</ul></li>`;
        const shown = who === "all" ? ids : [who];
        const limbs = m.tasks.all ? limb("all", "", "All members") : shown.map((id) => limb(id, id, C[id].short)).join("");
        return `<li class="stage ${m.state}" id="${m.id}"><span class="dot">${i + 1}</span>
          <div class="t"><h2>${m.name}</h2><span class="d">${m.date || "Date to be confirmed"}</span></div>
          <p class="goal">${m.goal}${m.result ? ` ${m.result}` : ""}</p>
          ${m.materials.length ? `<div class="mat">${m.materials.map(([t, u]) => `<a href="${u}">${t}</a>`).join("")}</div>` : ""}
          <ul class="limbs ${m.tasks.all || shown.length === 1 ? "one" : ""}">${limbs}</ul></li>`;
      }).join("");
      $("#weekTable").innerHTML = `<thead><tr><th scope="col">Week</th>${(who === "all" ? ids : [who]).map((id) => `<th scope="col">${code(id)} ${C[id].short}</th>`).join("")}</tr></thead><tbody>` +
        P.weeks.map(([w, t]) => `<tr><th scope="row">${w}</th>${(who === "all" ? ids : [who]).map((id) => `<td>${t[id]}</td>`).join("")}</tr>`).join("") + "</tbody>";
    });
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  /* ---------- data map ---------- */
  if ($("#map")) {
    const map = $("#map"), info = $("#info");
    const usedBy = (d) => Object.keys(d.use);
    map.innerHTML = `<svg aria-hidden="true"></svg>
      <p class="colhead" style="grid-column:1">Datasets</p><p class="colhead" style="grid-column:3">Components</p><p class="colhead" style="grid-column:5">Passed to members</p>
      <div class="col a">${P.datasets.map((d) => `<button class="node ${d.status === "build" ? "build" : ""}" data-n="${d.id}">${d.name}</button>`).join("")}</div>
      <div class="col b">${ORDER.map((id) => `<button class="node comp ${id}" data-n="${id}"><span>${id}</span>${C[id].short}</button>`).join("")}</div>
      <div class="col d">${P.handoffs.map((h) => `<button class="node out ${h.from}" data-n="${h.id}">${h.name}</button>`).join("")}</div>`;
    const edges = [
      ...P.datasets.flatMap((d) => usedBy(d).map((c) => ({ a: d.id, b: c, col: c }))),
      ...P.handoffs.map((h) => ({ a: h.from, b: h.id, col: h.from })),
      ...P.handoffs.flatMap((h) => h.to.map((c) => ({ a: h.id, b: c, col: h.from, back: true }))),
    ];
    const svg = $("svg", map), node = (id) => $(`[data-n="${id}"]`, map);
    let sel = null;
    function lines() {
      const o = map.getBoundingClientRect();
      if (!o.width) return;
      const at = (id, right, dy = 0) => { const r = node(id).getBoundingClientRect(); return [(right ? r.right : r.left) - o.left, r.top - o.top + r.height / 2 + dy]; };
      svg.innerHTML = `<defs>${ORDER.map((c) => `<marker id="ar${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--${c});stroke:none;opacity:1"/></marker>`).join("")}</defs>` +
        edges.map((e, i) => {
          const [x1, y1] = e.back ? at(e.a, false, 9) : at(e.a, true, e.a[0] === "C" ? -8 : 0);
          const [x2, y2] = e.back ? at(e.b, true, 12) : at(e.b, false, e.b[0] === "h" ? -7 : 0);
          const m = (x1 + x2) / 2;
          return `<path data-e="${i}" class="${e.back ? "back" : ""}" style="stroke:var(--${e.col})" ${e.back || e.b[0] === "C" ? `marker-end="url(#ar${e.col})"` : ""} d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}"/>`;
        }).join("");
      light(sel);
    }
    function light(id) {
      map.classList.toggle("live", !!id);
      const on = new Set(id ? [id] : []), hit = new Set();
      if (id) edges.forEach((e, i) => { if (e.a === id || e.b === id) { hit.add(i); on.add(e.a); on.add(e.b); } });
      $$(".node", map).forEach((n) => { n.classList.toggle("on", on.has(n.dataset.n)); n.classList.toggle("sel", n.dataset.n === sel); n.setAttribute("aria-pressed", n.dataset.n === sel); });
      $$("path[data-e]", svg).forEach((p) => p.classList.toggle("on", hit.has(+p.dataset.e)));
    }
    const uses = (o) => `<ul class="uses">${Object.entries(o.use).map(([c, t]) => `<li>${code(c)}<span>${t}</span></li>`).join("")}</ul>`;
    const facts = (d) => `<dl class="facts"><dt>Languages</dt><dd>${langText(d)}</dd><dt>Years</dt><dd>${d.years}</dd><dt>Format</dt><dd>${d.format}</dd><dt>Backup</dt><dd>${d.backup}</dd></dl>${d.note ? `<p class="note">${d.note}</p>` : ""}`;
    function show(id) {
      const d = P.datasets.find((x) => x.id === id), h = P.handoffs.find((x) => x.id === id);
      if (C[id]) {
        const ins = P.datasets.filter((x) => x.use[id]).length, got = P.handoffs.filter((x) => x.to.includes(id)), gives = P.handoffs.filter((x) => x.from === id);
        info.innerHTML = `${code(id)}<h3 style="margin-top:10px">${C[id].short}</h3><p style="margin-top:8px">${C[id].plain}</p>
          <p class="sub">Uses</p><p>${ins} datasets${got.length ? `, plus ${got.map((g) => `${g.name.toLowerCase()} from ${g.from}`).join(", ")}` : ""}</p>
          <p class="sub">Gives</p><p>${gives.length ? gives.map((g) => `${g.name} to ${g.to.join(" and ")}`).join("<br>") : "The final answer to the farmer"}</p>
          <p class="sub">Settings</p><ul class="params">${params(C[id].settings)}</ul>`;
      } else if (d) info.innerHTML = `<h3>${d.name}</h3>${uses(d)}<p class="sub">Parameters</p><ul class="params">${params(d.params)}</ul>${facts(d)}`;
      else if (h) info.innerHTML = `<h3>${h.name}</h3><p style="margin-top:8px">Made by ${code(h.from)} ${C[h.from].member}</p><p class="sub">Given to</p>${uses(h)}<p class="sub">Planned fields</p><ul class="params">${params(h.params)}</ul><p class="note"><b>If it is late:</b> ${h.backup}</p>`;
      else info.innerHTML = `<h3>How to read the map</h3><p style="margin-top:8px">Datasets on the left go into the four components. Each component then passes its result to other members, shown on the right.</p>
        <p class="sub">Used by the most components</p><ul class="uses">${P.datasets.filter((x) => usedBy(x).length > 2).map((x) => `<li style="display:block"><b>${x.name}</b><br>${usedBy(x).map(code).join(" ")}</li>`).join("")}</ul>`;
    }
    map.addEventListener("click", (e) => {
      const n = e.target.closest(".node");
      sel = n && n.dataset.n !== sel ? n.dataset.n : null;
      show(sel); light(sel);
    });
    map.addEventListener("pointerover", (e) => { const n = e.target.closest(".node"); if (!sel) light(n && n.dataset.n); });
    map.addEventListener("pointerleave", () => light(sel));
    show(null); lines();
    new ResizeObserver(lines).observe(map);
    document.fonts?.ready.then(lines);

    /* tree for one component */
    const leaf = (name, why, share, body, id) => `<details class="leaf"><summary><b>${name}</b><span class="w">${why}</span><span class="share">${share}</span></summary><div class="in">${body}</div></details>`;
    const wanted = new URLSearchParams(location.search).get("c");
    picker($("#tabs"), ["C1", "C2", "C3", "C4"].map((id) => [id, `${id} · ${C[id].member}`, id]), C[wanted] ? wanted : "C1", (id) => {
      const mine = P.datasets.filter((d) => d.use[id]);
      const row = (d) => { const o = usedBy(d).filter((c) => c !== id); return leaf(d.name, d.use[id], o.length ? `also ${o.map(code).join("")}` : "", `<ul class="chips">${params(d.params)}</ul>${facts(d)}`); };
      const branch = (t, rows) => (rows.length ? `<div class="branch"><h4>${t}</h4>${rows.join("")}</div>` : "");
      const c = C[id];
      $("#treeBox").innerHTML = `<div class="${id}"><div class="root"><div><b>${id} · ${c.member}</b><h3>${c.title}</h3><p>${c.plain}</p></div>
        <dl>${c.settings.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}<dt>Judged by</dt><dd>${c.metric}</dd></dl></div>` +
        branch("Data from public sources", mine.filter((d) => d.status !== "build").map(row)) +
        branch("Data this member makes", mine.filter((d) => d.status === "build").map(row)) +
        branch("Comes from other members", P.handoffs.filter((h) => h.to.includes(id)).map((h) => leaf(h.name, h.use[id], `from ${code(h.from)}`, `<ul class="chips">${params(h.params)}</ul><p class="note"><b>If it is late:</b> ${h.backup}</p>`))) +
        branch("Goes to other members", P.handoffs.filter((h) => h.from === id).map((h) => leaf(h.name, h.to.map((t) => h.use[t]).join(" "), `to ${h.to.map(code).join("")}`, `<ul class="chips">${params(h.params)}</ul>`))) + `</div>`;
    });

    /* table */
    const STATUS = { ready: ["ok", "Source checked"], build: ["", "Team will build it"], confirm: ["todo", "To confirm"] };
    picker($("#langPick"), [["all", "All"], ...Object.entries(P.languages)], "all", (l) => {
      $("#dataTable").innerHTML = `<thead><tr><th scope="col">Dataset</th>${["C1", "C2", "C3", "C4"].map((c) => `<th scope="col">${c}</th>`).join("")}<th scope="col">Languages</th><th scope="col">Years</th><th scope="col">Backup</th><th scope="col">Status</th></tr></thead><tbody>` +
        P.datasets.filter((d) => l === "all" || d.lang.includes(l)).map((d) => `<tr><th scope="row">${d.name}</th>${["C1", "C2", "C3", "C4"].map((c) => `<td class="m">${d.use[c] ? code(c) : ""}</td>`).join("")}<td>${langText(d)}</td><td>${d.years}</td><td>${d.backup}</td><td class="${STATUS[d.status][0]}">${STATUS[d.status][1]}</td></tr>`).join("") + "</tbody>";
    });
    $("#openList").innerHTML = P.open.map(([t, d, w]) => `<li><h3>${t}</h3><p>${d}</p><small>${w}</small></li>`).join("");
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
})();
