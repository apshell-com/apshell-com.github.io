/* Subnet calculator */
const ip = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join(".");
function subnet() {
  const m = $("#cidr").value.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*\/\s*(\d{1,2})$/);
  const ok = m && m.slice(1, 5).every(o => +o < 256) && +m[5] <= 32;
  $("#cidr").setAttribute("aria-invalid", !ok);
  $("#cidr-msg").textContent = ok ? "" : "Enter an address and prefix, such as 10.0.0.5/24.";
  $("#net").hidden = $("#bits").hidden = !ok;
  if (!ok) return;
  const p = +m[5], a = m.slice(1, 5).reduce((n, o) => n * 256 + +o, 0) >>> 0;
  const mask = p ? (0xffffffff << (32 - p)) >>> 0 : 0, net = (a & mask) >>> 0, end = (net | ~mask) >>> 0, size = 2 ** (32 - p);
  const rows = p === 32 ? [["Address", ip(a)], ["Mask", ip(mask)], ["Usable hosts", "1"]]
    : [["Network", ip(net)], ["Broadcast", p === 31 ? "None on a /31" : ip(end)], ["First host", ip(p === 31 ? net : net + 1)], ["Last host", ip(p === 31 ? end : end - 1)],
       ["Mask", ip(mask)], ["Wildcard", ip(~mask >>> 0)], ["Usable hosts", (p === 31 ? 2 : size - 2).toLocaleString()]];
  $("#net").replaceChildren(...rows.flatMap(([k, v]) => [el("dt", { textContent: k }), el("dd", { textContent: v })]));
  $("#bits").replaceChildren(...Array.from({ length: 32 }, (_, i) => el("i", { className: i < p ? "on" : "", textContent: (a >>> (31 - i)) & 1 })));
}
$("#cidr").addEventListener("input", subnet);
subnet();

/* Password generator. Uses the browser's secure random source, with no bias. */
const sets = ["abcdefghijkmnopqrstuvwxyz", "ABCDEFGHJKLMNPQRSTUVWXYZ", "23456789", "!#%+:=?@-_"];
function pick(n) {
  const max = Math.floor(0x100000000 / n) * n, b = new Uint32Array(1);
  do crypto.getRandomValues(b); while (b[0] >= max);
  return b[0] % n;
}
function password() {
  const n = +$("#len").value, use = $("#sym").checked ? sets : sets.slice(0, 3), pool = use.join("");
  let out;
  do out = Array.from({ length: n }, () => pool[pick(pool.length)]).join("");
  while (!use.every(s => [...out].some(c => s.includes(c))));
  $("#len-out").textContent = n;
  $("#pw").textContent = out;
  $("#pw-msg").textContent = "";
}
$("#len").addEventListener("input", password);
$("#sym").addEventListener("change", password);
$("#pw-new").addEventListener("click", password);
$("#pw-copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("#pw").textContent); $("#pw-msg").textContent = "Password copied."; }
  catch (e) { $("#pw-msg").textContent = "Your browser blocked the copy. Select the password and copy it."; }
});
password();

/* Copy time */
function eta() {
  const bytes = $("#size").value * $("#unit").value, eff = +$("#eff").value;
  $("#eff-out").textContent = eff;
  if (!(bytes > 0)) { $("#eta").textContent = "Enter a size above zero"; return; }
  const s = bytes * 8 / ($("#speed").value * eff / 100);
  const say = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  let t;
  if (s < 60) t = say(Math.max(1, Math.round(s)), "second");
  else if (s < 3600) t = say(Math.round(s / 60), "minute");
  else {
    const m = Math.round(s / 60), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
    t = d ? say(d, "day") + (h ? " " + say(h, "hour") : "") : say(h, "hour") + (m % 60 ? " " + say(m % 60, "minute") : "");
  }
  $("#eta").textContent = "About " + t;
}
["size", "unit", "speed", "eff"].forEach(i => $("#" + i).addEventListener("input", eta));
eta();

/* Shared helpers */
const facts = (box, rows) => box.replaceChildren(...rows.flatMap(([k, v]) => [el("dt", { textContent: k }), el("dd", { textContent: v })]));
function check(input, msg, ok, text) { input.setAttribute("aria-invalid", !ok); msg.textContent = ok ? "" : text; return ok; }
document.querySelectorAll("[data-copy]").forEach(b => {
  const label = b.textContent;
  b.addEventListener("click", async () => {
    const from = $("#" + b.dataset.copy);
    try { await navigator.clipboard.writeText(from.value ?? from.textContent); b.textContent = "Copied"; }
    catch (e) { b.textContent = "Select the text to copy it"; }
    setTimeout(() => { b.textContent = label; }, 2000);
  });
});

