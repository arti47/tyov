/* tyov-companion UI checks (npm run bots:ui): every main screen of both games, each opened through
   the screen. setup() makes one Thousand Year Old Vampire chronicle; its saved data is loaded before
   every screen. So You've Met screens start from an empty slot (storage: false) and make a mortal. */
const F = require("./flows");
const H = () => require("./rulebook").helpers;

const NO_INTRO = `try { localStorage.setItem("bots.init", "1"); localStorage.setItem("tyov_welcome_seen", "1");
  localStorage.setItem("tyov_tour_seen", JSON.stringify(["roll","reveal","obey","write","gain","remember","read","do"])); } catch (_) {}`;
const real = async (u, css) => { await u.page.locator(css).filter({ visible: true }).first().click({ timeout: 4000 }); await u.wait(250); };
const menu = async (u, item) => { await real(u, "#btnMenu"); await real(u, `#mainMenu button[onclick*="${item}"]`); await u.wait(300); };
const tab = (u, id) => real(u, "#tab-" + id);
const room = async (u, k) => { await tab(u, "character"); await real(u, `#vTiles .v-tile[onclick*="'${k}'"]`); };
// Roll with set dice, from the saved chronicle (Prompt 1 → 1 + 7 − 2 = Prompt 6).
const rollTo6 = async (u) => { await tab(u, "play"); await u.dice([[10, 7], [6, 2]]); await real(u, "#btnRoll"); await u.wait(700); };
// Prompt 4a ("Lose any stationary Resources. Check a Skill. …") has a Do beat: 1 + 5 − 2.
const rollTo4 = async (u) => { await tab(u, "play"); await u.dice([[10, 5], [6, 2]]); await real(u, "#btnRoll"); await u.wait(700); };
const toStage = async (u, stage) => {
  for (let g = 0; g < 6; g++) {
    const s = await u.eval(F.READ);
    if (s.stage === stage) return;
    if (s.stage === "write") { await u.page.fill("#promptJournal", "I keep the lamp lit and wait for the knock that never comes."); await real(u, "#writeNext"); }
    else await real(u, "#night .stage:not([hidden]) .next-btn, #night .next-btn");
  }
};
const mortal = async (u) => { await H().newMortal(u); };
const symaToRead = async (u) => { await mortal(u); await u.dice([[10, 6], [6, 1]]); await real(u, "#symaRoll"); await u.wait(700); };

