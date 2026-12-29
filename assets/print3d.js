/* Supports and brims on the Tools page. The values come from the 3D Printing Cheat Sheet.
   The pictures are drawn here, with the gaps enlarged so you can see them. */
const mm = v => `${+v.toFixed(2)} mm`;
const SUP = {
  PLA: { z: [0.15, 0.2], xy: [0.4, 0.6], layers: "2", space: "0.2 mm", fuse: 0.1, sag: 0.28 },
  PETG: { z: [0.2, 0.25], xy: [0.6, 0.8], layers: "2 to 3", space: "0.3 to 0.5 mm", fuse: 0.15, sag: 0.32 },
  "ABS or ASA": { z: [0.15, 0.2], xy: [0.4, 0.6], layers: "2", space: "0.2 mm", fuse: 0.1, sag: 0.28, guess: true },
};
const BRIM = {
  PLA: { gap: [0.1, 0.15], width: "3 to 5 mm", type: "Outer only", lift: "Normal", weld: 0.05, loose: 0.25 },
  PETG: { gap: [0.15, 0.25], width: "3 to 5 mm, or use ears", type: "Ears or painted", lift: "Raise it 0.02 to 0.05 mm for the first layer", weld: 0.1, loose: 0.35 },
  "ABS or ASA": { gap: [0.1, 0.15], width: "8 to 10 mm, because it warps", type: "Outer only", lift: "Normal", weld: 0.05, loose: 0.25, guess: true },
};
const NAMES = {
  orca: { z: "Top Z distance", xy: "Support/object XY distance", layers: "Top interface layers", space: "Top interface spacing", stype: "Support type", gap: "Brim-object gap", width: "Brim width", type: "Brim type", lift: "Z offset" },
  prusa: { z: "Top contact Z distance", xy: "XY separation", layers: "Top interface layers", space: "Interface pattern spacing", stype: "Support style", gap: "Brim separation gap", width: "Brim width", type: "Brim type", lift: "Z offset" },
  cura: { z: "Support Top Distance", xy: "Support X/Y Distance", layers: "Support Roof", space: "Support Roof Line Distance", stype: "Support Structure", gap: "Brim Distance", width: "Brim Width", type: "Brim location", lift: "Z offset, in the printer menu" },
};
const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
const layers = (x, y, w, h, step = 9) => Array.from({ length: Math.floor((h - 1) / step) }, (_, i) => `<path d="M${x} ${y + h - (i + 1) * step}h${w}" class="lay"/>`).join("");
const word = (x, y, t, a = "start") => `<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
const pic = (id, w, h, inner, label) => { $(id).innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`; };
/* Marks a gap with two arrows */
const gapMark = (x, y1, y2, t) => `<path d="M${x} ${y1 - 20}V${y1 - 1}m-4-6 4 6 4-6M${x} ${y2 + 20}V${y2 + 1}m-4 6 4-6 4 6" class="mark"/>${word(x + 12, (y1 + y2) / 2 + 5, t)}`;