/* Navigator: shows one tool at a time, chosen by the address (#cron) */
const tools = [...document.querySelectorAll(".tool")], picks = [...document.querySelectorAll("#picks a")], pickBox = $("#pick");
/* Topic groups: opening one closes the others */
const pickGroups = [...document.querySelectorAll(".pick-group")];
function setGroup(g, open) {
  g.classList.toggle("shut", !open);
  g.querySelector("button").setAttribute("aria-expanded", open);
  g.querySelector(".fold").inert = !open;
}
const openOnly = g => pickGroups.forEach(x => setGroup(x, x === g));
pickGroups.forEach(g => {
  setGroup(g, false);
  g.querySelector("button").addEventListener("click", () => openOnly(g.classList.contains("shut") ? g : null));
});
requestAnimationFrame(() => requestAnimationFrame(() => $("#picks").classList.add("ready")));
function showTool(focus) {
  const now = tools.find(t => t.id === location.hash.slice(1)) || tools[0];
  tools.forEach(t => { t.hidden = t !== now; });
  picks.forEach(a => a.hash === "#" + now.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  pickBox.value = now.id;
  if (location.hash === "#" + now.id) tally("tool-" + now.id, `Tool: ${now.querySelector("h2").textContent}`);
  if (!$("#pick-q").value.trim()) openOnly(picks.find(a => a.hash === "#" + now.id).closest(".pick-group"));
  if (focus && document.activeElement !== pickBox) now.querySelector("h2").focus({ preventScroll: true });
  if (focus && now.getBoundingClientRect().top < 0) $(".bench").scrollIntoView();
}
pickBox.addEventListener("change", () => { location.hash = pickBox.value; });
addEventListener("hashchange", () => showTool(true));
showTool();

/* Port finder */
const PORTS = `20-21 TCP FTP
22 TCP SSH and SFTP
23 TCP Telnet
25 TCP SMTP mail
53 TCP/UDP DNS
67-68 UDP DHCP
69 UDP TFTP
80 TCP HTTP
88 TCP/UDP Kerberos
110 TCP POP3
123 UDP NTP time
135 TCP Windows RPC endpoint mapper
137-138 UDP NetBIOS
139 TCP NetBIOS session
143 TCP IMAP
161-162 UDP SNMP
389 TCP/UDP LDAP
443 TCP HTTPS, vCenter and ESXi
445 TCP SMB file sharing
464 TCP/UDP Kerberos password change
514 UDP Syslog
587 TCP SMTP mail submission
636 TCP LDAPS
853 TCP DNS over TLS
902 TCP/UDP VMware ESXi host and console traffic
993 TCP IMAPS
995 TCP POP3S
1433 TCP SQL Server
1434 UDP SQL Server Browser
1521 TCP Oracle Database
1883 TCP MQTT
2049 TCP NFS
2283 TCP Immich
3000 TCP Grafana
3260 TCP iSCSI
3268-3269 TCP Active Directory Global Catalog
3306 TCP MySQL and MariaDB
3389 TCP/UDP Remote Desktop (RDP)
5432 TCP PostgreSQL
5678 TCP n8n
5985-5986 TCP WinRM and PowerShell remoting
6379 TCP Redis
6443 TCP Kubernetes API
8006 TCP Proxmox VE web interface
8123 TCP Home Assistant
8883 TCP MQTT over TLS
9090 TCP Prometheus
9100 TCP Prometheus node exporter, raw printing
9389 TCP Active Directory Web Services
9443 TCP Portainer
49152-65535 TCP Windows dynamic RPC ports`.split("\n").map(l => { const [p, t, ...n] = l.split(" "); return { p, t, n: n.join(" ") }; });
function ports() {
  const q = $("#port-q").value.trim().toLowerCase();
  const hits = PORTS.filter(x => {
    if (!q) return true;
    if (/^\d+$/.test(q)) { const [a, b = a] = x.p.split("-").map(Number); return (+q >= a && +q <= b) || x.p.startsWith(q); }
    return `${x.n} ${x.t} ${x.p}`.toLowerCase().includes(q);
  });
  $("#port-list").replaceChildren(...hits.map(x => el("tr", {}, el("td", { textContent: x.p }), el("td", { textContent: x.t }), el("td", { textContent: x.n }))));
  $("#port-msg").textContent = hits.length ? "These are the usual defaults. Your setup may use others." : "Not in this list. It covers common services only.";
}
$("#port-q").addEventListener("input", ports);
ports();

/* Timestamps. FILETIME counts 100-nanosecond steps from 1601. */
const EPOCH = 116444736000000000n;
function stamp() {
  const raw = $("#stamp").value.trim(), out = $("#stamp-out"), ok = /^\d{1,19}$/.test(raw);
  out.hidden = !check($("#stamp"), $("#stamp-msg"), ok, "Enter a whole number, such as 1767225600.");
  if (!ok) return;
  const n = BigInt(raw);
  if (n === 9223372036854775807n) return facts(out, [["Type", "Active Directory"], ["Meaning", "Never"]]);
  const type = n >= 10000000000000000n ? "Active Directory (Windows FILETIME)" : n >= 100000000000n ? "Unix milliseconds" : "Unix seconds";
  const ms = type.startsWith("A") ? (n - EPOCH) / 10000n : type.endsWith("milliseconds") ? n : n * 1000n;
  const d = new Date(Number(ms));
  if (isNaN(d)) { out.hidden = true; return check($("#stamp"), $("#stamp-msg"), false, "That number is outside the dates a browser can show."); }
  facts(out, [["Type", type], ["Your time", d.toLocaleString(undefined, { dateStyle: "full", timeStyle: "long" })], ["UTC", d.toISOString().replace("T", " ").replace(".000Z", "Z")],
    ["Unix seconds", String(ms / 1000n)], ["Active Directory", String(ms * 10000n + EPOCH)]]);
}
$("#stamp").addEventListener("input", stamp);
$("#stamp-now").addEventListener("click", () => { $("#stamp").value = String(BigInt(Date.now()) * 10000n + EPOCH); stamp(); });
$("#stamp-now").click();

/* userAccountControl flags, from Microsoft's documentation */
const FLAGS = [[2, "Account is disabled", "ACCOUNTDISABLE"], [512, "Normal user account", "NORMAL_ACCOUNT"], [65536, "Password never expires", "DONT_EXPIRE_PASSWORD"], [32, "No password required", "PASSWD_NOTREQD"],
  [64, "User can't change password", "PASSWD_CANT_CHANGE"], [16, "Locked out", "LOCKOUT"], [8388608, "Password has expired", "PASSWORD_EXPIRED"], [262144, "Smart card required", "SMARTCARD_REQUIRED"],
  [4096, "Workstation or member server", "WORKSTATION_TRUST_ACCOUNT"], [8192, "Domain controller", "SERVER_TRUST_ACCOUNT"], [2048, "Trust with another domain", "INTERDOMAIN_TRUST_ACCOUNT"], [67108864, "Read-only domain controller", "PARTIAL_SECRETS_ACCOUNT"],
  [524288, "Trusted for delegation", "TRUSTED_FOR_DELEGATION"], [1048576, "Sensitive, can't be delegated", "NOT_DELEGATED"], [16777216, "Trusted to act for users", "TRUSTED_TO_AUTH_FOR_DELEGATION"], [4194304, "Kerberos pre-authentication off", "DONT_REQ_PREAUTH"],
  [128, "Stores password with reversible encryption", "ENCRYPTED_TEXT_PWD_ALLOWED"], [2097152, "Uses DES keys only", "USE_DES_KEY_ONLY"], [8, "Home folder required", "HOMEDIR_REQUIRED"], [1, "Logon script runs", "SCRIPT"],
  [256, "Local user account", "TEMP_DUPLICATE_ACCOUNT"], [131072, "Majority node set account", "MNS_LOGON_ACCOUNT"]];
const flagBox = $("#uac-flags");
flagBox.append(...FLAGS.map(([v, t, n]) => el("label", {}, el("input", { type: "checkbox", value: v }), el("span", {}, t, el("small", { textContent: `${n} ${v}` })))));
function uac() {
  const raw = $("#uac-n").value.trim(), n = +raw, ok = /^\d+$/.test(raw) && n <= 0xffffffff;
  if (!check($("#uac-n"), $("#uac-msg"), ok, "Enter a whole number, such as 512.")) return;
  let left = n;
  flagBox.querySelectorAll("input").forEach(b => { b.checked = (n & b.value) !== 0; if (b.checked) left -= +b.value; });
  $("#uac-msg").textContent = left ? `${left} is left over and doesn't match a known flag.` : "";
}
$("#uac-n").addEventListener("input", uac);
flagBox.addEventListener("change", () => { $("#uac-n").value = [...flagBox.querySelectorAll(":checked")].reduce((s, b) => s + +b.value, 0); uac(); });
uac();

/* Cron: five fields, with lists, ranges, steps and names */
const MON = "jan feb mar apr may jun jul aug sep oct nov dec".split(" "), DAY = "sun mon tue wed thu fri sat".split(" ");
const PARTS = [["Minute", 0, 59], ["Hour", 0, 23], ["Day of month", 1, 31], ["Month", 1, 12, MON, 1], ["Day of week", 0, 7, DAY, 0]];
function cronField(text, [, lo, hi, names, from]) {
  const num = s => { const i = names ? names.indexOf(s.toLowerCase()) : -1; return i >= 0 ? i + from : /^\d+$/.test(s) ? +s : NaN; };
  const set = new Set();
  for (const part of text.split(",")) {
    const [range, step, extra] = part.split("/");
    if (extra !== undefined || (step !== undefined && !(/^\d+$/.test(step) && +step > 0))) return null;
    let a, b;
    if (range === "*") [a, b] = [lo, names === DAY ? 6 : hi];
    else {
      const ends = range.split("-");
      if (ends.length > 2) return null;
      a = num(ends[0]); b = ends.length === 2 ? num(ends[1]) : step ? (names === DAY ? 6 : hi) : a;
    }
    if (!(a >= lo && b <= hi && a <= b)) return null;
    for (let i = a; i <= b; i += +(step || 1)) set.add(names === DAY ? i % 7 : i);
  }
  return set;
}
function cronRuns(sets, text, count, now) {
  const runs = [], day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const hours = [...sets[1]].sort((a, b) => a - b), mins = [...sets[0]].sort((a, b) => a - b);
  // When both day fields are limited, cron runs if either one matches.
  const either = !text[2].startsWith("*") && !text[4].startsWith("*");
  for (let i = 0; i < 366 * 9 && runs.length < count; i++, day.setDate(day.getDate() + 1)) {
    const dom = sets[2].has(day.getDate()), dow = sets[4].has(day.getDay());
    if (!sets[3].has(day.getMonth() + 1) || !(either ? dom || dow : dom && dow)) continue;
    for (const h of hours) for (const m of mins) {
      const t = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
      if (t > now && t.getHours() === h && runs.length < count) runs.push(t);
    }
  }
  return runs;
}
function cronWords(set, text, [, lo, hi, names]) {
  if (text === "*") return "Every one";
  const v = [...set].sort((a, b) => a - b), cap = s => s[0].toUpperCase() + s.slice(1);
  const step = text.match(/^\*\/(\d+)$/);
  if (step) return `Every ${step[1]}, from ${names ? cap(names[0]) : lo}`;
  const show = v.map(n => names === MON ? cap(MON[n - 1]) : names === DAY ? cap(DAY[n]) : n);
  return show.length > 8 ? show.slice(0, 8).join(", ") + " and more" : show.join(", ");
}
function cron() {
  const f = $("#cron-x").value.trim().split(/\s+/), sets = f.length === 5 ? f.map((t, i) => cronField(t, PARTS[i])) : [];
  const wrong = sets.indexOf(null);
  const ok = f.length === 5 && wrong < 0;
  check($("#cron-x"), $("#cron-msg"), ok, f.length !== 5 ? "Use five parts with spaces between them, such as 0 2 * * *." : `The ${PARTS[wrong]?.[0].toLowerCase()} part, ${f[wrong]}, isn't valid.`);
  $("#cron-fields").hidden = $("#cron-next").hidden = !ok;
  if (!ok) return;
  $("#cron-fields").replaceChildren(...f.map((t, i) => el("div", {}, el("b", { textContent: t }), el("span", { textContent: PARTS[i][0] }), el("em", { textContent: cronWords(sets[i], t, PARTS[i]) }))));
  const runs = cronRuns(sets, f, 5, new Date());
  $("#cron-next").replaceChildren(...runs.map(r => el("li", { textContent: r.toLocaleString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }) })));
  if (!runs.length) $("#cron-msg").textContent = "This schedule never runs. Check the day and month.";
}
$("#cron-x").addEventListener("input", cron);
document.querySelectorAll("[data-cron]").forEach(b => b.addEventListener("click", () => { $("#cron-x").value = b.dataset.cron; cron(); }));
cron();