module.exports = {
  format: "jpeg",
  // The parchment theme is an app setting (body.light-mode), not the system colour scheme: the light
  // pictures turn it on as the page loads, the way the Settings toggle does (saves then keep it).
  themes: {
    dark: { colorScheme: "dark" },
    light: { colorScheme: "light", init: `document.addEventListener("DOMContentLoaded", function () {
      document.body.classList.add("light-mode"); try { syncThemeColor(); } catch (_) {} });` },
  },
  mask: [".toast"],   // timed notices come and go between runs   // the parchment theme has a paper grain: JPEG keeps the pictures small
  async setup(u) { await u.eval(new Function(NO_INTRO)); await u.page.reload(); await u.wait(500); await H().newVampire(u); },
  screens: [
    // First run and the choosers
    { name: "Welcome (first run)", storage: false, init: `try { localStorage.setItem("bots.init", "1"); } catch (_) {}`, open: (u) => u.wait(400) },
    { name: "Which story? (game chooser)", storage: false, init: NO_INTRO, open: (u) => u.wait(400) },
    { name: "Vampire creation · first card", storage: false, init: NO_INTRO, async open(u) { await real(u, "#gamePick button[onclick*=\"'tyov'\"]"); await u.wait(600); } },
    { name: "Vampire creation · review", storage: false, init: NO_INTRO, async open(u) { await real(u, "#gamePick button[onclick*=\"'tyov'\"]"); await u.wait(800); await real(u, "#wizSurprise"); await u.wait(600); await u.page.evaluate(() => document.querySelectorAll("#setupWizard, #setupWizard *").forEach((e) => { e.scrollTop = 0; })); await u.wait(200); } },
    // The Night
    { name: "Night · roll", open: (u) => tab(u, "play") },
    { name: "Night · read (Prompt 6a)", async open(u) { await rollTo6(u); } },
    { name: "Night · do (Prompt 4a)", async open(u) { await rollTo4(u); await toStage(u, "obey"); } },
    { name: "Night · write", async open(u) { await rollTo6(u); await toStage(u, "write"); } },
    { name: "Night · gain", async open(u) { await rollTo6(u); await toStage(u, "gain"); } },
    { name: "Night · keep", async open(u) { await rollTo6(u); await toStage(u, "remember"); } },
    { name: "Night · alternative Prompts", async open(u) { await rollTo6(u); await real(u, "#altBtn"); } },
    // The vampire
    { name: "Vampire · portrait", open: (u) => tab(u, "character") },
    { name: "Vampire · Memories", open: (u) => room(u, "memories") },
    { name: "Vampire · a Memory", async open(u) { await room(u, "memories"); await real(u, "#memoriesContainer .vessel"); } },
    { name: "Vampire · Diary", open: (u) => room(u, "diary") },
    { name: "Vampire · Skills", open: (u) => room(u, "skills") },
    { name: "Vampire · a Skill", async open(u) { await room(u, "skills"); await real(u, "#skillsList .t-card-btn"); } },
    { name: "Vampire · Resources", open: (u) => room(u, "resources") },
    { name: "Vampire · Characters", open: (u) => room(u, "people") },
    { name: "Vampire · Marks", open: (u) => room(u, "marks") },
    // The chronicle and the book
    { name: "Chronicle", open: (u) => tab(u, "journal") },
    { name: "The book", async open(u) { await tab(u, "journal"); await real(u, "#panel-journal .export-toggle"); await real(u, "#panel-journal .mem-menu-item[onclick*='openKeepsake']"); } },
    // Reference and settings
    { name: "Menu", open: (u) => real(u, "#btnMenu") },
    { name: "Rules", open: (u) => menu(u, "openRules") },
    { name: "What the words mean", open: (u) => menu(u, "openGlossary") },
    { name: "Keeper’s tools", open: (u) => menu(u, "openKeeper") },
    { name: "Settings", open: (u) => menu(u, "settings") },
    { name: "Meaning oracle", open: (u) => menu(u, "toggleOracle") },
    // So You've Met a Thousand Year Old Vampire
    { name: "So You've Met · setup first card", storage: false, init: NO_INTRO, async open(u) { await real(u, "#gamePick button[onclick*=\"'syma'\"]"); await u.wait(600); } },
    { name: "So You've Met · Night · roll", storage: false, init: NO_INTRO, open: mortal },
    { name: "So You've Met · Night · read", storage: false, init: NO_INTRO, open: symaToRead },
    { name: "So You've Met · Night · write (after an option)", storage: false, init: NO_INTRO, async open(u) { await symaToRead(u); await real(u, "#symaOptions .opt-card"); } },
    { name: "So You've Met · You", storage: false, init: NO_INTRO, async open(u) { await mortal(u); await tab(u, "character"); } },
    { name: "So You've Met · Chronicle (Arcs)", storage: false, init: NO_INTRO, async open(u) { await mortal(u); await tab(u, "journal"); } },
    { name: "So You've Met · the Coffin", storage: false, init: NO_INTRO, async open(u) { await mortal(u); await menu(u, "openKeeper"); await real(u, "#keeperSheet button[onclick*='symaOpenCoffin']"); } },
  ],
  // Owner-accepted findings (each with a reason).
  accept: [
    { kind: "overlap", screen: "Vampire creation|So You've Met · setup", why: "the setup decks' Back / Next bar is sticky at the card's bottom by design: the card scrolls under it" },
  ],
};
