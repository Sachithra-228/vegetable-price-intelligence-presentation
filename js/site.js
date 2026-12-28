/* Navbar and helpers shared by the project pages. The slides have their own script (app.js). */
(() => {
  const P = window.PROJECT, C = P.components;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const code = (id) => `<span class="code ${id}" title="${C[id].title}">${id}</span>`;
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
  const edge = () => nav.classList.toggle("stuck", scrollY > 8);
  addEventListener("scroll", edge, { passive: true }); edge();
  $("#footGroup").textContent = `Group ${P.group}`;

  /* one-of-many buttons */
  function picker(box, items, start, onPick) {
    box.innerHTML = items.map(([v, t, cls]) => `<button class="pick ${cls || ""}" data-v="${v}">${t}</button>`).join("");
    const pick = (v) => { $$("button", box).forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v)); onPick(v); };
    box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b.dataset.v); });
    pick(start);
    return pick;
  }

  window.SITE = { $, $$, code, picker };
})();