/* Base64 */
function encode() {
  const text = $("#enc-in").value, wide = $("#enc-kind").value === "16", msg = $("#enc-msg");
  let out = ""; msg.textContent = "";
  if ($("#enc-way").value === "e") {
    let bytes;
    if (wide) { bytes = new Uint8Array(text.length * 2); for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); bytes[i * 2] = c & 255; bytes[i * 2 + 1] = c >> 8; } }
    else bytes = new TextEncoder().encode(text);
    let s = ""; bytes.forEach(b => { s += String.fromCharCode(b); });
    out = btoa(s);
  } else if (text.trim()) {
    try {
      const bytes = Uint8Array.from(atob(text.replace(/\s+/g, "")), c => c.charCodeAt(0));
      out = new TextDecoder(wide ? "utf-16le" : "utf-8", { fatal: true }).decode(bytes);
    } catch (e) { msg.textContent = "This doesn't decode. Check that you have all of it, or try the other text type."; }
  }
  $("#enc-out").value = out;
}
["enc-in", "enc-way", "enc-kind"].forEach(i => $("#" + i).addEventListener("input", encode));
encode();

/* JSON */
function json(space) {
  const box = $("#json-in");
  let v;
  try { v = JSON.parse(box.value); } catch (e) { return check(box, $("#json-msg"), false, "Not valid JSON. " + e.message); }
  check(box, $("#json-msg"), true);
  $("#json-msg").textContent = "Valid JSON.";
  if (space !== undefined) box.value = JSON.stringify(v, null, space);
}
$("#json-tidy").addEventListener("click", () => json(2));
$("#json-min").addEventListener("click", () => json(0));
$("#json-in").addEventListener("input", () => json());

/* chmod */
const bits = [...document.querySelectorAll("#perm input")];
function mode(fromBoxes) {
  const box = $("#mode");
  if (fromBoxes) box.value = bits.reduce((n, b) => n + (b.checked ? +b.dataset.bit : 0), 0).toString(8).padStart(3, "0");
  if (!check(box, $("#mode-msg"), /^[0-7]{3}$/.test(box.value), "Enter three digits from 0 to 7, such as 644.")) return;
  const n = parseInt(box.value, 8);
  bits.forEach(b => { b.checked = (n & b.dataset.bit) !== 0; });
  const text = [..."rwxrwxrwx"].map((c, i) => n & (256 >> i) ? c : "-").join("");
  $("#mode-out").replaceChildren(el("span", { id: "mode-cmd", textContent: `chmod ${box.value} filename` }), document.createElement("br"), `Shows as -${text}`);
  if (n & 2) $("#mode-msg").textContent = "Careful: everyone on the system can change this file.";
}
$("#mode").addEventListener("input", () => mode());
$("#perm").addEventListener("change", () => mode(true));
mode();

/* RAID */
function raid() {
  const l = $("#raid-l").value, n = +$("#raid-n").value, s = +$("#raid-s").value, min = { 0: 2, 1: 2, 5: 3, 6: 4, 10: 4 }[l];
  const bad = !Number.isInteger(n) || n < min || n > 48 ? `RAID ${l} needs ${min} to 48 disks.` : l === "10" && n % 2 ? "RAID 10 needs an even number of disks." : !(s > 0) ? "Enter a disk size above zero." : "";
  $("#raid-d").hidden = $("#raid-f").hidden = !!bad;
  if (bad) { $("#raid-out").textContent = bad; return; }
  const spare = { 0: 0, 1: n - 1, 5: 1, 6: 2, 10: n / 2 }[l], tb = (n - spare) * s, round = v => +v.toFixed(2);
  $("#raid-out").textContent = `${round(tb)} TB usable`;
  $("#raid-d").replaceChildren(...Array.from({ length: n }, (_, i) => el("i", { className: i < n - spare ? "" : "par", textContent: i < n - spare ? "Data" : l === "5" || l === "6" ? "Parity" : "Copy" })));
  facts($("#raid-f"), [["Shown in Windows as", `about ${round(tb * 1e12 / 2 ** 40)} TB, before formatting`],
    ["Disks you can lose", l === "10" ? `1 for certain, up to ${n / 2} if each is in a different pair` : String(spare)], ["Space used for protection", `${round(spare * s)} TB, ${Math.round(spare / n * 100)}%`]]);
}
["raid-l", "raid-n", "raid-s"].forEach(i => $("#" + i).addEventListener("input", raid));
raid();

