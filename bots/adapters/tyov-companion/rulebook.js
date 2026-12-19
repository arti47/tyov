/* tyov-companion rules checks (npm run bots:rules) and the rules inventory.
   Written from the two rulebooks the owner supplied (text-only editions, no page numbers), never from
   the app's code:
     TYOV = Thousand Year Old Vampire (Tim Hutchings)
     SYMA = So You've Met a Thousand Year Old Vampire (Tim Hutchings, 2026)
   Citations name the chapter; the pages are missing because those editions carry none. */
const F = require("./flows");
const ref = require("./referee");

const T = (ch) => `Rulebook (Thousand Year Old Vampire) — ${ch}`;
const S = (ch) => `Rulebook (So You've Met a Thousand Year Old Vampire) — ${ch}`;

const rules = [
  // Thousand Year Old Vampire
  { id: "tyov-dice", rule: "Play with a d10 and a d6", cite: T("What is needed to play?"), status: "checked" },
  { id: "tyov-move", rule: "Roll d10 and d6, subtract the d6 from the d10, move that many Prompts: forward if positive, back if negative, the same Prompt on a 0", cite: T("Playing the Game"), status: "checked" },
  { id: "tyov-start", rule: "Start at Prompt 1: the first roll counts from Prompt 1", cite: T("The Prompts; Appendix Six, Play Examples (8 − 3 from Prompt 1 → Prompt 6)"), status: "checked" },
  { id: "tyov-floor", rule: "You can't move backward past Prompt 1; just encounter 1 again", cite: T("The Prompts"), status: "checked" },
  { id: "tyov-tier", rule: "The first landing on a Prompt resolves entry a, the second b, the third c", cite: T("Playing the Game; The Prompts"), status: "checked" },
  { id: "tyov-moveon", rule: "Landing on a Prompt whose entries are all answered, move along to the next Prompt", cite: T("Playing the Game; The Prompts"), status: "checked" },
  { id: "tyov-end", rule: "A Prompt that says the game is over ends it (Prompts 72–80): no more rolls", cite: T("The Game Ends…; Prompts 72a–80a"), status: "checked" },
  { id: "tyov-create", rule: "A new vampire has three Skills, three Resources, a Mark, at least three Mortals, one Immortal and one Experience in each of five Memories", cite: T("Vampire Creation"), status: "checked" },
  { id: "tyov-mem-cap", rule: "Five Memories; a new one past five means forgetting (or the Diary)", cite: T("Memories"), status: "checked" },
  { id: "tyov-exp-cap", rule: "A Memory holds up to three Experiences", cite: T("Memories"), status: "checked" },
  { id: "tyov-diary-cap", rule: "A Diary holds up to four Memories", cite: T("Diary"), status: "checked" },
  { id: "tyov-diary-one", rule: "One Diary at a time, kept as a Resource", cite: T("Diary"), status: "checked" },
  { id: "tyov-diary-frozen", rule: "No further Experiences may be added to a Memory in the Diary", cite: T("Diary"), status: "gap", why: "needs a Memory moved to the Diary first; the playthrough (npm run playthrough) covers the Keep shelf, a bots case isn't written yet" },
  { id: "tyov-diary-lost", rule: "Losing the Diary strikes out the Memories it held", cite: T("Diary"), status: "gap", why: "needs a Diary with Memories, then a Lose-a-Resource Prompt; not written yet" },
  { id: "tyov-check-once", rule: "A Skill can be checked only once", cite: T("Skills"), status: "checked" },
  { id: "tyov-ladder-check", rule: "Told to check a Skill with none unchecked: lose a Resource instead", cite: T("Playing the Game"), status: "checked" },
  { id: "tyov-ladder-lose", rule: "Told to lose a Resource with none left: check a Skill instead", cite: T("Playing the Game"), status: "checked" },
  { id: "tyov-ladder-end", rule: "Can neither check a Skill nor lose a Resource: the game is over", cite: T("Playing the Game; The Game Ends…"), status: "checked" },
  { id: "tyov-experience", rule: "Every answered Prompt creates an Experience in a Memory unless the Prompt says otherwise", cite: T("Playing the Game; Memories"), status: "gap", why: "the Keep beat is played by every bot night but no check compares Experience counts yet (forgetting makes the count move both ways)" },
  { id: "tyov-old-age", rule: "Now and then a Mortal dies of old age (every four or five Prompts)", cite: T("Characters"), status: "manual", why: "the player decides when; the app only nudges" },
  { id: "tyov-no-kill", rule: "Characters die only when a Prompt says so (or old age)", cite: T("Characters"), status: "manual", why: "the app never kills on its own; nothing to measure beyond the step cards the player taps" },
  { id: "tyov-group", rule: "Group play: roll two d10s and subtract the single d6", cite: T("Appendix Five, multiplayer — Quick Games"), status: "checked" },
  { id: "tyov-group-shared", rule: "Group play: a Prompt another player already met goes to its next entry", cite: T("Appendix Five, multiplayer — Quick Games"), status: "manual", why: "one shared track on one device: the same rule as tyov-tier; separate players aren't modelled" },
  // So You've Met a Thousand Year Old Vampire
  { id: "syma-dice", rule: "Roll a d10 and a d6 and subtract the d6", cite: S("5. Playing the Game"), status: "checked" },
  { id: "syma-start", rule: "The first roll counts from Prompt 5 (a 0 stays on Prompt 5)", cite: S("5. Playing the Game"), status: "checked" },
  { id: "syma-move", rule: "Advance or fall back by d10 − d6; a used-up Prompt passes to the next", cite: S("5. Playing the Game; Prompts, Arcs, and Experiences"), status: "checked" },
  { id: "syma-setup", rule: "Four Arcs and five Experiences; you and each Relationship start with two Skulls; at least three Relationships", cite: S("Begin Play; 4. Finishing Paperwork; Prompts, Arcs, and Experiences"), status: "checked" },
  { id: "syma-coffin", rule: "Check the Coffin: a Death Die lower than the Skulls ends that story", cite: S("Skulls, the Death Die & Checking the Coffin"), status: "checked" },
  { id: "syma-bottom", rule: "Only the bottommost Experience of an Arc can be Changed", cite: S("Prompts, Arcs, and Experiences"), status: "gap", why: "read through the Write beat's Arc buttons, not checked yet (the logic is unit-tested)" },
  { id: "syma-free", rule: "No matching Experience: write under any Arc and take two Skulls", cite: S("5. Playing the Game; Changing an Experience"), status: "gap", why: "not checked yet" },
  { id: "syma-rtn", rule: "Return to Normal: Change bottom Experiences into Lives, all or none, then end or keep rolling", cite: S("The Return to Normal"), status: "manual", why: "the player chooses; the bots only end it" },
];