/* ---------- Supports ---------- */
let supZ = 0.2;
function supPicture() {
  const s = SUP[$("#su-mat").value], z = +$("#su-try").value, g = z * 110, top = 70, under = top + 44, y = under + g;
  const state = z < s.fuse ? "weld" : z > s.sag ? "sag" : "clean", sag = state === "sag" ? 16 : 0;
  const pillars = [178, 210, 242, 274, 306].map(x => rect(x, y + 20, 9, 230 - y - 20, "sup")).join("");
  const part = `<path class="part" d="M70 ${top}H330V${under}Q245 ${under + sag * 2} 160 ${under}V230H70Z"/>${layers(70, top, 260, 44)}${layers(70, under, 90, 230 - under)}`;
  pic("#su-pic", 460, 262, rect(30, 230, 330, 10, "plate", 3) + `<g class="off">${rect(172, y, 150, 8, "iface")}${rect(172, y + 11, 150, 8, "iface")}${pillars}</g>` + part +
    (state === "weld" ? `<path class="scar" d="M176 ${under + 2}l6 7 8-8 9 9 8-8 10 8 9-9 8 9 10-9 9 9 9-8 9 8 8-9 10 9 9-9 9 8"/>` : "") +
    gapMark(344, under, y, mm(z)) + word(82, top + 28, "Your part") + word(338, 216, "Support"), `Side view of a part over a support with a ${mm(z)} gap`);
  $("#su-pic").className = "pic " + state;
  $("#su-try-out").textContent = mm(z);
  $("#su-say").textContent = state === "weld" ? "Too close. The support sticks to the part and leaves scars." : state === "sag" ? "Too far. It falls off easily, but the underside droops and looks rough." : "Good gap. The support snaps off and the underside stays tidy.";
}
function supports(reset = true) {
  const m = $("#su-mat").value, s = SUP[m], n = NAMES[$("#su-app").value], goal = $("#su-goal").value;
  const at = goal === "easy" ? 1 : goal === "even" ? 0.5 : 0, z = s.z[0] + (s.z[1] - s.z[0]) * at, xy = s.xy[0] + (s.xy[1] - s.xy[0]) * at;
  supZ = +(Math.round(z * 100) / 100).toFixed(2);
  facts($("#su-out"), [[n.z, mm(supZ)], [n.xy, mm(xy)], [n.layers, $("#su-app").value === "cura" ? `On, about ${s.layers} layers thick` : s.layers], [n.space, s.space], [n.stype, $("#su-shape").value === "tree" ? "Tree" : $("#su-app").value === "prusa" ? "Grid or Snug" : "Normal"]]);
  $("#su-note").textContent = (s.guess ? "These start from the PLA values, so print a small test first. " : "") + (goal === "easy" ? "This gives the easiest peel. The underside will be a little rougher." : goal === "even" ? "A balance of easy removal and a tidy underside." : "This gives the tidiest underside, but it takes more effort to remove.");
  if (reset) { $("#su-try").value = supZ; }
  supPicture();
}
["su-mat", "su-app", "su-goal", "su-shape"].forEach(i => $("#" + i).addEventListener("input", () => supports()));
$("#su-try").addEventListener("input", () => { $("#su-pic").classList.remove("go"); supPicture(); });
supports();
function peel(btn, box, words) {
  $(btn).addEventListener("click", () => {
    const p = $(box);
    p.classList.remove("go"); void p.offsetWidth; p.classList.add("go");
    setTimeout(() => p.classList.remove("go"), 2600);
  });
}
peel("#su-peel", "#su-pic"); peel("#br-peel", "#br-pic");

/* Do I need supports? */
on(["sn-a", "sn-fan"], () => {
  const a = +$("#sn-a").value, cool = $("#sn-fan").value === "good" ? 5 : 0, r = a * Math.PI / 180, x = 130 + Math.sin(r) * 150, y = 220 - Math.cos(r) * 150;
  const verdict = a <= 45 + cool ? "ok" : a <= 60 + cool ? "maybe" : "need";
  $("#sn-a-out").textContent = a;
  pic("#sn-pic", 460, 256, rect(30, 220, 380, 10, "plate", 3) + `<path class="part" d="M70 220L${(x - 60).toFixed(1)} ${y.toFixed(1)}H${x.toFixed(1)}L130 220Z"/><path class="guide" d="M130 220V60"/><path class="mark" d="M130 150A70 70 0 0 1 ${(130 + Math.sin(r) * 70).toFixed(1)} ${(220 - Math.cos(r) * 70).toFixed(1)}"/>` +
    (verdict === "need" ? [0.5, 0.72, 0.94].map(t => { const px = 130 + (x - 130) * t, py = 220 + (y - 220) * t + 8; return rect(px - 4, py, 8, Math.max(0, 220 - py), "sup"); }).join("") : "") + word(330, 90, `${a}° lean`), `A wall leaning ${a} degrees from upright`);
  $("#sn-pic").className = "pic " + verdict;
  $("#sn-say").textContent = verdict === "ok" ? "No supports needed. Each layer still rests on the one below." : verdict === "maybe" ? "You might get away without them. Print a small test, slow down, or turn the part." : "Use supports, or turn the part so this face leans less.";
});

/* Tree or grid */
pic("#st-tree", 220, 190, rect(10, 170, 200, 8, "plate", 3) + `<path class="part" d="M30 50Q110 10 190 50V66Q110 34 30 66Z"/><path class="branch" d="M110 170V122M110 128Q100 96 62 66M110 128Q120 96 158 66M110 120V54"/>`, "Tree support branching up to a curved part");
pic("#st-grid", 220, 190, rect(10, 170, 200, 8, "plate", 3) + rect(30, 34, 160, 26, "part") + layers(30, 34, 160, 26) + rect(34, 68, 152, 6, "iface") + [38, 60, 82, 104, 126, 148, 170].map(x => rect(x, 77, 8, 93, "sup")).join(""), "Grid support under a flat part");