/* Uptime */
function span(s) {
  if (s < 0.05) return "None";
  if (s < 60) return `${+s.toFixed(1)} seconds`;
  const units = [["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]];
  let left = Math.round(s); const out = [];
  for (const [w, n] of units) { const v = Math.floor(left / n); left %= n; if (v && out.length < 2) out.push(`${v} ${w}${v === 1 ? "" : "s"}`); else if (out.length) break; }
  return out.join(" ");
}
function sla() {
  const v = $("#sla").value, p = +v, ok = v !== "" && p >= 0 && p <= 100;
  $("#sla-out").hidden = !check($("#sla"), $("#sla-msg"), ok, "Enter a number from 0 to 100.");
  if (ok) facts($("#sla-out"), [["Each day", 1], ["Each week", 7], ["Each 30 days", 30], ["Each year", 365]].map(([k, d]) => [k, span(d * 86400 * (100 - p) / 100)]));
}
$("#sla").addEventListener("input", sla);
document.querySelectorAll("[data-sla]").forEach(b => b.addEventListener("click", () => { $("#sla").value = b.dataset.sla; sla(); }));
sla();

/* Find a tool in the navigator */
$("#pick-q").addEventListener("input", e => {
  const words = norm(e.target.value).split(/\s+/).filter(Boolean);
  let any = false;
  document.querySelectorAll(".pick-group").forEach(g => {
    let here = false;
    g.querySelectorAll("li").forEach(li => { li.hidden = !words.every(w => norm(li.dataset.text).includes(w)); here = here || !li.hidden; });
    g.hidden = !here; any = any || here;
  });
  $("#pick-none").hidden = any;
  // While searching, show every match. Afterwards, go back to the group in use.
  if (words.length) pickGroups.forEach(g => setGroup(g, true));
  else openOnly(document.querySelector("#picks a[aria-current]")?.closest(".pick-group"));
});
$("#pick-q").addEventListener("keydown", e => {
  const first = document.querySelector(".pick-group:not([hidden]) li:not([hidden]) a");
  if (e.key === "Enter" && first) first.click();
});
const on = (ids, fn) => { ids.forEach(i => $("#" + i).addEventListener("input", fn)); fn(); };
const num = i => { const v = $("#" + i).value; return v === "" ? NaN : +v; };

/* docker run to Compose */
function shellWords(text) {
  const out = []; let cur = null, q = "";
  text = text.replace(/[\\`^]\r?\n/g, " ");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === q) q = ""; else if (c === "\\" && q === '"' && /["\\$`]/.test(text[i + 1] || "")) cur += text[++i] === "$" ? "\u0001" : text[i]; else cur += c === "$" && q === "'" ? "\u0001" : c; }
    else if (c === '"' || c === "'") { q = c; cur = cur ?? ""; }
    else if (/\s/.test(c)) { if (cur !== null) { out.push(cur); cur = null; } }
    else if (c === "\\" && i + 1 < text.length && /[\s"'\\$]/.test(text[i + 1])) cur = (cur ?? "") + (text[++i] === "$" ? "\u0001" : text[i]);
    else cur = (cur ?? "") + c;
  }
  if (q) throw "A quote is opened but never closed.";
  if (cur !== null) out.push(cur);
  return out;
}
const RUN = { "--name": "container_name", "--restart": "restart", "--network": "net", "--net": "net", "--hostname": "hostname", "-h": "hostname", "--user": "user", "-u": "user", "--workdir": "working_dir", "-w": "working_dir",
  "--entrypoint": "entrypoint", "--platform": "platform", "--pid": "pid", "--ipc": "ipc", "--runtime": "runtime", "--shm-size": "shm_size", "--memory": "mem_limit", "-m": "mem_limit", "--cpus": "cpus", "--gpus": "gpus", "--pull": "pull_policy", "--stop-signal": "stop_signal",
  "-p": "ports[]", "--publish": "ports[]", "--expose": "expose[]", "-v": "volumes[]", "--volume": "volumes[]", "-e": "environment[]", "--env": "environment[]", "--env-file": "env_file[]", "--cap-add": "cap_add[]", "--cap-drop": "cap_drop[]",
  "--device": "devices[]", "--add-host": "extra_hosts[]", "--dns": "dns[]", "-l": "labels[]", "--label": "labels[]", "--tmpfs": "tmpfs[]", "--security-opt": "security_opt[]", "--sysctl": "sysctls[]", "--group-add": "group_add[]" };
const RUNFLAG = { "--privileged": "privileged", "--init": "init", "--read-only": "read_only", "--interactive": "stdin_open", "-i": "stdin_open", "--tty": "tty", "-t": "tty", "--detach": "", "-d": "", "--rm": "rm" };
function toCompose(text) {
  let w = shellWords(text.trim()).map(x => x.replace(/\$\(pwd\)|\$\{PWD\}|\$PWD\b/g, "."));
  if (w.some(x => /\$\(/.test(x))) throw "Replace $(...) with its real value first.";
  w = w.map(x => x.replace(/\u0001/g, "$$$$"));
  if (w[0] === "sudo") w = w.slice(1);
  if (w[0] !== "docker" && w[0] !== "podman") throw "Start with docker run.";
  w = w.slice(w[1] === "container" ? 2 : 1);
  if (w[0] !== "run") throw "Start with docker run.";
  const s = {}; let i = 1, rm = false;
  const set = (key, v) => { if (key.endsWith("[]")) (s[key.slice(0, -2)] ??= []).push(v); else s[key] = v; };
  for (; i < w.length && w[i].startsWith("-"); i++) {
    let f = w[i], v;
    if (f === "--") { i++; break; }
    if (f.startsWith("--") && f.includes("=")) { v = f.slice(f.indexOf("=") + 1); f = f.slice(0, f.indexOf("=")); }
    if (f in RUNFLAG) { if (v !== "false") { if (RUNFLAG[f] === "rm") rm = true; else if (RUNFLAG[f]) s[RUNFLAG[f]] = true; } continue; }
    if (!f.startsWith("--") && f.length > 2) {
      // Joined short flags: -it, -dp 80:80, -p80:80
      let k = 1;
      while (k < f.length && ("-" + f[k]) in RUNFLAG) { const t = RUNFLAG["-" + f[k]]; if (t) s[t] = true; k++; }
      if (k === f.length) continue;
      const restv = f.slice(k + 1); f = "-" + f[k];
      if (restv) v = restv.replace(/^=/, "");
    }
    if (!(f in RUN)) throw `${f} isn't supported here. Remove it, then add that setting by hand.`;
    if (v === undefined) v = w[++i];
    if (v === undefined) throw `${f} needs a value.`;
    set(RUN[f], v);
  }
  if (i >= w.length) throw "Add the image name at the end.";
  const image = w[i], args = w.slice(i + 1), str = JSON.stringify;
  const name = (s.container_name || image.split("/").pop().split(/[:@]/)[0]).toLowerCase().replace(/[^a-z0-9_-]/g, "-");
  const L = ["services:", `  ${name}:`, `    image: ${str(image)}`], named = new Set(); let net;
  if (s.net) { if (/^(host|none|bridge)$|^container:/.test(s.net)) s.network_mode = s.net; else net = s.net; delete s.net; }
  if (s.gpus && s.gpus !== "all") throw "Only --gpus all is supported here.";
  if (args.length) s.command = args;
  if (s.entrypoint) s.entrypoint = [s.entrypoint];
  for (const [k, v] of Object.entries(s)) {
    if (Array.isArray(v)) { L.push(`    ${k}:`); v.forEach(x => L.push(`      - ${str(x)}`)); }
    else L.push(`    ${k}: ${v === true || k === "gpus" || k === "cpus" ? v : str(v)}`);
  }
  (s.volumes || []).forEach(v => { const m = v.match(/^([A-Za-z0-9][\w.-]+):/); if (m) named.add(m[1]); });
  if (net) L.push("    networks:", `      - ${str(net)}`, "", "networks:", `  ${str(net)}:`, "    external: true");
  if (named.size) { L.push("", "volumes:"); named.forEach(n => L.push(`  ${n}:`, `    name: ${str(n)}`)); }
  const notes = [];
  if (net) notes.push(`It expects the network ${net} to exist already.`);
  if (named.size) notes.push("If a volume already exists, Compose warns that it didn't create it. Your data stays in place.");
  if (rm) notes.push("Compose has no --rm. Use docker compose down to remove the container.");
  if (/(password|secret|token|key)=/i.test((s.environment || []).join(" "))) notes.push("Move passwords into an .env file that stays out of Git.");
  return { text: L.join("\n") + "\n", notes: notes.join(" ") };
}
on(["run-in"], () => {
  try { const r = toCompose($("#run-in").value); check($("#run-in"), $("#run-msg"), true); $("#run-msg").textContent = r.notes; $("#run-out").value = r.text; }
  catch (e) { check($("#run-in"), $("#run-msg"), false, typeof e === "string" ? e : "This command couldn't be read."); $("#run-out").value = ""; }
});

/* Kubernetes sizing */
on(["k-pods", "k-cpu", "k-mem", "k-ncpu", "k-nmem", "k-max", "k-sys", "k-spare"], () => {
  const [pods, cpu, mem, ncpu, nmem, max] = ["k-pods", "k-cpu", "k-mem", "k-ncpu", "k-nmem", "k-max"].map(num), sys = num("k-sys");
  $("#k-sys-out").textContent = sys;
  const ok = [pods, cpu, mem, ncpu, nmem, max].every(v => v > 0);
  $("#k-facts").hidden = !ok;
  if (!ok) { $("#k-out").textContent = "Enter numbers above zero"; return; }
  const c = ncpu * 1000 * (100 - sys) / 100, m = nmem * 1024 * (100 - sys) / 100;
  const by = { "CPU": Math.floor(c / cpu + 1e-9), "memory": Math.floor(m / mem + 1e-9), "the pod limit": Math.floor(max) };
  const fit = Math.min(...Object.values(by)), limit = Object.keys(by).find(k => by[k] === fit);
  if (fit < 1) { $("#k-facts").hidden = true; $("#k-out").textContent = `One pod doesn't fit on a node. It runs out of ${limit}.`; return; }
  const need = Math.ceil(pods / fit), total = need + ($("#k-spare").checked ? 1 : 0);
  $("#k-out").textContent = `${total} ${total === 1 ? "node" : "nodes"}`;
  facts($("#k-facts"), [["Pods per node", `${fit}, limited by ${limit}`], ["Needed for the pods", String(need)], ["CPU requested", `${+(pods * cpu / 1000).toFixed(2)} of ${+(total * c / 1000).toFixed(1)} available`], ["Memory requested", `${+(pods * mem / 1024).toFixed(1)} of ${+(total * m / 1024).toFixed(1)} GiB available`]]);
});

/* Pipeline schedules */
const zones = $("#s-zone"), mine = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const zoneList = [...new Set(["UTC", mine, ...(Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : [])])];
zones.append(...zoneList.map(z => el("option", { value: z, textContent: z.replace(/_/g, " ") })));
zones.value = mine;
$("#s-days").append(...["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => el("label", {}, el("input", { type: "checkbox", value: i, checked: i > 0 && i < 6 }), d)));
function offset(zone, d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(d).map(x => [x.type, x.value]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(d / 60000) * 60000) / 60000);
}
const dayText = days => days.length === 7 ? "*" : days.length > 2 && days.at(-1) - days[0] === days.length - 1 ? `${days[0]}-${days.at(-1)}` : days.join(",");
function schedule() {
  const days = [...document.querySelectorAll("#s-days :checked")].map(b => +b.value), [h, m] = $("#s-time").value.split(":").map(Number), gh = $("#s-for").value === "gh", zone = zones.value;
  const ok = days.length && Number.isInteger(h);
  $("#s-msg").textContent = ok ? (m === 0 ? "Many jobs start on the hour, which can delay yours. An odd minute such as 17 is safer." : "") : days.length ? "Enter a time." : "Choose at least one day.";
  if (!ok) { $("#s-out").value = ""; $("#s-note").textContent = ""; return; }
  if (gh) {
    $("#s-out").value = `on:\n  schedule:\n    - cron: "${m} ${h} * * ${dayText(days)}"\n${zone === "UTC" ? "" : `      timezone: "${zone}"\n`}  workflow_dispatch:\n`;
    $("#s-note").textContent = "GitHub follows clock changes for you when a time zone is set. The last line adds a button to run it by hand.";
  } else {
    const off = offset(zone, new Date()), t = h * 60 + m - off, shift = Math.floor(t / 1440), u = t - shift * 1440, year = new Date().getFullYear();
    const utc = days.map(d => (d + shift + 7) % 7).sort((a, b) => a - b);
    $("#s-out").value = `schedules:\n- cron: "${u % 60} ${Math.floor(u / 60)} * * ${dayText(utc)}"\n  displayName: "Scheduled run"\n  branches:\n    include:\n    - main\n  always: true\n`;
    const moves = offset(zone, new Date(Date.UTC(year, 0, 1))) !== offset(zone, new Date(Date.UTC(year, 6, 1)));
    $("#s-note").textContent = "Azure Pipelines uses UTC, so the time is converted." + (moves ? " Your clocks change during the year, so this will run an hour early or late for part of it." : "");
  }
}
$("#s-days").addEventListener("change", schedule);
on(["s-for", "s-time", "s-zone"], schedule);

/* Cloud network planner. Azure and AWS keep 5 addresses in each subnet, Google Cloud keeps 4. */
const CLOUD = { az: ["Azure", 5, 29, 2], aws: ["AWS", 5, 28, 16], gcp: ["Google Cloud", 4, 29, 8] };
on(["v-net", "v-cloud", "v-list"], () => {
  const [name, keep, small, big] = CLOUD[$("#v-cloud").value], out = $("#v-out"), note = $("#v-note");
  const m = $("#v-net").value.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/), ok = m && m.slice(1, 5).every(o => +o < 256) && +m[5] <= 32;
  out.replaceChildren(); note.textContent = "";
  if (!check($("#v-net"), $("#v-msg"), ok, "Enter a range, such as 10.0.0.0/16.")) return;
  const size = 2 ** (32 - m[5]), raw = m.slice(1, 5).reduce((n, o) => n * 256 + +o, 0), start = Math.floor(raw / size) * size;
  const rows = $("#v-list").value.split("\n").map(l => l.trim()).filter(Boolean).map(l => { const x = l.match(/^(.+?)[\s,:]+(\d+)$/); return x ? { n: x[1], h: +x[2] } : { bad: l }; });
  const bad = rows.find(r => r.bad || r.h < 1);
  if (bad) { note.textContent = `Add a number of addresses after "${bad.bad || bad.n}".`; return; }
  rows.forEach(r => { r.p = Math.min(small, 32 - Math.ceil(Math.log2(r.h + keep))); });
  if (rows.some(r => r.p < big)) { note.textContent = `${name} subnets can't be larger than /${big}.`; return; }
  let at = start, full = false;
  [...rows].sort((a, b) => a.p - b.p).forEach(r => { const s = 2 ** (32 - r.p); if (at + s > start + size) { r.no = full = true; return; } r.at = at; at += s; });
  out.append(...rows.map(r => el("tr", {}, el("td", { textContent: r.n }), el("td", { textContent: r.no ? "Doesn't fit" : `${ip(r.at)}/${r.p}` }), el("td", { textContent: r.h.toLocaleString() }), el("td", { textContent: r.no ? "" : (2 ** (32 - r.p) - keep).toLocaleString() }))));
  const left = start + size - at;
  note.textContent = (raw !== start ? `The network starts at ${ip(start)}. ` : "") + (full ? "The network is too small for this list. Use a larger range, such as one number lower after the slash." : `${left.toLocaleString()} addresses left over. ${name} keeps ${keep} in every subnet, and its smallest subnet is /${small}.`);
});

/* Combined SLA */
on(["c-list"], () => {
  const lines = $("#c-list").value.split("\n").map(l => l.trim()).filter(Boolean);
  const rows = lines.map(l => { const x = l.match(/^(.*?)[\s,:]*(\d+(?:\.\d+)?)\s*%?(?:\s*x\s*(\d+))?$/i); return x && +x[2] <= 100 && +(x[3] || 1) > 0 ? { n: x[1] || "Service", p: +x[2] / 100, c: +(x[3] || 1) } : null; });
  const wrong = rows.indexOf(null), ok = rows.length > 0 && wrong < 0;
  check($("#c-list"), $("#c-msg"), ok, rows.length ? `Add an uptime percent up to 100 to "${lines[wrong]}".` : "Add at least one service.");
  $("#c-facts").hidden = !ok;
  if (!ok) { $("#c-out").textContent = ""; return; }
  rows.forEach(r => { r.t = 1 - (1 - r.p) ** r.c; });
  const all = rows.reduce((a, r) => a * r.t, 1), worst = rows.reduce((a, r) => r.t < a.t ? r : a), pct = v => `${+(Math.floor(v * 1e6 + 1e-6) / 1e4).toFixed(4)}%`;
  $("#c-out").textContent = `${pct(all)} combined`;
  facts($("#c-facts"), [["Downtime each 30 days", span(30 * 86400 * (1 - all))], ["Downtime each year", span(365 * 86400 * (1 - all))], ["Weakest part", `${worst.n}, ${pct(worst.t)}`]]);
});

/* Azure names, from Microsoft's abbreviations and naming rules */
const AZ = [["Resource group", "rg", 90, /^[\w.()-]*[\w()-]$/], ["Virtual network", "vnet", 64, /^[a-z0-9][\w.-]*\w$/i, 2], ["Subnet", "snet", 80, /^[a-z0-9]([\w.-]*\w)?$/i], ["Network security group", "nsg", 80, /^[a-z0-9]([\w.-]*\w)?$/i],
  ["Public IP address", "pip", 80, /^[a-z0-9]([\w.-]*\w)?$/i], ["Windows VM", "vm", 15, /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i, 1, "short"], ["Key vault", "kv", 24, /^[a-z](?!.*--)[a-z0-9-]*[a-z0-9]$/i, 3, "", 1], ["Storage account", "st", 24, /^[a-z0-9]+$/, 3, "flat", 1],
  ["Container registry", "cr", 50, /^[a-z0-9]+$/i, 5, "flat", 1], ["AKS cluster", "aks", 63, /^[a-z0-9]([\w-]*[a-z0-9])?$/i], ["SQL server", "sql", 63, /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/, 1, "", 1], ["Web app", "app", 60, /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i, 2, "", 1], ["Log Analytics workspace", "log", 63, /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i, 4]];
on(["n-app", "n-env", "n-reg", "n-num"], () => {
  const [app, env, reg, no] = ["n-app", "n-env", "n-reg", "n-num"].map(i => $("#" + i).value.trim().toLowerCase().replace(/\s+/g, "-"));
  $("#n-out").replaceChildren(...AZ.map(([t, ab, max, rule, min = 1, style, unique]) => {
    const parts = style === "short" ? [ab, app, env[0], no] : [ab, app, env, reg, no], name = style ? parts.join("").replace(/-/g, "") : parts.filter(Boolean).join("-");
    const bad = !app ? "Enter a workload name" : name.length > max ? `Too long: ${name.length} of ${max}` : name.length < min ? "Too short" : !rule.test(name) ? "Has a character Azure doesn't allow" : "";
    return el("tr", {}, el("td", { textContent: t }), el("td", { textContent: name }), el("td", { className: bad ? "no" : "", textContent: bad || `Fits the rules, ${name.length} of ${max}` + (unique ? ", must be unique" : "") }));
  }));
});

/* Terraform starter */
const TF = {
  azurerm: ["hashicorp/azurerm", "~> 5.0", `provider "azurerm" {\n  features {}\n  subscription_id = var.subscription_id\n}`, [["subscription_id", "Azure subscription ID"], ["location", "Azure region", "eastus"]],
    a => `resource "azurerm_resource_group" "main" {\n  name     = "rg-${a}"\n  location = var.location\n  tags     = local.tags\n}`],
  aws: ["hashicorp/aws", "~> 6.0", `provider "aws" {\n  region = var.region\n\n  default_tags {\n    tags = local.tags\n  }\n}`, [["region", "AWS region", "us-east-1"]], a => `resource "aws_vpc" "main" {\n  cidr_block = "10.0.0.0/16"\n\n  tags = {\n    Name = "${a}"\n  }\n}`],
  google: ["hashicorp/google", "~> 8.0", `provider "google" {\n  project        = var.project_id\n  region         = var.region\n  default_labels = local.tags\n}`, [["project_id", "Google Cloud project ID"], ["region", "Google Cloud region", "us-central1"]], a => `resource "google_compute_network" "main" {\n  name                    = "${a}"\n  auto_create_subnetworks = false\n}`],
  proxmox: ["bpg/proxmox", "~> 0.127", `provider "proxmox" {\n  endpoint  = var.proxmox_endpoint\n  api_token = var.proxmox_api_token\n}`, [["proxmox_endpoint", "Address of the Proxmox VE API", "https://pve.example.com:8006/"], ["proxmox_api_token", "API token, set with TF_VAR_proxmox_api_token", null, true]], () => `# Lists your nodes, so you can check that the connection works.\ndata "proxmox_virtual_environment_nodes" "all" {}\n\noutput "nodes" {\n  value = data.proxmox_virtual_environment_nodes.all.names\n}`],
};
const STATE = { local: () => "", azurerm: a => `\n  backend "azurerm" {\n    resource_group_name  = "rg-tfstate"\n    storage_account_name = "CHANGE_ME"\n    container_name       = "tfstate"\n    key                  = "${a}.tfstate"\n  }\n`,
  s3: a => `\n  backend "s3" {\n    bucket       = "CHANGE_ME"\n    key          = "${a}/terraform.tfstate"\n    region       = "us-east-1"\n    encrypt      = true\n    use_lockfile = true\n  }\n`, gcs: a => `\n  backend "gcs" {\n    bucket = "CHANGE_ME"\n    prefix = "${a}"\n  }\n` };
on(["t-for", "t-app", "t-state"], () => {
  const p = $("#t-for").value, app = $("#t-app").value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project", [src, ver, prov, vars, res] = TF[p];
  const v = vars.map(([n, d, def, secret]) => `variable "${n}" {\n  description = "${d}"\n  type        = string\n${def ? `  default     = "${def}"\n` : ""}${secret ? "  sensitive   = true\n" : ""}}`).join("\n\n");
  const tags = p === "proxmox" ? "" : `locals {\n  tags = {\n    project    = "${app}"\n    managed_by = "terraform"\n  }\n}\n\n`;
  $("#t-out").value = `terraform {\n  required_version = ">= 1.10"\n\n  required_providers {\n    ${p} = {\n      source  = "${src}"\n      version = "${ver}"\n    }\n  }\n${STATE[$("#t-state").value](app)}}\n\n${prov}\n\n${v}\n\n${tags}${res(app)}\n`;
});

/* JSON to Terraform */
const hstr = s => JSON.stringify(s).replace(/([$%])\{/g, "$1$1{"), hkey = k => /^[A-Za-z_][\w-]*$/.test(k) ? k : hstr(k);
function hcl(v, pad = "") {
  if (v === null || typeof v === "boolean" || typeof v === "number") return String(v);
  if (typeof v === "string") return hstr(v);
  if (Array.isArray(v)) return !v.length ? "[]" : v.some(x => x && typeof x === "object") ? `[\n${v.map(x => `${pad}  ${hcl(x, pad + "  ")},\n`).join("")}${pad}]` : `[${v.map(x => hcl(x)).join(", ")}]`;
  return !Object.keys(v).length ? "{}" : `{\n${hrows(v, pad + "  ")}${pad}}`;
}
/* Lines up the equals signs the way terraform fmt does: a value that spans lines starts a new run. */
function hrows(v, pad) {
  const rows = Object.keys(v).map(k => [hkey(k), hcl(v[k], pad)]);
  let out = "", run = [];
  const flush = () => { const w = Math.max(0, ...run.map(x => x[0].length)); run.forEach(([k, x]) => { out += `${pad}${k.padEnd(w)} = ${x}\n`; }); run = []; };
  rows.forEach(x => { if (x[1].includes("\n")) { flush(); run = [x]; flush(); } else run.push(x); });
  flush();
  return out;
}
function htype(v) {
  if (v === null) return "any";
  if (typeof v === "boolean") return "bool";
  if (typeof v !== "object") return typeof v;
  if (Array.isArray(v)) { const t = [...new Set(v.map(htype))]; return t.length === 1 ? `list(${t[0]})` : t.length ? `tuple([${v.map(htype).join(", ")}])` : "list(any)"; }
  const t = Object.entries(v);
  return t.length && t.every(([, x]) => typeof x === "string") ? "map(string)" : t.length ? `object({ ${t.map(([k, x]) => `${hkey(k)} = ${htype(x)}`).join(", ")} })` : "map(any)";
}
on(["h-kind", "h-in"], () => {
  let v, why = "";
  try { v = JSON.parse($("#h-in").value); if (!v || typeof v !== "object" || Array.isArray(v)) why = "Start with { and give each value a name."; } catch (e) { why = "Not valid JSON. " + e.message; }
  const odd = !why && Object.keys(v).find(k => !/^[A-Za-z_][\w-]*$/.test(k));
  if (odd !== undefined && odd !== false) why = `"${odd}" can't be a Terraform variable name.`;
  if (!check($("#h-in"), $("#h-msg"), !why, why)) { $("#h-out").value = ""; return; }
  const keys = Object.keys(v);
  $("#h-out").value = $("#h-kind").value === "vals" ? hrows(v, "") : keys.map(k => { const d = hcl(v[k], "  "); return `variable "${k}" {\n  type${d.includes("\n") ? "" : "   "} = ${htype(v[k])}\n  default = ${d}\n}\n`; }).join("\n");
});

/* MCP server setup */
on(["m-app", "m-name", "m-kind", "m-cmd", "m-url", "m-env"], () => {
  const app = $("#m-app").value, local = $("#m-kind").value === "stdio", name = $("#m-name").value.trim(), env = $("#m-env").value.trim(), msg = $("#m-msg");
  $("#m-local").hidden = !local; $("#m-remote").hidden = local;
  let words = [], why = "";
  try { words = shellWords($("#m-cmd").value).map(x => x.replace(/\u0001/g, "$$")); } catch (e) { why = e; }
  if (!/^[\w-]+$/.test(name)) why = "Use letters, numbers, hyphens and underscores in the server name.";
  else if (local && !why && !words.length) why = "Enter the command that starts the server.";
  else if (!local && !/^https?:\/\/\S+$/.test($("#m-url").value.trim())) why = "Enter an address that starts with https://.";
  else if (env && !/^[A-Za-z_]\w*$/.test(env)) why = "Enter only the variable's name, such as MY_TOKEN. Don't paste the key itself.";
  msg.textContent = why;
  if (why) { $("#m-out").value = ""; return; }
  const ref = app === "claude" ? "${" + env + "}" : "${env:" + env + "}", s = {};
  if (local) { if (app !== "cursor") s.type = "stdio"; s.command = words[0]; if (words.length > 1) s.args = words.slice(1); if (env) s.env = { [env]: ref }; }
  else { if (app !== "cursor") s.type = "http"; s.url = $("#m-url").value.trim(); if (env) s.headers = { Authorization: "Bearer " + ref }; }
  $("#m-out").value = JSON.stringify({ [app === "vscode" ? "servers" : "mcpServers"]: { [name]: s } }, null, 2) + "\n";
  const file = { claude: ".mcp.json in the top folder of your project", vscode: ".vscode/mcp.json in your project", cursor: ".cursor/mcp.json in your project" }[app];
  $("#m-note").textContent = `Save it as ${file}.` + (env ? ` Set ${env} on your computer first. The file only refers to it, so the key stays out of Git.` : "");
});

/* AGENTS.md */
const RULES = [["Never run commands that change real systems", "Never run `terraform apply`, `terraform destroy`, `kubectl delete` or anything else that changes real systems. Prepare the change and stop.", 1],
  ["Show the plan first", "For infrastructure changes, run `terraform plan` and include a summary of what will be added, changed and destroyed.", 1], ["Keep secrets out", "Never write passwords, keys or tokens into code, logs or commits. Refer to a secret store or an environment variable.", 1],
  ["Stay away from production", "Don't read from or write to production. Use the development environment.", 1], ["Work on a branch", "Make changes on a branch and open a pull request. Never push to `main`.", 1], ["Ask before adding dependencies", "Ask before adding a module, package or provider, and pin its version.", 0], ["Keep changes small", "Change only what the task needs. Don't reformat or rename unrelated files.", 0], ["Say when unsure", "If a requirement is unclear or a command fails twice, stop and ask.", 0]];
$("#a-rules").append(...RULES.map(([t, , d], i) => el("label", {}, el("input", { type: "checkbox", value: i, checked: !!d }), el("span", { textContent: t }))));
function agents() {
  const [what, chk, test] = ["a-what", "a-check", "a-test"].map(i => $("#" + i).value.trim()), rules = [...document.querySelectorAll("#a-rules :checked")].map(b => "- " + RULES[b.value][1]);
  const cmds = [chk && `- Check: \`${chk}\``, test && `- Test: \`${test}\``].filter(Boolean);
  $("#a-out").value = ["# AGENTS.md", what && `## Project overview\n\n${what.replace(/[.]?$/, ".")}`, cmds.length && `## Commands\n\n${cmds.join("\n")}\n\nRun these before you say a task is finished, and fix what they report.`, rules.length && `## Rules\n\n${rules.join("\n")}`].filter(Boolean).join("\n\n") + "\n";
}
$("#a-rules").addEventListener("change", agents);
on(["a-what", "a-check", "a-test"], agents);

/* Local AI memory: weights + context (KV cache) + overhead. Context assumes 8 key-value heads of 128 values. */
const LAYERS = [[1, 24], [4, 36], [8, 36], [14, 40], [32, 64], [70, 80], [400, 96]];
on(["g-size", "g-q", "g-ctx", "g-card"], () => {
  const size = num("g-size"), card = num("g-card"), ok = size > 0 && card > 0;
  $("#g-facts").hidden = $("#g-bar").hidden = !ok;
  if (!ok) { $("#g-out").textContent = "Enter sizes above zero"; return; }
  let k = LAYERS.findIndex(([s]) => s >= size); k = k < 0 ? LAYERS.length - 1 : Math.max(k, 1);
  const [a, la] = LAYERS[k - 1], [b, lb] = LAYERS[k], t = Math.min(1, Math.max(0, Math.log(size / a) / Math.log(b / a)));
  const w = size * num("g-q") / 8, kv = 2 * (la + (lb - la) * t) * 8 * 128 * 2 * num("g-ctx") / 1e9, extra = 0.6 + w * 0.04, need = w + kv + extra;
  const g = v => `${v < 10 ? v.toFixed(1) : Math.round(v)} GB`;
  $("#g-out").textContent = `Needs about ${g(need)}. ` + (need <= card * 0.95 ? "It should fit." : need <= card * 1.05 ? "It's too close to call." : "It won't fit fully on the card.");
  $("#g-bar").replaceChildren(...[w, kv, extra].map(v => { const i = el("i"); i.style.width = v / Math.max(need, card) * 100 + "%"; return i; }));
  facts($("#g-facts"), [["Model", g(w)], ["Context", g(kv)], ["Working space", g(extra)], ["Your card", g(card)]]);
});

/* AI cost */
on(["p-req", "p-in", "p-outk", "p-ip", "p-op", "p-cp", "p-hit"], () => {
  const [req, tin, tout, ip1, op, cp] = ["p-req", "p-in", "p-outk", "p-ip", "p-op", "p-cp"].map(num), hit = num("p-hit") / 100;
  $("#p-hit-out").textContent = num("p-hit");
  const ok = [req, tin, tout, ip1, op, cp].every(v => v >= 0);
  $("#p-facts").hidden = !ok;
  if (!ok) { $("#p-out").textContent = "Enter numbers of zero or more"; return; }
  const m = v => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: v && v < 0.1 ? 4 : 2 });
  const input = tin * ((1 - hit) * ip1 + hit * cp) / 1e6, output = tout * op / 1e6, one = input + output;
  $("#p-out").textContent = `About ${m(one * req * 30)} for 30 days`;
  facts($("#p-facts"), [["Each request", m(one)], ["Each day", m(one * req)], ["Input share", one ? `${Math.round(input / one * 100)}%` : "0%"], ["Tokens in 30 days", Math.round((tin + tout) * req * 30).toLocaleString("en-US")]]);
});

/* Side tabs inside a tool */
document.querySelectorAll(".sidetabs").forEach(box => {
  const tabs = [...box.querySelectorAll("[role=tab]")];
  const show = (t, focus) => {
    tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute("aria-controls")); if (!p.dataset.shared) p.hidden = !on; else if (on) p.setAttribute("aria-labelledby", x.id); });
    if (focus) t.focus();
    box.dispatchEvent(new CustomEvent("tab", { detail: t.dataset.tab }));
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(t));
    t.addEventListener("keydown", e => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); show(tabs[(i + step + tabs.length) % tabs.length], true); }
    });
  });
  show(tabs[0]);
});

