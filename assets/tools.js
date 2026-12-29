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