// ---- page helpers (screen only) ----
const look = (u) => u.eval(F.READ);
async function newVampire(u) {
  // The app ignores taps for 0.7 s after a screen opens (its ghost-tap guard), hence the pauses.
  await u.tap("game-tyov"); await u.wait(800);
  await u.tap("wiz-surprise"); await u.wait(800);
  await u.tap("wiz-next"); await u.wait(900);
}
async function newMortal(u) {
  await u.tap("game-syma"); await u.wait(800);
  await u.page.locator("#symaSetup button:visible", { hasText: "Surprise me" }).click(); await u.wait(800);
  await u.page.locator("#symaSetup button:visible", { hasText: /^Begin/ }).first().click(); await u.wait(900);
}
// A clean device: clear the storage and keep the app's pending debounced save from writing the
// last game back before the reload lands.
async function fresh(u) {
  await u.page.evaluate(() => { localStorage.clear(); localStorage.setItem("tyov_welcome_seen", "1"); localStorage.setItem("bots.init", "1");
    Storage.prototype.setItem = function () {}; });
}
// Real (positioned) taps for the menu: the app's ghost-tap guard drops a synthetic click with no
// position for 0.7 s after the menu opens, but lets a real tap elsewhere through, as for a person.
const real = async (u, name) => { await u.page.locator(u.screen.sel(name)).filter({ visible: true }).first().click({ timeout: 3000 }); await u.wait(120); };
async function keeper(u) { await real(u, "menu"); await real(u, "keeper"); await u.wait(100); }
async function jump(u, n) { await keeper(u); await u.type("jump-num", n); await u.tap("jump-go"); await u.wait(300); }
// Read · Do · Write · Gain · Keep without doing the steps (the Guided design lets you go on).
async function finishNight(u) {
  for (let g = 0; g < 12; g++) {
    const s = await look(u);
    if (s.stage === "roll") return s;
    if (s.stage === "write") { await u.type("journal", "A bot's answer."); await u.tap("write-next"); }
    else if (s.stage === "remember") {
      const sel = ["#keepShelf .vessel.is-open", "#keepShelf .vessel-new:not(.is-closed)", "#keepShelf button:has-text('end the night')"];
      let done = false;
      for (const c of sel) { const l = await F.visible(u.page, c); if (l) { await l.click(); done = true; break; } }
      if (!done) throw new Error("Keep: no place to file the answer");
      await u.wait(300);
      const sheet = await F.visible(u.page, "#editSheet .sheet-head .icon-btn"); if (sheet) await sheet.click();
    } else await u.tap("next");
    await u.wait(200);
  }
  throw new Error("the night never came back to the Roll");
}
async function roll(u, wait = 750) { await u.tap("roll"); await u.wait(wait); return look(u); }
async function undo(u) { await real(u, "menu"); await real(u, "undo"); await u.wait(100); }
const d10 = (s) => s.dice.filter((d) => d.die === "d10").map((d) => d.v);
const d6 = (s) => (s.dice.find((d) => d.die === "d6") || {}).v;
const land = (want) => (s) => (s.prompt === want ? [] : [`expected Prompt ${want}, the app shows Prompt ${s.prompt}${s.tier}`]);
const landTier = (want, t) => (s) => (s.prompt === want && s.tier === t ? [] : [`expected Prompt ${want}${t}, the app shows Prompt ${s.prompt}${s.tier}`]);

