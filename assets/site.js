const $ = s => document.querySelector(s);
const root = document.documentElement, base = document.body.dataset.base;
function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wait = ms => new Promise(r => setTimeout(r, ms));
const norm = s => s.toLowerCase().replace(/[-_]/g, " ");

/* Light and dark */
const themeBtn = $("#theme");
function setTheme(t) {
  if (t) { root.dataset.theme = t; try { localStorage.setItem("theme", t); } catch (e) {} }
  themeBtn.textContent = root.dataset.theme === "dark" ? "Light" : "Dark";
  themeBtn.setAttribute("aria-label", `Switch to ${themeBtn.textContent.toLowerCase()} mode`);
}
themeBtn.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));
setTheme();

/* Menu on small screens */
const menu = $("#menu"), nav = $("#nav");
function setMenu(open) { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); }
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));

/* Search palette */
const palette = $("#palette"), q = $("#q"), found = $("#found");
let index;
function load() {
  if (!index) index = fetch(base + "/search.json").then(r => r.json()).catch(() => { index = null; return []; });
  return index;
}
const search = (items, text) => {
  const words = norm(text).split(/\s+/).filter(Boolean);
  return items.filter(i => words.every(w => norm(`${i.t} ${i.d} ${i.k}`).includes(w)));
};
async function drawSearch() {
  const items = await load();
  const hits = q.value.trim() ? search(items, q.value).slice(0, 9) : items.filter(i => i.y === "Post").slice(0, 6);
  found.replaceChildren(...hits.map(i => el("a", { href: i.u },
    el("strong", { textContent: i.t }), el("span", { textContent: i.y }), el("small", { textContent: i.d }))));
  if (!hits.length) found.append(el("p", { textContent: "Nothing matches. Try a shorter word, such as disk." }));
}
function openSearch() { if (!palette.open) { palette.showModal(); q.select(); drawSearch(); } }
$("#find").addEventListener("click", openSearch);
q.addEventListener("input", drawSearch);
palette.addEventListener("click", e => { if (e.target === palette || e.target.closest("a")) palette.close(); });
palette.addEventListener("keydown", e => {
  const links = [...found.querySelectorAll("a")], n = links.indexOf(document.activeElement);
  if (e.key === "Enter" && document.activeElement === q && links[0]) { e.preventDefault(); links[0].click(); }
  if (e.key === "ArrowDown") { e.preventDefault(); links[Math.min(n + 1, links.length - 1)]?.focus(); }
  if (e.key === "ArrowUp") { e.preventDefault(); (n > 0 ? links[n - 1] : q).focus(); }
});
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
  else if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  else if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); }
});

/* Posts: contents list, reading progress, copy buttons */
const heads = [...document.querySelectorAll(".post .body h2[id]")];
if (heads.length > 1) {
  const toc = $("#toc");
  toc.append(el("ul", {}, ...heads.map(h => el("li", {}, el("a", { href: "#" + h.id, textContent: h.textContent })))));
  toc.hidden = false;
  const links = [...toc.querySelectorAll("a")];
  const mark = () => {
    let n = heads.filter(h => h.getBoundingClientRect().top < 140).length - 1;
    links.forEach((a, i) => i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
}
const bar = $("#progress"), body = $(".post .body");
if (bar && body) {
  const move = () => {
    const r = body.getBoundingClientRect();
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, (100 - r.top) / Math.max(1, r.height - innerHeight + 200)))})`;
  };
  addEventListener("scroll", move, { passive: true });
  move();
}
document.querySelectorAll(".body div.highlighter-rouge").forEach(box => {
  const lang = [...box.classList].find(c => c.startsWith("language-"))?.slice(9);
  const names = { powershell: "PowerShell", bash: "Bash", yaml: "YAML", hcl: "Terraform", text: "Text" };
  const b = el("button", { type: "button", textContent: "Copy" });
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(box.querySelector("code").textContent); b.textContent = "Copied"; }
    catch (e) { b.textContent = "Select the text to copy it"; }
    setTimeout(() => { b.textContent = "Copy"; }, 2000);
  });
  box.prepend(el("div", { className: "code-top" }, el("span", { textContent: names[lang] || "Code" }), b));
});
document.querySelectorAll(".body table").forEach(t => { const w = el("div", { className: "scroll", tabIndex: 0 }); t.replaceWith(w); w.append(t); });

/* Filters on Scripts and Projects */
const filters = $("#filters");
if (filters) {
  const groups = [...document.querySelectorAll("[data-group]")], narrow = $("#narrow");
  const draw = () => {
    const now = groups.some(g => g.dataset.group === location.hash.slice(1)) ? location.hash.slice(1) : "all";
    const words = norm(narrow ? narrow.value : "").split(/\s+/).filter(Boolean);
    groups.forEach(g => {
      let any = false;
      g.querySelectorAll(".tile").forEach(t => {
        t.hidden = !words.every(w => norm(t.dataset.text).includes(w));
        any = any || !t.hidden;
      });
      g.hidden = !any || (now !== "all" && g.dataset.group !== now);
    });
    $("#none").hidden = groups.some(g => !g.hidden);
    filters.querySelectorAll("a").forEach(a => a.hash === "#" + now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  };
  filters.append(el("a", { href: "#all", textContent: "All" }), ...groups.map(g => {
    const a = el("a", { href: "#" + g.dataset.group, className: "plug", textContent: g.querySelector("h2").textContent });
    a.style.setProperty("--c", g.style.getPropertyValue("--c"));
    return a;
  }));
  filters.hidden = false;
  addEventListener("hashchange", draw);
  if (narrow) narrow.addEventListener("input", draw);
  draw();
}

/* Visitor statistics. Counts each name once per page view. Does nothing if GoatCounter is blocked or not on the page. */
const counted = new Set();
function tally(path, title) {
  const s = document.querySelector("script[data-goatcounter]");
  if (!s || counted.has(path)) return;
  counted.add(path);
  const send = () => window.goatcounter?.count?.({ path, title, event: true });
  window.goatcounter?.count ? send() : s.addEventListener("load", send, { once: true });
}
