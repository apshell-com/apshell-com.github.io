/* The lab on the home page: a network map, a pipeline and a quiz. Uses $, el, calm, wait, say, dim and commands from the other scripts. */

/* ---------- Network: traffic takes the shortest path that still works ---------- */
const NODES = { net: ["Internet", 230, 30], fa: ["Firewall A", 110, 144], fb: ["Firewall B", 350, 144], sa: ["Switch A", 110, 264], sb: ["Switch B", 350, 264],
  web: ["Web", 58, 434, "#4cc9f0"], db: ["Database", 173, 434, "#ffc933"], nas: ["Files", 288, 434, "#6fdc8c"], bak: ["Backup", 402, 434, "#ff85b3"] };
const CABLES = [["net", "fa"], ["net", "fb"], ["fa", "sa"], ["fb", "sb"], ["sa", "sb"], ["sa", "web"], ["sb", "web"], ["sa", "db"], ["sb", "db"], ["sa", "nas"], ["sb", "nas"], ["sb", "bak"]].map(([a, b]) => ({ a, b, cut: false }));
const SERVERS = ["web", "db", "nas", "bak"], svgNS = "http://www.w3.org/2000/svg", map = $("#map");
function sv(tag, attrs, ...kids) {
  const e = document.createElementNS(svgNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  e.append(...kids);
  return e;
}
const cableName = c => `${NODES[c.a][0]} to ${NODES[c.b][0]}`;
function route(to) {
  const from = { net: null }, queue = ["net"];
  while (queue.length) {
    const n = queue.shift();
    if (n === to) break;
    for (const c of CABLES) {
      if (c.cut || (c.a !== n && c.b !== n)) continue;
      const next = c.a === n ? c.b : c.a;
      if (!(next in from) && (!SERVERS.includes(next) || next === to)) { from[next] = n; queue.push(next); }
    }
  }
  if (!(to in from)) return null;
  const path = [to];
  while (from[path[0]]) path.unshift(from[path[0]]);
  return path;
}
CABLES.forEach(c => {
  const [, x1, y1] = NODES[c.a], [, x2, y2] = NODES[c.b], line = { x1, y1, x2, y2 };
  c.line = sv("line", { ...line, class: "wire" });
  c.g = sv("g", { class: "link", role: "button", tabindex: 0 }, sv("line", { ...line, class: "grab" }), c.line, sv("path", { class: "snip", d: `M${(x1 + x2) / 2 - 8} ${(y1 + y2) / 2 - 8}l16 16m0-16l-16 16` }));
  c.g.addEventListener("click", () => toggle(c));
  c.g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(c); } });
  map.append(c.g);
});
const flow = sv("g", { class: "flow" });
map.append(flow);
Object.entries(NODES).forEach(([id, [name, x, y, color]]) => {
  const w = color ? 104 : 116, g = sv("g", { class: "node" }, sv("rect", { x: x - w / 2, y: y - 21, width: w, height: 42, rx: 6 }), sv("text", { x: color ? x + 4 : x, y: y + 6 }));
  g.lastChild.textContent = name;
  if (color) g.append(sv("rect", { x: x - w / 2, y: y - 21, width: 6, height: 42, style: `fill:${color}`, class: "tab" }), sv("text", { x, y: y + 41, class: "state" }));
  NODES[id].g = g;
  map.append(g);
});
function drawNet(changed) {
  const paths = Object.fromEntries(SERVERS.map(s => [s, route(s)])), up = SERVERS.filter(s => paths[s]), down = SERVERS.filter(s => !paths[s]);
  CABLES.forEach(c => {
    const used = SERVERS.some(s => paths[s]?.some((n, i) => i && ((paths[s][i - 1] === c.a && n === c.b) || (paths[s][i - 1] === c.b && n === c.a))));
    c.g.setAttribute("class", "link" + (c.cut ? " cut" : used ? " used" : ""));
    c.g.setAttribute("aria-label", `Cable, ${cableName(c)}, ${c.cut ? "cut. Repair it" : "connected. Cut it"}`);
  });
  flow.replaceChildren();
  SERVERS.forEach((s, i) => {
    const g = NODES[s].g, p = paths[s];
    g.setAttribute("class", "node" + (p ? "" : " dead"));
    g.querySelector(".state").textContent = p ? "Online" : "Offline";
    if (!p || calm.matches) return;
    const d = "M" + p.map(n => `${NODES[n][1]} ${NODES[n][2]}`).join("L");
    for (let k = 0; k < 2; k++) flow.append(sv("circle", { r: 5.5, fill: NODES[s][3] }, sv("animateMotion", { path: d, dur: `${1.1 + p.length * 0.45}s`, begin: `${-(i * 0.37 + k * (0.55 + p.length * 0.225))}s`, repeatCount: "indefinite" })));
  });
  $("#net-lcd").textContent = `${up.length} of 4 servers online`;
  $("#net-lcd").classList.toggle("alarm", down.length > 0);
  const names = down.map(s => NODES[s][0]), list = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0];
  $("#net-tip").textContent = !changed ? "" : down.length === 4 ? "Everything is offline. Time to find the crash cart."
    : down.length === 1 && down[0] === "bak" && CABLES[11].cut ? "Backup is offline. It has only one cable, so nothing could take over. That's a single point of failure."
    : down.length ? `${list} ${names.length > 1 ? "are" : "is"} offline. No working path is left.`
    : CABLES.some(c => c.cut) ? "Everyone is still online. The traffic found another way." : "All cables are connected.";
}
function toggle(c) { c.cut = !c.cut; drawNet(true); }
$("#net-fix").addEventListener("click", () => { CABLES.forEach(c => { c.cut = false; }); drawNet(true); });
$("#net-break").addEventListener("click", () => { const ok = CABLES.filter(c => !c.cut); if (ok.length) toggle(ok[Math.floor(Math.random() * ok.length)]); });
drawNet();

