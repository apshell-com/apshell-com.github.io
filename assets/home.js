/* The home page: rack cables, the AP Shell prompt, the on-call game and post filters. */
const rack = $("#rack"), units = [...document.querySelectorAll(".unit")], lcd = $("#lcd");

/* Cables run from the patch panel, down the side, into each server. */
function drawCables() {
  const box = rack.getBoundingClientRect(), svg = $("#cables");
  const ports = [...document.querySelectorAll(".panel i")];
  svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  const ns = "http://www.w3.org/2000/svg";
  svg.replaceChildren(...units.flatMap((u, i) => {
    const p = ports[ports.length - 1 - i].getBoundingClientRect(), t = u.querySelector(".port").getBoundingClientRect();
    const x = p.left - box.left + p.width / 2, y = p.top - box.top + p.height / 2;
    const tx = t.left - box.left + t.width / 2, ty = t.top - box.top + t.height / 2;
    const lane = box.width - 10 - i * 6, turn = p.bottom - box.top + 8 + i * 2.6, r = 7;
    const d = `M${x} ${y}V${turn - r}Q${x} ${turn} ${x + (lane > x ? r : -r)} ${turn}H${lane - (lane > x ? r : -r)}Q${lane} ${turn} ${lane} ${turn + r}V${ty - r}Q${lane} ${ty} ${lane - r} ${ty}H${tx}`;
    const color = u.style.getPropertyValue("--c");
    return ["cable", "pulse"].map(cls => {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d); path.setAttribute("class", cls); path.setAttribute("stroke", color);
      path.style.setProperty("--d", i);
      if (cls === "pulse") path.setAttribute("pathLength", 100);
      return path;
    });
  }));
}
drawCables();
new ResizeObserver(drawCables).observe(rack);
document.fonts?.ready.then(drawCables);

/* The shell */
const log = $("#log"), cmd = $("#cmd");
const past = []; let at = 0, last = [...log.querySelectorAll("a")].map(a => ({ t: a.textContent, u: a.href }));
function say(...parts) {
  const p = el("p", {}, ...parts);
  log.append(p);
  while (log.children.length > 120) log.firstChild.remove();
  log.scrollTop = log.scrollHeight;
  return p;
}
const bad = t => { say(t).className = "bad"; };
const dim = t => { say(t).className = "dim"; };
function listItems(items, none) {
  if (!items.length) return dim(none);
  last = items.slice(0, 8);
  last.forEach((i, n) => say(`${n + 1}  `, el("a", { href: i.u, textContent: i.t })));
  dim(items.length > 8 ? `Showing 8 of ${items.length}. Add a word to narrow it down.` : "Type Open and a number, or click one.");
}
const blink = u => { u.classList.remove("ping"); void u.offsetWidth; u.classList.add("ping"); };

