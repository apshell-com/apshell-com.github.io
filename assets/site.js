const $ = s => document.querySelector(s);
const root = document.documentElement;
function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}

/* Light and dark */
const themeBtn = $("#theme");
function label() { themeBtn.textContent = root.dataset.theme === "dark" ? "Light mode" : "Dark mode"; }
themeBtn.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  label();
});
label();

/* Menu on small screens */
const menu = $("#menu"), shade = $("#shade");
function setMenu(open) {
  document.body.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  shade.hidden = !open;
  if (open) $("#side nav a").focus();
}
menu.addEventListener("click", () => setMenu(!document.body.classList.contains("open")));
shade.addEventListener("click", () => setMenu(false));

/* Search */
const q = $("#q"), found = $("#found");
let index;
async function load() {
  if (!index) index = fetch(document.body.dataset.base + "/search.json").then(r => r.json()).catch(() => { index = null; return []; });
  return index;
}
const norm = s => s.toLowerCase().replace(/[-_]/g, " ");
q.addEventListener("focus", load);
q.addEventListener("input", async () => {
  const items = await load();
  const words = norm(q.value).split(/\s+/).filter(Boolean);
  if (!words.length) { found.hidden = true; return; }
  const hits = items.filter(i => words.every(w => norm(`${i.t} ${i.d} ${i.k}`).includes(w)));
  found.replaceChildren(...hits.slice(0, 8).map(i => el("a", { href: i.u },
    el("strong", { textContent: i.t }), el("span", { textContent: i.y }), el("small", { textContent: i.d }))));
  if (!hits.length) found.append(el("p", { textContent: "Nothing matches. Try a shorter word, such as disk." }));
  found.hidden = false;
});
q.addEventListener("keydown", e => {
  const links = [...found.querySelectorAll("a")];
  if (found.hidden || !links.length) return;
  if (e.key === "Enter") links[0].click();
  if (e.key === "ArrowDown") { e.preventDefault(); links[0].focus(); }
});
found.addEventListener("keydown", e => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const links = [...found.querySelectorAll("a")], n = links.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
  (n < 0 ? q : links[Math.min(n, links.length - 1)]).focus();
});
addEventListener("click", e => { if (!e.target.closest(".search")) found.hidden = true; });
addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if (!found.hidden) { found.hidden = true; q.focus(); }
    if (document.body.classList.contains("open")) { setMenu(false); menu.focus(); }
  } else if (e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
});

/* Posts: contents list and copy buttons */
const heads = [...document.querySelectorAll(".post .body h2[id]")];
if (heads.length > 1) {
  const toc = $("#toc");
  toc.append(el("ul", {}, ...heads.map(h => el("li", {}, el("a", { href: "#" + h.id, textContent: h.textContent })))));
  toc.hidden = false;
}
document.querySelectorAll(".body div.highlighter-rouge").forEach(box => {
  const b = el("button", { type: "button", className: "copy", textContent: "Copy" });
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(box.querySelector("code").textContent); b.textContent = "Copied"; }
    catch (e) { b.textContent = "Select the text to copy it"; }
    setTimeout(() => { b.textContent = "Copy"; }, 2000);
  });
  box.append(b);
});
document.querySelectorAll(".body table").forEach(t => { const w = el("div", { className: "scroll", tabIndex: 0 }); t.replaceWith(w); w.append(t); });

/* Filter tabs on Scripts and Projects */
const bar = $("#filters");
if (bar) {
  const groups = [...document.querySelectorAll("[data-group]")];
  const draw = () => {
    const now = groups.some(g => g.dataset.group === location.hash.slice(1)) ? location.hash.slice(1) : "all";
    groups.forEach(g => { g.hidden = now !== "all" && g.dataset.group !== now; });
    bar.querySelectorAll("a").forEach(a => a.hash === "#" + now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  };
  bar.append(el("a", { href: "#all", textContent: "All" }), ...groups.map(g => el("a", { href: "#" + g.dataset.group, textContent: g.querySelector("h2").textContent })));
  bar.hidden = false;
  addEventListener("hashchange", draw);
  draw();
}
