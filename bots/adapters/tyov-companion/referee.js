/* tyov-companion referee — the rules, worked out again from what the screen shows, written from the
   two RULEBOOKS (Thousand Year Old Vampire, and So You've Met a Thousand Year Old Vampire), never from
   the app's code. Each check returns findings: [{ type?: "rules", message, detail }]. */

// ---- Thousand Year Old Vampire ------------------------------------------------------------------
// "Playing the Game": roll d10 and d6, subtract the d6 from the d10, move that many Prompts (back if
// negative, a 0 = the same Prompt again). "The Prompts": you can't move back past Prompt 1; landing
// on a Prompt whose entries are all used, move along to the next Prompt. Appendix Five (group play):
// two d10s minus the single d6. Prompts 72–80 have one entry each ("The game is over").
const ENTRIES = (n) => (n >= 72 ? 1 : 3);
function expectedLanding(before, diff, visits) {
  let t = Math.max(1, before + diff);
  while (t < 80 && (visits[t] || 0) >= ENTRIES(t)) t++;
  return t;
}
function move({ before, dice, prompt, tier, visits, group }) {
  const d10 = dice.filter((d) => d.die === "d10").map((d) => d.v), d6 = dice.filter((d) => d.die === "d6").map((d) => d.v);
  const out = [];
  if (d10.length !== (group ? 2 : 1) || d6.length !== 1) return [{ message: `The roll showed ${d10.length} d10 and ${d6.length} d6`, detail: group ? "group play: two d10s and one d6" : "one d10 and one d6" }];
  if (d10.some((v) => v < 1 || v > 10) || d6[0] < 1 || d6[0] > 6) out.push({ message: `A die showed an impossible face (${d10.join("+")}, ${d6[0]})` });
  const diff = d10.reduce((a, b) => a + b, 0) - d6[0];
  const want = expectedLanding(before, diff, visits || {});
  if (prompt !== want) out.push({ message: `From Prompt ${before}, d10 ${d10.join("+")} − d6 ${d6[0]} = ${diff} should land on Prompt ${want}; the app shows ${prompt}` });
  return out;
}
// A Prompt's entries are met in order: a the first time, b the second, c the third.
function tier({ prompt, tier: t, visits }) {
  const seen = (visits || {})[prompt] || 0;
  const want = "abc"[Math.min(seen, ENTRIES(prompt) - 1)];
  return t && t !== want ? [{ message: `Prompt ${prompt} visited ${seen} time(s) before should show entry ${want}; the app shows ${t}` }] : [];
}

// "Vampire Creation": three Skills, three Resources, a Mark, at least three Mortals, one Immortal,
// and one Experience in each of five Memories.
function creation(s) {
  const out = [];
  const mortals = s.characters.filter((c) => c.type === "Mortal").length, imm = s.characters.filter((c) => c.type === "Immortal").length;
  if (s.skills.length !== 3) out.push(`${s.skills.length} Skills, the rules say 3`);
  if (s.resources.length !== 3) out.push(`${s.resources.length} Resources, the rules say 3`);
  if (s.marks.length !== 1) out.push(`${s.marks.length} Marks, the rules say 1`);
  if (mortals < 3) out.push(`${mortals} mortal Characters, the rules say at least 3`);
  if (imm !== 1) out.push(`${imm} immortal Characters, the rules say 1 (the one who made you)`);
  if (s.memories.length !== 5) out.push(`${s.memories.length} Memories, the rules say 5`);
  s.memories.forEach((m, i) => { if (m.filled !== 1) out.push(`Memory ${i + 1} has ${m.filled} Experiences, the rules say 1`); });
  if (s.skills.some((k) => k.checked || k.lost) || s.resources.some((r) => r.lost)) out.push("A new vampire starts with a checked or lost trait");
  return out;
}

// Things that hold all game long ("Memories", "Diary").
function holds(s) {
  const out = [];
  const active = s.memories.filter((m) => !m.lost && m.state !== "starred");
  if (active.length > 5) out.push({ rule: "tyov-mem-cap", message: `${active.length} Memories held at once; the rules allow five` });
  s.memories.forEach((m, i) => {
    const cap = m.state === "vast" ? 5 : 3;   // Vast is a Prompt-made exception (Appendix One 51c-style)
    if (m.cap && m.cap !== cap) out.push({ rule: "tyov-exp-cap", message: `Memory ${i + 1} offers ${m.cap} Experience slots; the rules say ${cap}` });
    if (m.filled > cap) out.push({ rule: "tyov-exp-cap", message: `Memory ${i + 1} holds ${m.filled} Experiences; the rules say at most ${cap}` });
  });
  const diary = s.diary.filter((m) => !m.lost);
  if (diary.length > 4) out.push({ rule: "tyov-diary-cap", message: `The Diary holds ${diary.length} Memories; the rules say four` });
  const diaries = s.resources.filter((r) => r.diary && !r.lost).length;
  if (diaries > 1) out.push({ rule: "tyov-diary-one", message: `${diaries} Diaries held; the rules say one at a time` });
  return out;
}

// ---- So You've Met a Thousand Year Old Vampire --------------------------------------------------
// "5. Playing the Game": d10 − d6; the first roll counts from Prompt 5 (0 stays on 5).
function symaMove({ before, dice, prompt }) {
  const d10 = dice.filter((d) => d.die === "d10").map((d) => d.v), d6 = dice.filter((d) => d.die === "d6").map((d) => d.v);
  if (d10.length !== 1 || d6.length !== 1 || !prompt) return [];
  const from = before || 5, want = Math.max(1, from + d10[0] - d6[0]);
  // A used-up Prompt passes to the next one, so the landing can only be later, never earlier.
  return prompt < want ? [{ message: `From Prompt ${from}, d10 ${d10[0]} − d6 ${d6[0]} should land on Prompt ${want} (or a later one if it's used up); the app shows ${prompt}` }] : [];
}
// "Skulls, the Death Die & Checking the Coffin": the story ends when the die is lower than the Skulls.
function coffin({ total, skulls, failed }) {
  const want = total < skulls;
  return want === failed ? [] : [`The Death Die showed ${total} against ${skulls} Skulls: the rules say ${want ? "the story ends" : "they survive"}, the app says ${failed ? "the story ends" : "they survive"}`];
}
// "Begin Play" / "4. Finishing Paperwork": four Arcs with five Experiences, two Skulls each, at least
// three Relationships.
function symaSetup(s) {
  const out = [];
  if (s.arcs !== 4) out.push(`${s.arcs} Arcs, the rules say 4`);
  if (s.exps !== 5) out.push(`${s.exps} Experiences, the rules say 5`);
  if (s.skulls !== 2) out.push(`You start with ${s.skulls} Skulls, the rules say 2`);
  if (s.rels < 3) out.push(`${s.rels} Relationships, the rules say at least 3`);
  s.relSkulls.forEach((k, i) => { if (k !== 2) out.push(`Relationship ${i + 1} starts with ${k} Skulls, the rules say 2`); });
  return out;
}

module.exports = { ENTRIES, expectedLanding, move, tier, creation, holds, symaMove, coffin, symaSetup };