const commands = {
  "help": { about: "Show this list", run() {
    Object.entries(commands).filter(([, c]) => c.about).forEach(([n, c]) =>
      say(el("button", { type: "button", className: "run", textContent: n, onclick: () => run(n) }), "  " + c.about));
  } },
  "Get-Post": { about: "List posts, such as Get-Post azure", async run(a) {
    listItems(search((await load()).filter(i => i.y === "Post"), a), "No posts match. Try Get-Post on its own.");
  } },
  "Get-Script": { about: "List scripts, such as Get-Script disk", async run(a) {
    listItems(search((await load()).filter(i => i.y === "Script"), a), "No scripts match. Try Get-Script on its own.");
  } },
  "Get-Tool": { about: "List tools, such as Get-Tool cron", async run(a) {
    listItems(search((await load()).filter(i => i.y === "Tool"), a), "No tools match. Try Get-Tool on its own.");
  } },
  "Get-Random": { about: "Pick a post for me", async run() {
    const posts = (await load()).filter(i => i.y === "Post"), i = posts[Math.floor(Math.random() * posts.length)];
    if (i) { last = [i]; say("1  ", el("a", { href: i.u, textContent: i.t })); dim(i.d); }
  } },
  "Test-Connection": { about: "Ping every server in the rack", async run() {
    for (const u of units) {
      blink(u);
      say(`Reply from ${u.dataset.name}: ${u.dataset.count} ${u.dataset.count === "1" ? "post" : "posts"}`);
      if (!calm.matches) await wait(160);
    }
    say(`Packets sent ${units.length}, received ${units.length}, lost 0`);
  } },
  "Restart-Rack": { about: "Turn it off and on again", async run() {
    if (game) return bad("You can't restart the rack while you're on call.");
    lcd.textContent = "Restarting";
    for (const u of units) { u.classList.add("off"); if (!calm.matches) await wait(110); }
    await wait(calm.matches ? 100 : 500);
    for (const u of units) { u.classList.remove("off"); blink(u); if (!calm.matches) await wait(160); }
    lcd.textContent = "All systems up";
    say("Fixed it. Whatever it was.");
  } },
  "Start-OnCall": { about: "Play the on-call game", run() { startGame(); } },
  "Set-Theme": { about: "Use dark or light", run(a) {
    const t = a.toLowerCase();
    if (t !== "dark" && t !== "light") return bad("Type Set-Theme dark or Set-Theme light.");
    setTheme(t); say(`Theme set to ${t}.`);
  } },
  "Open": { about: "Open a result, such as Open 1", run(a) {
    const i = last[parseInt(a, 10) - 1];
    i ? (say(`Opening ${i.t}`), location.href = i.u) : bad("Nothing to open yet. List some posts first with Get-Post.");
  } },
  "Clear-Host": { about: "Clear the screen", run() { log.replaceChildren(); } },
  "Get-Date": { run() { say(new Date().toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })); } },
  "whoami": { run() { say("apshell\\visitor"); dim("Not a domain admin. Nobody should be, most of the time."); } },
  "Get-Uptime": { run() { say(`This page has been up for ${Math.round(performance.now() / 1000)} seconds. A personal best.`); } },
  "sudo": { run() { say("Wrong shell. Right idea."); } },
  "rm": { run() { say("Nice try. The backups are fine."); dim("They are tested, too."); } },
  "coffee": { run() { say("Brewing. Please don't deploy anything until it's done."); } },
  "exit": { run() { say("You can log out, but the pager stays on."); } },
  "Get-Secret": { run() { say("It was DNS."); } },
};
const alias = { "?": "help", "get-help": "help", "get-command": "help", "ls": "Get-Post", "dir": "Get-Post", "gci": "Get-Post", "cls": "Clear-Host", "clear": "Clear-Host", "ping": "Test-Connection", "start": "Open", "ii": "Open", "date": "Get-Date", "uptime": "Get-Uptime", "restart-computer": "Restart-Rack", "reboot": "Restart-Rack", "remove-item": "rm", "del": "rm", "logout": "exit", "quit": "exit", "random": "Get-Random", "play": "Start-OnCall", "game": "Start-OnCall" };
const names = Object.keys(commands);
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
  return d[a.length][b.length];
}
let busy = false;
async function run(line) {
  line = line.trim();
  if (!line || busy) return;
  busy = true;
  past.push(line); at = past.length;
  say(`PS C:\\> ${line}`).className = "typed";
  const [word, ...rest] = line.split(/\s+/), key = word.toLowerCase();
  const name = alias[key] || names.find(n => n.toLowerCase() === key);
  try {
    if (name) await commands[name].run(rest.join(" "));
    else {
      bad(`${word} : The term '${word}' is not recognized as a command.`);
      const near = names.filter(n => commands[n].about).sort((a, b) => distance(key, a.toLowerCase()) - distance(key, b.toLowerCase()))[0];
      dim(distance(key, near.toLowerCase()) < 5 ? `Did you mean ${near}?` : "Type help to see what works.");
    }
  } finally { busy = false; }
}
$("#cli").addEventListener("submit", e => { e.preventDefault(); const v = cmd.value; cmd.value = ""; run(v); });
cmd.addEventListener("keydown", e => {
  if (e.key === "ArrowUp" && at > 0) { e.preventDefault(); cmd.value = past[--at]; }
  if (e.key === "ArrowDown" && at < past.length) { e.preventDefault(); cmd.value = past[++at] || ""; }
  if (e.key === "Tab" && !e.shiftKey && cmd.value.trim()) {
    const hit = names.find(n => n.toLowerCase().startsWith(cmd.value.toLowerCase()) && n !== cmd.value);
    if (hit) { e.preventDefault(); cmd.value = hit; }
  }
});
document.querySelectorAll(".try button").forEach(b => b.addEventListener("click", () => run(b.textContent)));

