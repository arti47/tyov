/* tyov-companion adapter for play-bots (1.7.0). The app plays two games: Thousand Year Old Vampire
   (mode "solo") and So You've Met a Thousand Year Old Vampire (mode "syma"). The app has no data-bot
   tags (owner's choice): screenMap points at the app's own ids. Rules come from the two rulebooks
   (the text-only editions the owner supplied have no page numbers, so citations name the chapter). */
const F = require("./flows");
const ref = require("./referee");
const R = require("./rulebook");

const MODES = ["solo", "syma"];   // append new modes at the end (seeds follow the index)

// Every screen: skip the first-run welcome and the step tips (the UX bots start as a first launch).
const SKIP_INTRO = `(() => { try { if (localStorage.getItem("bots.init")) return; localStorage.setItem("bots.init", "1");
  localStorage.setItem("tyov_welcome_seen", "1");
  localStorage.setItem("tyov_tour_seen", JSON.stringify(["roll","reveal","obey","write","gain","remember","read","do"])); } catch (_) {} })();`;

module.exports = {
  name: "tyov-companion",
  appRoot: ".",
  entry: "/index.html",
  viewport: { width: 390, height: 844 },
  blockRoutes: [],
  modes: MODES,
  quickModes: MODES,
  quick: { sessions: 1, nights: 4 },
  full: { sessions: 3, nights: 10 },
  modeLabel: (m) => ({ solo: "Thousand Year Old Vampire (solo)", syma: "So You've Met… (solo)" }[m] || m),
  seats: () => [{ role: "player", seat: 1 }],
  network: () => null,
  initScript: () => SKIP_INTRO,

  // The rules inventory, written from the rulebooks (see rulebook.js for the citations' wording).
  rules: R.rules,
  // Planted bugs (npx play-bots mutate): each must be caught by the referee.
  mutants: [
    { id: "move-adds-d6", rule: "tyov-move", file: "/logic.js", find: ": (totalD10 - d6);", replace: ": (totalD10 + d6 - 6);" },
    { id: "tier-off-by-one", rule: "tyov-tier", file: "/logic.js", find: "if (visits === 2) return 'b';", replace: "if (visits === 2) return 'c';" },
    { id: "move-plus-one", rule: "tyov-move", file: "/app.js", find: "var landed = Math.max(1, state.currentPrompt + m.diff);", replace: "var landed = Math.max(1, state.currentPrompt + m.diff + 1);" },
  ],

  screenMap: {
    "dialog-close": { css: "#editSheet:not([hidden]) .sheet-head .icon-btn, #keeperSheet:not([hidden]) .sheet-head .icon-btn, #glossaryOverlay:not([hidden]) .modal-close" },
    toast: { css: ".toast" },
    "game-tyov": { css: "#gamePick button[onclick*=\"'tyov'\"]" },
    "game-syma": { css: "#gamePick button[onclick*=\"'syma'\"]" },
    "wiz-surprise": { css: "#wizSurprise" },
    "wiz-next": { css: "#wizNext" },
    roll: { css: "#btnRoll" },
    next: { css: "#night .next-btn" },
    journal: { css: "#promptJournal" },
    "write-next": { css: "#writeNext" },
    menu: { css: "#btnMenu" },
    undo: { css: "#btnUndo" },
    keeper: { css: "#mainMenu button[onclick*='openKeeper']" },
    "jump-num": { css: "#jumpPromptNum" },
    "jump-go": { css: "#keeperSheet button[onclick*='jumpToPrompt']" },
    "group-play": { css: "#optMultiplayer" },
    "keeper-close": { css: "#keeperSheet .sheet-head .icon-btn" },
    "tab-night": { css: "#tab-play" },
    "tab-vampire": { css: "#tab-character" },
    "tab-chronicle": { css: "#tab-journal" },
    "syma-roll": { css: "#symaRoll" },
    "syma-do-next": { css: "#symaDoNext" },
    "syma-go-num": { css: "#symaGoNum" },
    "syma-go": { css: "#keeperSheet button[onclick*='symaGoTo']" },
    "syma-skulls-num": { css: "#symaSkullSet" },
    "syma-skulls-set": { css: "#keeperSheet button[onclick*='symaSetSkulls']" },
    "syma-coffin": { css: "#keeperSheet button[onclick*='symaOpenCoffin']" },
    "coffin-open": { css: "#coffinActs button[onclick*='symaRevealCoffin']" },
  },
  styleHints: { fighter: {}, caster: {}, cautious: {}, chaos: {} },

  async setup(ctx) {
    const p = ctx.bots.find((b) => b.role === "player");
    if (ctx.mode === "syma") await ctx.act(p, "make a mortal (So You've Met)", () => F.makeMortal(ctx, p));
    else {
      await ctx.act(p, "make a vampire", () => F.makeVampire(ctx, p));
      await ctx.act(p, "check the new vampire", async () => {
        await ctx.screen.tap("tab-vampire");
        await F.wait(ctx, 250);
        await ctx.verify(p, "tyov-create", ref.creation(await F.look(ctx)).map((m) => ({ message: m })));
        await ctx.screen.tap("tab-night");
        await F.wait(ctx, 200);
      });
    }
  },

  async playSession(ctx, si) {
    const p = ctx.bots.find((b) => b.role === "player");
    for (let k = 0; k < ctx.opts.nights; k++) {
      let r = "";
      await ctx.act(p, `night ${(ctx.mem.nights || 0) + 1}`, async () => {
        r = ctx.mode === "syma" ? await F.symaNight(ctx, p, ref) : await F.playNight(ctx, p, ref);
      });
      if (r === "over" || r === "stuck") break;
    }
  },

  async finish() {},
  async story(ctx) { return (ctx.mem.story || []).slice(-30); },

  // After every action: the Memory and Diary limits hold (read from the page, not the app's state).
  async invariants(ctx) {
    const out = [];
    const wide = await ctx.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth).catch(() => 0);
    if (wide > 2) out.push({ message: `The page scrolls sideways (${wide}px)` });
    if (ctx.mode !== "syma") {
      const s = await F.look(ctx).catch(() => null);
      if (s && s.memories.length) {
        const p = ctx.bots.find((b) => b.role === "player"), found = ref.holds(s);
        for (const id of ["tyov-mem-cap", "tyov-exp-cap", "tyov-diary-cap", "tyov-diary-one"])
          await ctx.verify(p, id, found.filter((f) => f.rule === id).map((f) => ({ message: f.message })));
      }
    }
    return out;
  },

  explore: {
    avoid: [/Delete this chronicle|Wipe|Erase everything|Start over/i],
    // Screen names as the explorer sees them (dialog title › heading, or tab · beat).
    screens: ["Which story? › Which story?", "Night · roll", "Night · reveal", "Night · write", "Vampire", "Chronicle", "You"],
    text: ["", "  ", "A".repeat(400), "<b>bold</b> & \"quotes\"", "Ünïcødé — 漢字 — 🙂"],
  },
  health: {
    mode: "solo",
    update: { sw: "sw.js" },
    budgets: { loadMs: 6000, bytes: 6 * 1024 * 1024, requests: 150 },
    // A save must still show a vampire (or a mortal) after loading.
    check: `() => { const p = []; const g = document.body.classList.contains("game-syma");
      if (!g && !document.querySelector("#nameDisplay")?.textContent.trim()) p.push("no vampire name after loading the save");
      if (!document.querySelector("#tab-play")) p.push("no Night tab"); return p; }`,
  },

  rulebook: R.rulebook,
  ui: require("./ui"),
  ux: require("./ux"),

  drive: {
    route: `() => { const o = [...document.querySelectorAll("[role=dialog]")].find((d) => !d.hidden && d.getClientRects().length);
      if (o) return "dialog:" + (o.getAttribute("aria-label") || (document.getElementById(o.getAttribute("aria-labelledby")) || {}).textContent || o.id);
      const t = document.querySelector(".tab-btn[aria-selected=true]"); const tab = t ? t.textContent.trim() : "?";
      const st = document.body.classList.contains("game-syma") ? document.getElementById("symaNight")?.dataset.stage : document.getElementById("night")?.dataset.stage;
      return tab + (tab === "Night" ? " · " + st : ""); }`,
  },
};
