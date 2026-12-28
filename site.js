const $ = s => document.querySelector(s);
function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
const repoUrl = i => `https://github.com/${OWNER}/${encodeURIComponent(i.repo)}`;
function codeUrl(i) {
  if (i.url) return i.url;
  if (!i.path) return repoUrl(i);
  // HEAD always points at the repo's default branch (main or master).
  const kind = /\.\w+$/.test(i.path) ? "blob" : "tree";
  return `${repoUrl(i)}/${kind}/HEAD/${i.path.split("/").map(encodeURIComponent).join("/")}`;
}
const mainUrl = i => i.site || codeUrl(i);
const matches = (i, q) => q.toLowerCase().split(/\s+/).filter(Boolean)
  .every(w => `${i.name} ${i.does} ${i.group} ${i.repo || ""}`.toLowerCase().replace(/[-_]/g, " ").includes(w.replace(/[-_]/g, " ")));

function row(i, code) {
  const li = el("li", {},
    el("a", { href: mainUrl(i), textContent: i.name, className: code ? "name code" : "name" }),
    el("span", { textContent: i.does, className: "does" }));
  if (i.site) li.append(el("a", { href: repoUrl(i), textContent: "View code", className: "extra" }));
  return li;
}

/* Lists on the Scripts, Projects and Notes pages, with filter buttons. */
const list = $("[data-list]");
if (list) {
  const kind = list.dataset.list;
  const items = { scripts: SCRIPTS, projects: PROJECTS, notes: NOTES }[kind];
  const groups = [...new Set(items.map(i => i.group))];
  const slug = g => g.toLowerCase().replace(/\s+/g, "-");
  const bar = $("#filters"), box = $("#find"), count = $("#count");
  const current = () => groups.find(g => slug(g) === location.hash.slice(1)) || "";
  function draw() {
    const g = current(), q = box ? box.value : "";
    bar.replaceChildren(...["", ...groups].map(x => {
      const a = el("a", { href: "#" + (x ? slug(x) : "all"), textContent: x || "All" });
      if (x === g) a.setAttribute("aria-current", "true");
      return a;
    }));
    const hits = items.filter(i => (!g || i.group === g) && matches(i, q));
    list.replaceChildren(...groups.filter(x => hits.some(i => i.group === x)).map(x =>
      el("section", { className: "group" }, el("h2", { textContent: x }),
        el("ul", { className: "rows" }, ...hits.filter(i => i.group === x).map(i => row(i, kind === "scripts"))))));
    if (!hits.length) list.append(el("p", { textContent: "Nothing matches. Try a shorter word, or choose All." }));
    if (count) count.textContent = `${hits.length} of ${items.length} shown`;
  }
  addEventListener("hashchange", () => {
    const refocus = bar.contains(document.activeElement);
    draw();
    if (refocus) bar.querySelector("[aria-current]").focus();
  });
  if (box) box.addEventListener("input", draw);
  draw();
}

/* The prompt on the home page. */
const prompt = $("#prompt");
if (prompt) {
  const out = $("#results"), msg = $("#message");
  const all = [
    ...SCRIPTS.map(i => ({ ...i, type: "Script" })),
    ...PROJECTS.map(i => ({ ...i, type: "Project" })),
    ...NOTES.map(i => ({ ...i, type: i.group === "Blog" ? "Blog post" : "Note" })),
  ];
  let hits = [];
  function draw() {
    const q = prompt.value.trim();
    hits = q ? all.filter(i => matches(i, q)) : PICKS.map(n => all.find(i => i.name === n)).filter(Boolean);
    const shown = hits.slice(0, 6);
    out.replaceChildren(...shown.map(i => el("li", {}, el("a", { href: mainUrl(i) },
      el("span", { className: "r-name", textContent: i.name }),
      el("span", { className: "r-does", textContent: i.does }),
      el("span", { className: "r-type", textContent: i.type })))));
    msg.textContent = !q ? "A few good places to start:"
      : !hits.length ? "Nothing matches. Try a shorter word, such as disk or Azure."
      : hits.length > 6 ? `Showing 6 of ${hits.length} matches. Keep typing to narrow it down.`
      : `${hits.length} ${hits.length === 1 ? "match" : "matches"}. Press Enter to open the first.`;
  }
  prompt.addEventListener("input", draw);
  $("#ask").addEventListener("submit", e => {
    e.preventDefault();
    if (prompt.value.trim() && hits[0]) location.href = mainUrl(hits[0]);
  });
  draw();

  const groups = [...new Set(SCRIPTS.map(i => i.group))];
  $("#platforms").append(...groups.map(g => el("li", {},
    el("a", { href: "scripts.html#" + g.toLowerCase().replace(/\s+/g, "-") },
      el("strong", { textContent: g }),
      el("span", { textContent: `${SCRIPTS.filter(i => i.group === g).length} scripts` })))));
}