/* On call: servers fail, you click them back up. Last the whole shift to complete it. Three outages fail it. */
const SHIFT = 45, LOCK = 1200, tap = matchMedia("(pointer: coarse)").matches ? "Tap" : "Click";
let game = null;
const btn = $("#oncall");
function best(v) {
  try { if (v !== undefined) localStorage.setItem("oncall", v); return +localStorage.getItem("oncall") || 0; } catch (e) { return 0; }
}
/* Only the count is read out. The clock is hidden from screen readers, or it would speak every second. */
function show() { lcd.replaceChildren(`Fixed ${game.fixed}, down ${game.down} of 3`, el("span", { className: "clock", ariaHidden: "true", textContent: `${game.left}s` })); }
function startGame() {
  if (game) return;
  closeReport();
  game = { fixed: 0, down: 0, left: SHIFT, timers: new Map() };
  rack.classList.add("playing");
  btn.textContent = "End shift";
  units.forEach(u => u.setAttribute("role", "button"));
  say(`You're on call for ${SHIFT} seconds. ${tap} a server when it turns amber, before it goes down. Three outages end the shift.`);
  /* On a touch screen, jump straight there, so the servers aren't moving when you tap. */
  if (tap === "Tap") rack.querySelector("ul").scrollIntoView({ block: "start", behavior: "instant" });
  else rack.scrollIntoView({ block: "nearest", behavior: calm.matches ? "auto" : "smooth" });
  show();
  game.next = setTimeout(fail, 900);
  game.clock = setInterval(() => { game.left--; show(); if (game.left <= 0) endGame("done"); }, 1000);
}
function fail() {
  if (!game) return;
  const up = units.filter(u => !game.timers.has(u));
  if (up.length) {
    const u = up[Math.floor(Math.random() * up.length)], life = Math.max(1300, 3400 - game.fixed * 70);
    u.classList.add("warn");
    u.style.setProperty("--life", life + "ms");
    game.timers.set(u, setTimeout(() => {
      u.classList.replace("warn", "down");
      game.down++; show();
      if (game.down >= 3) return endGame("failed");
      game.timers.set(u, setTimeout(() => { u.classList.remove("down"); game.timers.delete(u); }, 1200));
    }, life));
  }
  game.next = setTimeout(fail, Math.max(560, 1500 - game.fixed * 38));
}
/* How the shift went: stars out of 5, a headline and a remark. */
function verdict(how, n, down) {
  if (how === "done") return [[5, "Flawless shift", "Not one outage. The whole team owes you a coffee."], [4, "Great shift", "One slipped past you, and nobody even opened a ticket."], [3, "Shift complete", "It got close, but you kept the lights on."]][down];
  if (how === "left") return n ? [0, "You left early", "The servers are fine. Stay for the whole shift to get a rating."] : [0, "That was quick", "You clocked off before fixing anything. No judgement."];
  if (n >= 25) return [2, "So close", "You handled a lot before it got away from you. One more try?"];
  if (n >= 8) return [1, "Shift failed", "Good effort. Watch for amber and go for the shortest red bar first."];
  return [1, "Shift failed", `Everyone's first on-call goes like this. ${tap} a server as soon as it turns amber.`];
}
/* The report covers the rack, so a late click can't open a topic. Its buttons wait a moment for the same reason. */
let report = null;
function closeReport() {
  if (!report) return;
  report.remove(); report = null;
  [...rack.children].forEach(x => { x.inert = false; });
  lcd.textContent = "All systems up";
}
function openReport(how, n, down, old) {
  const [stars, title, remark] = verdict(how, n, down);
  const again = el("button", { type: "button", textContent: "Play again", disabled: true }), back = el("button", { type: "button", className: "quiet", textContent: "Back to the rack", disabled: true });
  const head = el("h2", { id: "report-title", textContent: title, tabIndex: -1 });
  report = el("div", { id: "report" });
  report.setAttribute("role", "group"); report.setAttribute("aria-labelledby", "report-title");
  if (stars) {
    const row = el("p", { className: "stars" }); row.setAttribute("role", "img"); row.setAttribute("aria-label", `${stars} out of 5 stars`);
    for (let i = 1; i <= 5; i++) row.append(el("span", { className: i <= stars ? "on" : "", textContent: "★" }));
    report.append(row);
  }
  report.append(head, el("p", { textContent: remark }), el("p", { className: "tallies", textContent: `Fixed ${n}, outages ${down}. ` + (n > old ? "That's your best yet." : `Your best is ${old}.`) }), el("div", { className: "report-go" }, again, back));
  [...rack.children].forEach(x => { x.inert = true; });
  rack.append(report);
  head.focus({ preventScroll: true });
  if (tap === "Tap") rack.scrollIntoView({ block: "center", behavior: "instant" });
  setTimeout(() => { again.disabled = back.disabled = false; }, LOCK);
  again.addEventListener("click", startGame);
  back.addEventListener("click", () => { closeReport(); btn.focus({ preventScroll: true }); });
}
addEventListener("keydown", e => { if (e.key === "Escape") report?.querySelector(".quiet:not(:disabled)")?.click(); });
function endGame(how = "left") {
  if (!game) return;
  const n = game.fixed, down = game.down, old = best();
  clearTimeout(game.next); clearInterval(game.clock);
  game.timers.forEach(clearTimeout);
  game = null;
  rack.classList.remove("playing");
  units.forEach(u => { u.classList.remove("warn", "down"); u.removeAttribute("role"); });
  btn.textContent = "Go on call";
  if (n > old) best(n);
  const [stars, title] = verdict(how, n, down);
  openReport(how, n, down, old);
  say(`${title}${stars ? `, ${stars} out of 5 stars` : ""}. You fixed ${n} ${n === 1 ? "server" : "servers"}. ` + (n > old ? "That's your best shift yet." : `Your best is ${old}.`));
}
btn.addEventListener("click", () => game ? endGame() : startGame());
units.forEach(u => {
  const act = e => {
    if (!game) return;
    e.preventDefault();
    if (!u.classList.contains("warn")) return;
    clearTimeout(game.timers.get(u)); game.timers.delete(u);
    u.classList.remove("warn"); blink(u);
    game.fixed++; show();
  };
  u.addEventListener("click", act);
  u.addEventListener("keydown", e => { if (game && e.key === " ") act(e); });
});

/* Post filters */
const cards = [...document.querySelectorAll("#grid > li")], cats = $("#cats"), more = $("#more");
let cat = "", all = false;
function drawCards() {
  const hits = cards.filter(c => !cat || c.dataset.cat === cat);
  cards.forEach(c => { c.hidden = !hits.includes(c) || (!all && hits.indexOf(c) >= 6); });
  more.hidden = all || hits.length <= 6;
  $("#none").hidden = hits.length > 0;
}
cats.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  cat = b.dataset.cat; all = false;
  cats.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
  drawCards();
});
more.addEventListener("click", () => {
  const next = cards.filter(c => !cat || c.dataset.cat === cat)[6];
  all = true; drawCards(); next?.querySelector("a").focus();
});
cats.hidden = false;
drawCards();