/* ---------- Pipeline: you give the approval, and sometimes it fails ---------- */
const STAGES = [["Build", "Compiling and packing"], ["Test", "Running 128 tests"], ["Plan", "2 to add, 1 to change, 0 to destroy"], ["Approve", "Waiting for you"], ["Deploy", "Rolling out"]];
const FAILS = { Build: ["A missing comma on line 42", "The build agent ran out of disk"], Test: ["One test fails, but only on Tuesdays", "It worked on my machine"], Deploy: ["The health check timed out, so it rolled back", "It was DNS"] };
const stages = $("#stages"), pipeBtn = $("#pipe-go"), pipeLcd = $("#pipe-lcd");
stages.append(...STAGES.map(([n]) => el("li", {}, el("span", { className: "light" }), el("strong", { textContent: n }), el("span", { className: "note" }))));
let running = false, approve = null, shipped = 0;
function stage(i, cls, note) { const li = stages.children[i]; li.className = cls; li.querySelector(".note").textContent = note; }
async function runPipeline() {
  if (running) return;
  running = true;
  STAGES.forEach((_, i) => stage(i, "", ""));
  pipeLcd.classList.remove("alarm");
  pipeBtn.disabled = true;
  const bad = Math.random() < 0.3 ? ["Build", "Test", "Deploy"][Math.floor(Math.random() * 3)] : "";
  let ok = true;
  for (let i = 0; i < STAGES.length; i++) {
    const [name, note] = STAGES[i];
    stage(i, "busy", note);
    pipeLcd.textContent = name === "Approve" ? "Waiting for approval" : `${name} is running`;
    if (name === "Approve") {
      const friday = new Date().getDay() === 5;
      stage(i, "busy", friday ? "It's Friday. Are you sure?" : "Read the plan, then decide");
      pipeBtn.disabled = false;
      pipeBtn.textContent = friday ? "Approve anyway" : "Approve";
      await new Promise(r => { approve = r; });
      approve = null;
      pipeBtn.disabled = true;
      stage(i, "done", "Approved by you");
      continue;
    }
    await wait(calm.matches ? 500 : 1100 + Math.random() * 500);
    if (name === bad) { stage(i, "failed", FAILS[name][Math.floor(Math.random() * 2)]); ok = false; break; }
    stage(i, "done", name === "Plan" ? note : "Passed");
  }
  if (ok) { stage(4, "done", "Live, with no downtime"); shipped++; }
  pipeLcd.textContent = ok ? `Deployed. ${shipped} shipped today` : "Stopped. Nothing reached users";
  pipeLcd.classList.toggle("alarm", !ok);
  pipeBtn.textContent = ok ? "Ship another" : "Fix it and retry";
  pipeBtn.disabled = false;
  running = false;
}
pipeBtn.addEventListener("click", () => approve ? approve() : runPipeline());