/* Filament settings. Print values come from the 3D Printing Cheat Sheet. */
const FIL = {
  PLA: { nozzle: "190 to 220 °C", bed: "50 to 60 °C", fan: "100%", box: "Not needed", dry: "50 to 55 °C for 4 to 6 hours", z: "0.15 to 0.2 mm", brim: "0.1 to 0.15 mm", dd: "0.4 to 1.0 mm", bow: "3 to 6 mm", soft: "about 55 to 60 °C", tip: "The easiest one to start with. Don't leave it in a hot car." },
  PETG: { nozzle: "220 to 250 °C", bed: "70 to 85 °C", fan: "30 to 50%", box: "Not needed", dry: "60 to 65 °C for 6 to 8 hours", z: "0.2 to 0.25 mm", brim: "0.15 to 0.25 mm, or use brim ears", dd: "0.4 to 1.0 mm", bow: "3 to 6 mm", soft: "about 75 to 80 °C", tip: "Raise the first layer by 0.02 to 0.05 mm, because it sticks hard. Use a textured plate or glue stick to protect a smooth one." },
  TPU: { nozzle: "210 to 235 °C", bed: "30 to 60 °C", fan: "50 to 100%", box: "Not needed", dry: "50 to 65 °C for 6 to 8 hours", z: "", brim: "", dd: "0 to 1.0 mm, as little as you can", bow: "Hard to print with a Bowden tube", soft: "varies by brand", tip: "Print slowly, about 20 to 40 mm/s for softer types. Keep it out of a filament changer if the maker says so." },
  "ABS or ASA": { nozzle: "230 to 260 °C", bed: "90 to 110 °C", fan: "0 to 30%", box: "Needed", dry: "65 to 80 °C for 4 to 8 hours", z: "0.15 to 0.2 mm", brim: "Same as PLA, but use a wide brim", dd: "0.4 to 1.0 mm", bow: "3 to 6 mm", soft: "about 95 to 100 °C", tip: "It gives off fumes, so ventilate the room. Let the part cool slowly to avoid warping. ASA lasts longer in the sun." },
  Nylon: { nozzle: "250 to 290 °C", bed: "70 to 100 °C with glue stick", fan: "0 to 30%", box: "Needed", dry: "80 to 90 °C for 8 to 12 hours", z: "", brim: "", dd: "0.4 to 1.0 mm", bow: "3 to 6 mm", soft: "about 100 to 150 °C", tip: "It soaks up water within hours, so print from a dry box. Carbon fibre types need a hardened nozzle. Check that your hotend is rated for this heat." },
  PC: { nozzle: "260 to 300 °C", bed: "100 to 120 °C", fan: "0 to 20%", box: "Needed", dry: "80 °C for 8 hours", z: "", brim: "", dd: "0.4 to 1.0 mm", bow: "3 to 6 mm", soft: "about 110 to 120 °C", tip: "Strong, but it warps. Check that your hotend and bed can reach these temperatures." },
};
let fil = "PLA";
function filament() {
  const f = FIL[fil], d = +$("#fil-noz").value, direct = $("#fil-ext").value === "dd", n = v => +v.toFixed(2);
  $("#fil-name").textContent = fil;
  facts($("#fil-out"), [["Nozzle", f.nozzle], ["Bed", f.bed], ["Part fan", f.fan], ["Enclosure", f.box], ["Layer height", `${n(d * .25)} to ${n(d * .75)} mm, start at ${n(d / 2)}`], ["Line width", `${n(d * 1.05)} to ${n(d * 1.25)} mm`],
    ["Retraction", direct ? f.dd : f.bow], ["Pressure advance", direct ? "0.02 to 0.1" : "0.3 to 1.0"], ...(f.z ? [["Support Z gap", f.z], ["Brim gap", f.brim]] : []), ["Dry it at", f.dry], ["Softens at", f.soft]]);
  $("#fil-tip").textContent = f.tip;
}
$("#filament .sidetabs").addEventListener("tab", e => { fil = e.detail; filament(); });
$("#fil-noz").addEventListener("input", filament); $("#fil-ext").addEventListener("input", filament);
filament();