// The Vampire tab's cards, by name.
async function traitNames(u, list) {
  return u.eval((id) => [...document.querySelectorAll("#" + id + " .t-card")].map((c) => ({ name: c.querySelector(".t-name").textContent.trim(), checked: c.classList.contains("is-checked"), lost: c.classList.contains("strikethrough") })), list);
}
async function openTrait(u, list, i) {
  await u.tap("tab-vampire"); await u.wait(150);
  await u.page.locator(`#vTiles .v-tile[onclick*="'${list === "skillsList" ? "skills" : "resources"}'"]`).click(); await u.wait(150);
  await u.page.locator(`#${list} .t-card-btn`).nth(i).click(); await u.wait(150);
}
async function sheetButton(u, re) { const b = u.page.locator("#editSheetBody button", { hasText: re }).first(); await b.click(); await u.wait(150); }
async function closeSheet(u) { const x = await F.visible(u.page, "#editSheet .sheet-head .icon-btn"); if (x) await x.click(); await u.wait(120); }
async function checkAllSkills(u) {
  const n = (await traitNames(u, "skillsList")).length;
  for (let i = 0; i < n; i++) { await openTrait(u, "skillsList", i); await sheetButton(u, /^Check this Skill/); await closeSheet(u); }
}
async function loseAllResources(u) {
  const n = (await traitNames(u, "resourcesList")).length;
  for (let i = 0; i < n; i++) { await openTrait(u, "resourcesList", i); await sheetButton(u, /^Lose/); await closeSheet(u); }
}
// Tap the Do step named like `re` and say what the screen offers next.
async function tapStep(u, re) {
  await u.tap("tab-night"); await u.wait(150);
  for (let g = 0; g < 3 && (await look(u)).stage !== "obey"; g++) { await u.tap("next"); await u.wait(150); }
  const card = u.page.locator("#stepCards .step-card", { hasText: re }).first();
  if (!(await card.count())) throw new Error(`no "${re}" step on Prompt ${(await look(u)).prompt}`);
  await card.locator(".step-main").click(); await u.wait(300);
  return u.eval(() => {
    const vis = (e) => e && e.getClientRects().length && !e.closest("[hidden]");
    const pick = document.querySelector(".trait-picker");
    const modal = document.querySelector("#appModal .modal-content");
    return {
      picker: vis(pick) ? (pick.textContent || "").replace(/\s+/g, " ").trim() : "",
      rows: vis(pick) ? [...pick.querySelectorAll(".tp-row")].map((r) => ({ text: r.textContent.replace(/\s+/g, " ").trim(), disabled: r.disabled || r.classList.contains("tp-on") })) : [],
      modal: vis(modal) ? modal.textContent.replace(/\s+/g, " ").trim() : "",
    };
  });
}