/* ---------- Quiz: the first answer is the right one, and they are shuffled ---------- */
const QUIZ = [
  ["Get-Service | Where-Object Status -eq 'Stopped'", ["Lists services that aren't running", "Stops every running service", "Restarts services that failed"], "It only reads and filters. Nothing gets stopped or started."],
  ["terraform plan", ["Shows what would change", "Applies the changes", "Deletes unused resources"], "A plan changes nothing in your cloud. terraform apply does that."],
  ["repadmin /replsummary", ["Summarizes AD replication health", "Forces replication everywhere", "Removes a domain controller"], "It's a safe first check when a change isn't showing up at every site."],
  ["kubectl get pods -A", ["Lists pods in every namespace", "Adds a new pod", "Restarts all pods"], "The -A is short for --all-namespaces."],
  ["Test-NetConnection web01 -Port 443", ["Checks whether a TCP port answers", "Opens port 443 in the firewall", "Measures download speed"], "It's quicker than installing Telnet to test a port."],
  ["docker system prune", ["Removes unused containers, networks and images", "Stops all running containers", "Updates Docker"], "It asks first. By default it leaves volumes alone, so your data stays."],
  ["chmod 640 app.conf", ["Owner edits, group reads, others get nothing", "Everyone can read and run it", "Only root can open it"], "6 is read and write, 4 is read, and 0 is nothing."],
  ["Get-ChildItem C:\\Logs -Recurse | Remove-Item -WhatIf", ["Shows what would be deleted", "Deletes all the logs", "Zips the log folder"], "-WhatIf is the best habit in PowerShell. Without it, those files are gone."],
];
let order = [], at2 = 0, right = 0;
function ask() {
  const [cmdText, answers] = QUIZ[order[at2]];
  $("#quiz-cmd").textContent = cmdText;
  $("#quiz-why").textContent = "";
  $("#quiz-next").hidden = true;
  $("#quiz-lcd").textContent = `Question ${at2 + 1} of ${QUIZ.length}`;
  $("#quiz-a").replaceChildren(...answers.map((t, i) => ({ t, i, r: Math.random() })).sort((a, b) => a.r - b.r).map(({ t, i }) => {
    const b = el("button", { type: "button", textContent: t });
    b.dataset.ok = i === 0 ? "1" : "";
    b.addEventListener("click", () => answer(b));
    return b;
  }));
}
function answer(b) {
  const good = !!b.dataset.ok;
  if (good) right++;
  $("#quiz-a").querySelectorAll("button").forEach(x => { x.disabled = true; if (x.dataset.ok) x.className = "yes"; });
  if (!good) b.className = "no";
  $("#quiz-why").textContent = (good ? "Correct. " : "Not quite. ") + QUIZ[order[at2]][2];
  $("#quiz-lcd").textContent = `${right} right out of ${at2 + 1}`;
  const last = at2 === QUIZ.length - 1, next = $("#quiz-next");
  next.textContent = last ? "Play again" : "Next question";
  next.hidden = false;
  next.focus({ preventScroll: true });
}
function startQuiz() { order = QUIZ.map((_, i) => i).sort(() => Math.random() - 0.5); at2 = right = 0; ask(); }
$("#quiz-next").addEventListener("click", () => { if (at2 === QUIZ.length - 1) startQuiz(); else { at2++; ask(); } $("#quiz-a button").focus({ preventScroll: true }); });
startQuiz();

/* ---------- New shell commands ---------- */
const go = id => $(id).scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
Object.assign(commands, {
  "Start-Deploy": { about: "Run the pipeline in the lab", run() { say("Pipeline started. It will need your approval."); go("#pipeline"); runPipeline(); } },
  "Stop-Cable": { about: "Cut a random network cable", run() { say("Snip. Let's see what still works."); go("#network"); $("#net-break").click(); } },
  "Start-Quiz": { about: "Test yourself on real commands", run() { say("Eight commands. No searching."); go("#quiz"); startQuiz(); } },
  "Get-Joke": { about: "You asked for it", run() {
    const jokes = ["There are 10 kinds of people: those who read binary and those who don't.", "I'd tell you a UDP joke, but you might not get it.", "Why did the admin leave the party early? He had too many open sessions.", "The cloud is just someone else's rack. This one is mine.", "A backup you haven't restored is only a hope."];
    say(jokes[Math.floor(Math.random() * jokes.length)]);
  } },
});
names.push("Start-Deploy", "Stop-Cable", "Start-Quiz", "Get-Joke");
Object.assign(alias, { deploy: "Start-Deploy", quiz: "Start-Quiz", joke: "Get-Joke", cut: "Stop-Cable" });