/* Printer calibration */
const res = (id, ok, big, rows, bad) => { $(`#${id}-big`).textContent = ok ? big : bad; const f = $(`#${id}-f`); f.hidden = !ok; if (ok) facts(f, rows); };
const nums = (...ids) => ids.map(num), fine = (...v) => v.every(x => Number.isFinite(x)), r3 = v => +v.toFixed(3), r4 = v => +v.toFixed(4);
on(["cf-how", "cf-old", "cf-mod", "cf-want", "cf-got"], () => {
  const [old, mod, want, got] = nums("cf-old", "cf-mod", "cf-want", "cf-got"), block = $("#cf-how").value === "block";
  $("#cf-block").hidden = !block; $("#cf-wall").hidden = block;
  const ok = fine(old) && old > 0 && (block ? fine(mod) : fine(want, got) && want > 0 && got > 0), v = block ? old * (100 + mod) / 100 : old * want / got;
  res("cf", ok, `New flow ratio: ${r3(v)}`, [["Change", `${v >= old ? "+" : ""}${((v / old - 1) * 100).toFixed(1)}%`], ["Does it look right?", v < .9 || v > 1.08 ? "It's unusual, so test and measure again" : "Yes, it's in the normal range"]], "Enter a number in each box");
});
on(["ce-old", "ce-ask", "ce-mark", "ce-left", "ce-rot"], () => {
  const [old, ask, mark, left, rot] = nums("ce-old", "ce-ask", "ce-mark", "ce-left", "ce-rot"), out = mark - left, ok = fine(old, ask, out) && old > 0 && ask > 0 && out > 0;
  res("ce", ok, ok ? `New steps: ${(old * ask / out).toFixed(2)} per mm` : "", [["Filament that really went in", `${r3(out)} mm of ${ask} mm`], ["Marlin command", `M92 E${(old * ask / out).toFixed(2)}, then M500 to save`], ...(rot > 0 ? [["Klipper rotation_distance", String(r4(rot * out / ask))]] : [])], "Check the numbers. The part left must be shorter than the mark.");
});
on(["cv-start", "cv-step", "cv-h", "cv-lh", "cv-lw", "cv-safe"], () => {
  const [st, step, h, lh, lw, safe] = nums("cv-start", "cv-step", "cv-h", "cv-lh", "cv-lw", "cv-safe"), ok = fine(st, step, h, lh, lw, safe) && step > 0 && h >= 0 && lh > 0 && lw > 0;
  const max = st + h * step, use = max * (100 - safe) / 100;
  $("#cv-safe-out").textContent = safe;
  res("cv", ok, `Set max flow to ${use.toFixed(1)} mm³/s`, [["Where it started to fail", `${max.toFixed(1)} mm³/s`], ["Fastest speed at that setting", `${Math.floor(use / (lh * lw))} mm/s with ${lh} mm layers and ${lw} mm lines`]], "Enter a number in each box");
});
on(["cp-start", "cp-step", "cp-h"], () => {
  const [st, step, h] = nums("cp-start", "cp-step", "cp-h"), ok = fine(st, step, h) && step > 0 && h >= 0, v = r4(st + h * step);
  res("cp", ok, `Pressure advance: ${v}`, [["Marlin", `M900 K${v}`], ["Klipper", `SET_PRESSURE_ADVANCE ADVANCE=${v}`], ["Slicer", "Save it in the filament profile"]], "Enter a number in each box");
});
on(["cs-want", "cs-got", "cs-hole", "cs-hgot"], () => {
  const [w, g, h, hg] = nums("cs-want", "cs-got", "cs-hole", "cs-hgot"), ok = fine(w, g, h, hg) && w > 0 && g > 0;
  res("cs", ok, `Scale to ${(w / g * 100).toFixed(2)}%`, [["Outside size is off by", `${r3(g - w)} mm`], ["X-Y hole compensation", `${r3((h - hg) / 2)} mm`], ["Worth fixing?", Math.abs(g - w) <= 0.1 ? "No, within 0.1 mm is normal" : "Yes, but check flow first"]], "Enter a number in each box");
});