// SYMA: the coffin sheet after opening it.
async function coffinWith(u, skulls) {
  await keeper(u); await u.type("syma-skulls-num", skulls); await u.tap("syma-skulls-set"); await u.wait(150);
  await u.tap("syma-coffin"); await u.wait(250);
  await u.tap("coffin-open"); await u.wait(250);
  return u.eval(() => {
    const net = (document.querySelector("#coffinResult .die-net") || {}).textContent || "";
    const m = /(\d+) vs (\d+) Skulls/.exec(net) || [];
    return { total: +m[1], skulls: +m[2], failed: !!document.querySelector("#coffinResult .coffin-verdict.is-fail"), text: net };
  });
}
async function symaRead(u) {
  return u.eval(() => {
    const seal = (document.querySelector("#symaSeal") || {}).textContent || "";
    const m = /(\d+)\s*([abc]?)/.exec(seal) || [];
    const dice = [...document.querySelectorAll("#symaDice svg[aria-label]")].map((s) => { const k = /(d10|d6): (\d+)/.exec(s.getAttribute("aria-label")); return k ? { die: k[1], v: +k[2] } : null; }).filter(Boolean);
    return { prompt: +m[1] || 0, tier: m[2] || "", dice };
  });
}

const rulebook = {
  mode: "solo",
  // The game's one dice hook: both games roll their travel dice through TYOV.rollDice(opts, rng).
  // This wraps it (from outside — the app's code is untouched) so the next roll uses the given faces:
  // [[10, d10], [6, d6]] (group play: [[10, a], [10, b], [6, c]]).
  setDice: `(list) => { window.__pbDice = list.slice();
    if (window.__pbWrapped) return; window.__pbWrapped = true;
    const orig = window.TYOV.rollDice;
    window.TYOV.rollDice = function (opts, rng) {
      const q = window.__pbDice || []; if (!q.length) return orig.call(this, opts, rng);
      const vals = q.splice(0, q.length); let i = 0;
      return orig.call(this, opts, () => { const d = vals[i++]; return d ? (d[1] - 0.5) / d[0] : Math.random(); });
    }; }`,

  dice: [
    { id: "tyov-roll", rule: "tyov-dice", rolls: 240, prepare: newVampire,
      async roll(u) { const s = await roll(u); await undo(u); return { d10: d10(s)[0], d6: d6(s) }; },
      value: (r) => r.d10, expect: { faces: 10 } },
    { id: "tyov-d6", rule: "tyov-dice", from: "tyov-roll", value: (r) => r.d6, expect: { faces: 6 } },
    { id: "tyov-diff", rule: "tyov-move", from: "tyov-roll", value: (r) => r.d10 - r.d6,
      expect: { dist: (() => { const o = {}; for (let a = 1; a <= 10; a++) for (let b = 1; b <= 6; b++) o[a - b] = (o[a - b] || 0) + 1 / 60; return o; })() } },
    { id: "tyov-group", rule: "tyov-group", rolls: 200,
      async prepare(u) { await newVampire(u); await keeper(u); await u.check("group-play", true); await u.tap("keeper-close"); await u.wait(700); },
      async roll(u) { const s = await roll(u); await undo(u); const t = d10(s); return t.length === 2 ? t[0] + t[1] - d6(s) : 99; },
      expect: { dist: (() => { const o = {}; for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) for (let c = 1; c <= 6; c++) o[a + b - c] = (o[a + b - c] || 0) + 1 / 600; return o; })() } },
    { id: "syma-roll", rule: "syma-dice", rolls: 200, prepare: newMortal,
      async roll(u) { await u.tap("syma-roll"); await u.wait(750); const s = await symaRead(u); await undo(u); const a = s.dice.find((d) => d.die === "d10"), b = s.dice.find((d) => d.die === "d6"); return a && b ? a.v - b.v : 99; },
      expect: { dist: (() => { const o = {}; for (let a = 1; a <= 10; a++) for (let b = 1; b <= 6; b++) o[a - b] = (o[a - b] || 0) + 1 / 60; return o; })() } },
  ],

  cases: [
    // Appendix Six: the first roll, 8 − 3 = 5 from Prompt 1 → Prompt 6.
    { id: "first-roll-8-3", rule: "tyov-start", kind: "example", cite: T("Appendix Six, Play Examples"), setup: newVampire, dice: [[10, 8], [6, 3]],
      run: roll, expect: landTier(6, "a") },
    // Playing the Game: from Prompt 11, 7 − 4 = 3 → Prompt 14; 4 − 4 → Prompt 11 again.
    { id: "from-11-7-4", rule: "tyov-move", kind: "example", cite: T("Playing the Game"),
      async setup(u) { await newVampire(u); await jump(u, 11); await finishNight(u); }, dice: [[10, 7], [6, 4]], run: roll, expect: landTier(14, "a") },
    { id: "from-11-4-4", rule: "tyov-move", kind: "example", cite: T("Playing the Game"),
      async setup(u) { await newVampire(u); await jump(u, 11); await finishNight(u); }, dice: [[10, 4], [6, 4]], run: roll, expect: landTier(11, "b") },
    // Edges: the best and worst faces.
    { id: "best-10-1", rule: "tyov-move", kind: "edge", cite: T("Playing the Game"),
      async setup(u) { await newVampire(u); await jump(u, 20); await finishNight(u); }, dice: [[10, 10], [6, 1]], run: roll, expect: landTier(29, "a") },
    { id: "worst-1-6", rule: "tyov-move", kind: "edge", cite: T("Playing the Game"),
      async setup(u) { await newVampire(u); await jump(u, 20); await finishNight(u); }, dice: [[10, 1], [6, 6]], run: roll, expect: landTier(15, "a") },
    { id: "zero-6-6", rule: "tyov-tier", kind: "edge", cite: T("Playing the Game"),
      async setup(u) { await newVampire(u); await jump(u, 20); await finishNight(u); await jump(u, 20); await finishNight(u); }, dice: [[10, 6], [6, 6]], run: roll, expect: landTier(20, "c") },
    // The Prompts: can't move back past Prompt 1.
    { id: "floor-from-3", rule: "tyov-floor", kind: "edge", cite: T("The Prompts"),
      async setup(u) { await newVampire(u); await jump(u, 3); await finishNight(u); }, dice: [[10, 1], [6, 6]], run: roll, expect: landTier(1, "a") },
    { id: "floor-from-1", rule: "tyov-floor", kind: "edge", cite: T("The Prompts"),
      async setup(u) { await newVampire(u); await jump(u, 1); await finishNight(u); }, dice: [[10, 2], [6, 6]], run: roll, expect: landTier(1, "b") },
    // Playing the Game: a Prompt with all three entries used passes to the next one.
    { id: "move-on-used-up", rule: "tyov-moveon", kind: "edge", cite: T("Playing the Game"),
      async setup(u) { await newVampire(u); for (let i = 0; i < 3; i++) { await jump(u, 30); await finishNight(u); } await jump(u, 27); await finishNight(u); },
      dice: [[10, 4], [6, 1]], run: roll, expect: landTier(31, "a") },
    // Group play: two d10s minus one d6.
    { id: "group-9-8-2", rule: "tyov-group", kind: "edge", cite: T("Appendix Five"),
      async setup(u) { await newVampire(u); await jump(u, 10); await finishNight(u); await keeper(u); await u.check("group-play", true); await u.tap("keeper-close"); await u.wait(150); },
      dice: [[10, 9], [10, 8], [6, 2]], run: roll, expect: landTier(25, "a") },
    // The Game Ends: a Prompt 72–80 ends the game once it is answered.
    { id: "end-at-72", rule: "tyov-end", kind: "edge", cite: T("The Game Ends…; Prompt 72a"),
      async setup(u) { await newVampire(u); await jump(u, 66); await finishNight(u); }, dice: [[10, 7], [6, 1]],
      async run(u) { const s = await roll(u); const after = await finishNight(u); return { s, after }; },
      expect: ({ s, after }) => [].concat(s.prompt === 72 ? [] : [`expected Prompt 72, got ${s.prompt}`], after.rollShown ? ["the Roll is still offered after the game-ending Prompt"] : [], after.over ? [] : ["no end-of-game screen"]) },
    { id: "no-end-at-71", rule: "tyov-end", kind: "edge", cite: T("The Game Ends…"),
      async setup(u) { await newVampire(u); await jump(u, 65); await finishNight(u); }, dice: [[10, 7], [6, 1]],
      async run(u) { const s = await roll(u); const after = await finishNight(u); return { s, after }; },
      expect: ({ s, after }) => [].concat(s.prompt === 71 ? [] : [`expected Prompt 71, got ${s.prompt}`], after.rollShown ? [] : ["the Roll is gone one Prompt before the end zone"]) },
    // The substitution ladder (Playing the Game).
    { id: "ladder-check-to-lose", rule: "tyov-ladder-check", kind: "edge", cite: T("Playing the Game"),
      async setup(u) { await newVampire(u); await checkAllSkills(u); for (let i = 0; i < 3; i++) await jump(u, 6); },   // 6c: "Check a Skill."
      async run(u) { return { offer: await tapStep(u, /Check a Skill/), res: await traitNames(u, "resourcesList") }; },
      expect: ({ offer, res }) => (res.some((r) => offer.rows.some((row) => row.text.includes(r.name))) ? [] : [`with every Skill checked, "Check a Skill" should offer Resources to lose; it offered: ${offer.picker.slice(0, 120) || offer.modal.slice(0, 120) || "nothing"}`]) },
    { id: "check-once", rule: "tyov-check-once", kind: "edge", cite: T("Skills"),
      async setup(u) { await newVampire(u); await checkAllSkills(u); for (let i = 0; i < 3; i++) await jump(u, 6); },
      async run(u) { return { offer: await tapStep(u, /Check a Skill/), skills: await traitNames(u, "skillsList") }; },
      expect: ({ offer, skills }) => (offer.rows.some((row) => !row.disabled && skills.some((k) => row.text.includes(k.name))) ? ["a checked Skill is offered to check again"] : []) },
    { id: "ladder-lose-to-check", rule: "tyov-ladder-lose", kind: "edge", cite: T("Playing the Game"),
      async setup(u) { await newVampire(u); await loseAllResources(u); await jump(u, 22); },   // 22a: "Lose a Resource."
      async run(u) { return { offer: await tapStep(u, /Lose (or regain )?a Resource/), skills: await traitNames(u, "skillsList") }; },
      expect: ({ offer, skills }) => (skills.some((k) => offer.rows.some((row) => row.text.includes(k.name))) ? [] : [`with no Resource left, "Lose a Resource" should offer a Skill to check; it offered: ${offer.picker.slice(0, 120) || offer.modal.slice(0, 120) || "nothing"}`]) },
    { id: "ladder-neither-ends", rule: "tyov-ladder-end", kind: "edge", cite: T("Playing the Game; The Game Ends…"),
      async setup(u) { await newVampire(u); await checkAllSkills(u); await loseAllResources(u); await jump(u, 22); },
      async run(u) { return tapStep(u, /Lose (or regain )?a Resource/); },
      expect: (o) => (/game is over|game over|demise|ends/i.test(o.modal) ? [] : [`with no unchecked Skill and no Resource, the game should end; the app showed: ${o.modal.slice(0, 120) || o.picker.slice(0, 120) || "nothing"}`]) },
    // So You've Met: the first roll counts from Prompt 5.
    { id: "syma-first-3-1", rule: "syma-start", kind: "edge", cite: S("5. Playing the Game"), setup: newMortal, dice: [[10, 3], [6, 1]],
      async run(u) { await u.tap("syma-roll"); await u.wait(750); return symaRead(u); }, expect: (s) => (s.prompt === 7 ? [] : [`from Prompt 5, 3 − 1 should land on Prompt 7; the app shows ${s.prompt}`]) },
    { id: "syma-first-zero", rule: "syma-start", kind: "edge", cite: S("5. Playing the Game"), setup: newMortal, dice: [[10, 4], [6, 4]],
      async run(u) { await u.tap("syma-roll"); await u.wait(750); return symaRead(u); }, expect: (s) => (s.prompt === 5 ? [] : [`a first roll of 0 stays on Prompt 5; the app shows ${s.prompt}`]) },
    { id: "syma-first-worst", rule: "syma-move", kind: "edge", cite: S("5. Playing the Game"), setup: newMortal, dice: [[10, 1], [6, 6]],
      async run(u) { await u.tap("syma-roll"); await u.wait(750); return symaRead(u); }, expect: (s) => (s.prompt === 1 ? [] : [`from Prompt 5, 1 − 6 falls back to Prompt 1 (no Prompt 0); the app shows ${s.prompt}`]) },
    // So You've Met: the Coffin at the edges — more Skulls than any face, none, and on the die.
    { id: "coffin-11-skulls", rule: "syma-coffin", kind: "edge", cite: S("Skulls, the Death Die & Checking the Coffin"), setup: newMortal,
      run: (u) => coffinWith(u, 11), expect: (r) => [].concat(r.failed ? [] : ["11 Skulls against a d10 must end the story"], ref.coffin(r)) },
    { id: "coffin-0-skulls", rule: "syma-coffin", kind: "edge", cite: S("Skulls, the Death Die & Checking the Coffin"), setup: newMortal,
      run: (u) => coffinWith(u, 0), expect: (r) => [].concat(r.failed ? ["0 Skulls can't lose to a d10"] : [], ref.coffin(r)) },
    { id: "coffin-on-the-die", rule: "syma-coffin", kind: "edge", cite: S("Skulls, the Death Die & Checking the Coffin"),
      async setup(u) { await newMortal(u); const r = await coffinWith(u, 0); await closeSheet(u); u.page.__pbDie = r.total; },
      async run(u) { return coffinWith(u, u.page.__pbDie); },   // exactly on the die: not lower, so they survive
      expect: (r) => [].concat(r.failed ? [`a Death Die equal to the Skulls (${r.total}) is not lower — they survive`] : [], ref.coffin(r)) },
  ],

  random: [
    { id: "new-vampire", rule: "tyov-create", rules: ["tyov-create", "tyov-mem-cap"], count: 30,
      async make(u) { await fresh(u); await u.page.reload(); await u.wait(400);
        await newVampire(u); await u.tap("tab-vampire"); await u.wait(200); return look(u); },
      check: (s) => ref.creation(s).concat(s.candles && s.candles !== 5 ? [`${s.candles} Memory candles, the rules give five Memories`] : []) },
    { id: "new-mortal", rule: "syma-setup", count: 20,
      async make(u) { await fresh(u); await u.page.reload(); await u.wait(400);
        await newMortal(u);
        await u.tap("tab-chronicle"); await u.wait(250);
        return u.eval(() => {
          const sk = (s) => +((/(\d+) Skulls/.exec((document.querySelector(s) || {}).getAttribute?.("aria-label") || "") || [])[1] || -1);
          return { arcs: document.querySelectorAll("#panel-journal .arc-col").length, exps: document.querySelectorAll("#panel-journal .arc-col .xp:not(.is-struck)").length,
            skulls: sk("#symaYouSkulls .skulls"), rels: document.querySelectorAll("#symaRels .rel-card:not(.is-gone)").length,
            relSkulls: [...document.querySelectorAll("#symaRels .rel-card .skulls")].map((e) => +((/(\d+) Skulls/.exec(e.getAttribute("aria-label")) || [])[1] || -1)) };
        }); },
      check: (s) => ref.symaSetup(s) },
  ],

  // Planted changes to the rules' numbers: each must be caught by a case or a random check.
  data: [
    { file: "logic.js", pattern: "var d10_1 = Math\\.floor\\(rng\\(\\) \\* (10)\\)" },
    { file: "logic.js", pattern: "var d6 = Math\\.floor\\(rng\\(\\) \\* (6)\\)" },
    { file: "logic.js", pattern: "maxMemories: (5)," },
    { file: "logic.js", pattern: "if \\(visits === (2)\\) return 'b';" },
    { file: "logic.js", pattern: "var t = Math\\.max\\((1), Math\\.min\\(max, target\\)\\);" },
    { file: "app.js", pattern: "var landed = Math\\.max\\((1), state\\.currentPrompt \\+ m\\.diff\\);" },
    { file: "app.js", pattern: "state\\.currentPrompt >= (72) && state\\.currentPrompt <= 80" },
    { file: "syma.js", pattern: "arcs: \\[\\], skulls: (2), rels: \\[\\]," },
    { file: "syma.js", pattern: "return \\{ id: symaId\\(\\), name: r\\.name, pronouns: r\\.pronouns, desc: r\\.desc, kind: 'mundane', skulls: (2)" },
    { file: "syma.js", pattern: "syma\\.start = checked\\('symaBloody'\\) \\? 1 : (5);" },
  ],
};

module.exports = { rules, rulebook, helpers: { look, newVampire, newMortal, keeper, jump, finishNight, roll, undo } };