/* Two materials */
on(["s2-mat"], () => {
  const m = $("#s2-mat").value, other = m === "PLA" ? "PETG" : "PLA";
  facts($("#s2-out"), [["Part and support body", m], ["Support interface filament", other], ["Top Z distance", "0 mm. Try 0.1 mm if it still sticks"], ["Top interface spacing", "0 mm, so it's solid"], ["Top interface layers", "2 to 3"], ["Support/object XY distance", "0.35 to 0.5 mm"]]);
  pic("#s2-pic", 460, 214, rect(40, 186, 320, 10, "plate", 3) + rect(80, 40, 240, 50, "part") + layers(80, 40, 240, 50) + rect(90, 90, 220, 16, "other") + [100, 136, 172, 208, 244, 280].map(x => rect(x, 106, 12, 80, "part")).join("") + word(92, 72, `${m} part`) + word(330, 103, other) + word(330, 150, `${m} support`), `${other} layer between a ${m} part and its ${m} support`);
});

/* ---------- Brims ---------- */
function brimPicture() {
  const b = BRIM[$("#br-mat").value], gap = +$("#br-try").value, g = gap * 130, state = gap < b.weld ? "weld" : gap > b.loose ? "sag" : "clean";
  const L = 150, R = 310, y = 196, lines = (x0, dir) => [0, 1, 2, 3].map(i => rect(dir > 0 ? x0 + i * 20 : x0 - 19 - i * 20, y, 19, 14, "sup", 4)).join("");
  const lifted = state === "sag" ? 'transform="rotate(-4 310 210)"' : "";
  pic("#br-pic", 460, 244, rect(30, 210, 400, 10, "plate", 3) + `<g ${lifted}>${rect(L, 60, R - L, 150, "part") + layers(L, 60, R - L, 150, 14)}</g>` + `<g class="off left">${lines(L - g, -1)}</g><g class="off">${lines(R + g, 1)}</g>` +
    (state === "weld" ? `<path class="scar" d="M${R + 1} 194l6 5-5 5 6 6M${L - 1} 194l-6 5 5 5-6 6"/>` : "") + `<path class="mark" d="M${R + g / 2} 160v28m-4-6 4 6 4-6"/>` + word(R + g / 2 + 10, 170, mm(gap)) + word(230, 140, "Your part", "middle") + word(R + g + 44, 238, "Brim", "middle"), `Side view of a part with a brim ${mm(gap)} away`);
  $("#br-pic").className = "pic " + state;
  $("#br-try-out").textContent = mm(gap);
  $("#br-say").textContent = state === "weld" ? "Too close. The brim melts into the part, so you end up cutting it off." : state === "sag" ? "Too far. The brim no longer holds the part, so corners can lift." : "Good gap. The brim holds the part down and still snaps off by hand.";
}
function brims() {
  const b = BRIM[$("#br-mat").value], n = NAMES[$("#br-app").value], easy = $("#br-goal").value === "easy", gap = b.gap[easy ? 1 : 0], tall = $("#br-part").value;
  facts($("#br-out"), [[n.gap, mm(gap)], [n.width, tall === "tall" && !b.guess ? "5 to 8 mm, for a tall or thin part" : b.width], [n.type, tall === "corner" ? "Ears, only on the corners that lift" : tall === "tall" ? "Outer only" : b.type], [n.lift, b.lift]]);
  $("#br-note").textContent = (b.guess ? "The gap starts from the PLA value, so print a small test first. " : "") + (easy ? "This gives the easiest peel. If the brim comes loose while printing, reduce the gap by 0.05 mm." : "This holds harder. If the brim is tough to remove, increase the gap by 0.05 mm.");
  $("#br-try").value = gap;
  brimPicture();
}
["br-mat", "br-app", "br-goal", "br-part"].forEach(i => $("#" + i).addEventListener("input", brims));
$("#br-try").addEventListener("input", () => { $("#br-pic").classList.remove("go"); brimPicture(); });
brims();
const top4 = inner => `<rect x="4" y="4" width="192" height="142" rx="8" class="bed"/>${inner}`, box4 = rect(60, 45, 80, 60, "part", 3);
pic("#bt-full", 200, 150, top4([26, 19, 12].map((d, i) => `<rect x="${60 - d}" y="${45 - d}" width="${80 + d * 2}" height="${60 + d * 2}" rx="${d}" class="ring"/>`).join("") + rect(60, 45, 80, 60, "part", 3)), "Full brim seen from above");
pic("#bt-ears", 200, 150, top4([[60, 45], [140, 45], [60, 105], [140, 105]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" class="ear"/>`).join("") + box4), "Round ears on each corner seen from above");
pic("#bt-skirt", 200, 150, top4(`<rect x="28" y="16" width="144" height="118" rx="14" class="ring"/>` + box4), "Skirt around the part without touching it");
pic("#bt-raft", 200, 150, top4(rect(42, 28, 116, 94, "ear", 5) + [50, 64, 78, 92, 106, 120, 134, 148].map(x => `<path d="M${x} 28v94" class="lay"/>`).join("") + box4), "Raft under the whole part");