/* Print cost */
const DENS = { PLA: 1.24, PETG: 1.27, TPU: 1.21, ABS: 1.04, ASA: 1.07, Nylon: 1.14, PC: 1.2 }, AREA = Math.PI * 0.875 ** 2;
["pl-mat", "pg-mat"].forEach(i => $("#" + i).append(...Object.keys(DENS).map(k => el("option", { textContent: k }))));
const cash = v => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
on(["pc-g", "pc-price", "pc-kg", "pc-h", "pc-w", "pc-kwh", "pc-fail"], () => {
  const [g, price, kg, h, w, kwh, fail] = nums("pc-g", "pc-price", "pc-kg", "pc-h", "pc-w", "pc-kwh", "pc-fail"), ok = fine(g, price, kg, h, w, kwh, fail) && [g, price, h, w, kwh].every(v => v >= 0) && kg > 0;
  $("#pc-fail-out").textContent = fail;
  const m = g * price / kg, p = h * w / 1000 * kwh, x = (m + p) * fail / 100;
  res("pc", ok, `About ${cash(m + p + x)} for this print`, [["Filament", cash(m)], ["Electricity", cash(p)], ["Allowance for failures", cash(x)], ["Prints like this from one spool", g > 0 ? String(Math.floor(kg / g)) : "Any number"]], "Enter a number in each box");
});
on(["pl-mat", "pl-all", "pl-empty", "pl-need"], () => {
  const [all, empty, need] = nums("pl-all", "pl-empty", "pl-need"), left = all - empty, d = DENS[$("#pl-mat").value], ok = fine(all, empty, need) && left >= 0, metres = left / d / AREA;
  res("pl", ok, ok ? `${Math.round(left)} g left, about ${Math.round(metres)} m` : "", [["Enough for this print?", need <= left * .97 ? "Yes" : need <= left ? "Only just, so watch it" : `No, you're ${Math.ceil(need - left)} g short`], ["Left afterwards", need <= left ? `${Math.round(left - need)} g` : "None"]], "The full weight must be more than the empty spool");
});
on(["pg-mat", "pg-n", "pg-v", "pg-m", "pg-price"], () => {
  const [n, v, m, price] = nums("pg-n", "pg-v", "pg-m", "pg-price"), ok = fine(n, v, m, price) && [n, v, m, price].every(x => x >= 0), g = n * v * m / 1000 * DENS[$("#pg-mat").value];
  $("#pg-m-out").textContent = m;
  res("pg", ok, `About ${g < 10 ? g.toFixed(1) : Math.round(g)} g of waste`, [["Cost of the waste", cash(g * price / 1000)], ["Length", `${(g / DENS[$("#pg-mat").value] / AREA).toFixed(1)} m`], ["Saved by flushing into infill", "Up to all of it, on parts with enough infill"]], "Enter a number in each box");
});
