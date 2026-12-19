/* Thousand Year Old Vampire — UX bots (npx play-bots ux): what a newcomer does, step by step,
   by visible label. The play-bots personas play these and report where people get stuck.
   Every task starts on a fresh device (first launch): the four welcome cards, the game chooser,
   then the vampire-making cards. Budgets are for a newcomer; personas scale them. */

// First launch: read the welcome cards, choose the game, roll a whole vampire.
async function welcome(u) {
  // The cards slide sideways (a scroll, not a DOM change), so a "Next" tap may look like it did nothing.
  // The plain label "Next" also matches the Roll button's name ("…your next prompt") behind the
  // overlay, so tap the welcome's own button, and stop once the last card (or, after a double tap,
  // the game chooser) is showing.
  const open = () => u.eval(() => document.getElementById("welcomeOverlay").classList.contains("show"));
  for (let i = 0; i < 4 && (await open()) && !(await u.sees("Make my vampire")); i++) {
    await u.tap({ css: "#welcomeNext", label: "Next card" }, { mayDoNothing: true });
  }
  if (await open()) await u.tap("Make my vampire");
}
async function newVampire(u) {
  await welcome(u);
  await u.tap("Thousand Year Old Vampire");
  await u.tap("Surprise me");
  await u.tap("Begin");
  await u.wait(3000);                                      // the first night opens after the setup closes
  if (await u.sees("Got it")) await u.tap("Got it");       // the step tip
}
const shows = (u, css) => u.eval(`(() => { const e = document.querySelector(${JSON.stringify(css)}); return !!(e && e.getClientRects().length); })()`);
const stage = (u) => u.eval(`(() => { const n = document.getElementById("night"); return n ? n.dataset.stage : ""; })()`);
// Repeats (learning curve, attempts 2 and 3): the app reopens with the vampire already made, so a
// person goes back to the Night and finishes the night they left half-done before the task starts.
async function ready(u) {
  if (u.attempt === 1 || (await shows(u, "#welcomeOverlay.show")) || (await u.sees("Which story?"))) return newVampire(u);
  if (!(await shows(u, "#panel-play:not(.hidden) #night"))) await u.tap("Night");
  for (let i = 0; i < 8 && (await stage(u)) !== "roll"; i++) {
    if (await u.sees("Got it")) await u.tap("Got it");
    const st = await stage(u);
    if (st === "write") { await u.type("Answer the Prompt", "I wait by the window until the candle dies."); await u.tap(await u.sees("Next →") ? "Next →" : "Keep it"); }
    else if (st === "remember") { await u.tap({ css: "#keepShelf .vessel.is-open, #keepShelf .vessel-new", label: "a Memory with room" }); if (!(await shows(u, "#panel-play:not(.hidden) #night"))) await u.tap("Night"); }
    else if (st === "gain") await u.tap("Keep it");     // the Gain beat's button
    else await u.tap("Continue");
  }
}
// One night, from the Roll to the Keep. The Prompt is random, so follow what the screen offers.
async function night(u, words = "I bury the letter under the chapel floor.") {
  await u.tap("Roll", { result: true });
  if (await u.sees("Got it")) await u.tap("Got it");
  await u.tap("Continue", { why: "After reading the Prompt, a newcomer looks for a way on" });
  // Do: the Prompt may ask for losses first (step cards); a newcomer just carries on.
  for (let i = 0; i < 2 && await u.sees("Continue"); i++) { if (await u.sees("Got it")) await u.tap("Got it"); await u.tap("Continue"); }
  if (await u.sees("Got it")) await u.tap("Got it");
  await u.type("Answer the Prompt", words);
  if (await u.sees("Next →")) { await u.tap("Next →"); if (await u.sees("Got it")) await u.tap("Got it"); }
  await u.tap("Keep it");
  if (await u.sees("Got it")) await u.tap("Got it");
  // Keep: put the answer into a Memory with room (a new vampire's five Memories each hold one Experience).
  // An empty answer (the chaos tester types odd input): the app rightly refuses with "Write something
  // first" — the night can't be kept, so the task stops there (returns false).
  if (await u.sees("Write something first")) { u.note("Empty answer: the app asked for words first"); return false; }
  await u.tap({ css: "#keepShelf .vessel.is-open", label: "a Memory with room" });
  return true;
}

module.exports = {
  firstLaunch: true,
  tasks: [
    { id: "make-vampire", goal: "Open the app for the first time and get a vampire", budget: { taps: 9, seconds: 45 },
      async run(u) {
        await ready(u);
        await u.expect("Roll", "The first night is ready to roll");
      } },
    { id: "first-roll", goal: "Make your first roll and read your Prompt", budget: { taps: 12, seconds: 50 },
      async run(u) {
        await ready(u);
        await u.tap("Roll", { result: true });
        await u.expect("#promptTextDisplay", "The Prompt shows after the roll");
        await u.tap("Continue", { why: "After reading the Prompt, a newcomer looks for a way on" });
      } },
    { id: "first-night", goal: "Play a whole night: roll, answer the Prompt, keep it as a Memory", budget: { taps: 20, seconds: 90 },
      async run(u) {
        await ready(u);
        if (!(await night(u))) return;
        await u.expect("Roll", "The night ends and the next one can be rolled");
      } },
    { id: "read-chronicle", goal: "After a night, read it back in the Chronicle", budget: { taps: 22, seconds: 100 },
      async run(u) {
        await ready(u);
        if (!(await night(u))) return;
        await u.tap("Chronicle");
        await u.expect("Night 1", "The Chronicle lists the night just played");
      } },
    { id: "see-memories", goal: "Look at your vampire's Memories", budget: { taps: 11, seconds: 45 },
      async run(u) {
        await ready(u);
        await u.tap("Vampire");
        await u.tap("Memories");
        await u.expect("#memoriesContainer .vessel", "The Memories show");
      } },
    { id: "look-up-word", goal: "Find out what an Experience is", budget: { taps: 12, seconds: 45 },
      async run(u) {
        await ready(u);
        await u.tap("Menu");
        await u.tap("What the words mean", { help: true });
        await u.expect("Experience", "The word list explains Experience");
      } },
    { id: "other-game", goal: "Start the other game, So You’ve Met…, and make a first roll", budget: { taps: 10, seconds: 50 },
      async run(u) {
        // Repeats: the app reopens on the So You've Met game already started — its Prompt must still show.
        if (u.attempt > 1 && (await shows(u, "body.game-syma"))) {
          if (!(await shows(u, "#symaPromptText"))) await u.tap("Night");
          await u.expect("#symaPromptText", "The Prompt is still there after reopening the app");
          return;
        }
        await welcome(u);
        await u.tap("So You’ve Met");
        await u.tap("Surprise me");
        await u.tap("Begin");
        await u.wait(1500);
        await u.tap("Roll", { result: true });
        await u.expect("#symaPromptText", "The Prompt shows after the roll");
      } },
  ],
  // The rulebooks' own words (checked in the two books' text): the app should say these, not the
  // other words. TYOV: "check a Skill" (Skills chapter; the book never says tick), "strike out"
  // (22 times; never "cross out"), Skills are never "abilities". So You've Met: "the Death Die"
  // in the Coffin ("Skulls, the Death Die & Checking the Coffin"), danger is "Skulls".
  terms: [
    { use: "check (a Skill)", not: ["tick", "ticked", "unticked"] },
    { use: "strike out", not: ["cross out", "crossed out"] },
    { use: "Skill", not: ["ability", "abilities"] },
    { use: "Death Die", not: ["hidden die", "hidden d10"] },
    { use: "Skulls", not: ["danger points"] },
  ],
  // Game words a newcomer won't know, and what to say instead.
  jargon: [
    { word: "Prompt", plain: "tonight's question from the book" },
    { word: "Experience", plain: "one sentence of your vampire's story" },
    { word: "Memory", plain: "a group of up to three Experiences" },
    { word: "Diary", plain: "a book that keeps Memories you'd otherwise forget" },
    { word: "Skill", plain: "something your vampire can do" },
    { word: "Resource", plain: "something your vampire owns or can use" },
    { word: "Mark", plain: "a visible sign of being a vampire" },
    { word: "Character", plain: "a person in your vampire's life" },
    { word: "Immortal", plain: "someone who never dies of age" },
    { word: "Mortal", plain: "an ordinary, ageing person" },
    { word: "checked", plain: "used up (a Skill)" },
    { word: "Strike out", plain: "cross off — lost for good" },
    { word: "Boxed Experience", plain: "one moment kept forever, outside the Memories" },
    { word: "d10", plain: "a ten-sided die" }, { word: "d6", plain: "a six-sided die" },
    { word: "Skulls", plain: "danger points (So You’ve Met…)" },
    { word: "Coffin", plain: "the hidden dice that decide if your story ends (So You’ve Met…)" },
    { word: "Arc", plain: "one strand of your mortal's life (So You’ve Met…)" },
  ],
  explained: ".section-help, .tier-explain, .tour-tip, .coach-line, #glossaryOverlay, .step-help, .welcome-content",
  result: "#promptCard, #symaNight [data-stage=read] .prompt-card",
  nav: "nav.tabs",
  help: ".help-dot, [onclick^=openGlossary], [onclick^=openHelpMenu]",
  dialog: "[role=dialog], .trait-picker",
  screen: "body",
  // Screen name: the open dialog, else the tab plus the Night beat or the Vampire room.
  route: "() => { const d = [...document.querySelectorAll('[role=dialog]')].filter((e) => e.getClientRects().length && !e.hidden && getComputedStyle(e).display !== 'none').pop(); if (d) return (d.getAttribute('aria-label') || (document.getElementById(d.getAttribute('aria-labelledby')) || {}).textContent || d.id || 'dialog').trim().slice(0, 40); const t = (document.querySelector('nav.tabs .active') || {}).textContent || 'start'; const n = [...document.querySelectorAll('.night[data-stage]')].find((e) => e.getClientRects().length); const room = document.querySelector('.v-room:not([hidden]) h2'); return t.trim() + (/night/i.test(t) && n ? ' · ' + n.dataset.stage : room && /vampire/i.test(t) ? ' · ' + room.textContent.trim().split(/\\s/)[0] : ''); }",
  // The persona's level: a veteran has already seen the step tips.
  level: (lvl) => lvl === "veteran" ? `(() => { try { localStorage.setItem("tyov_tour_seen", JSON.stringify(["roll","reveal","obey","write","gain","remember"])); } catch (_) {} })();` : "",
  // A mistake: lose a Skill by accident on its card. The sheet then offers Restore (and ⋯ → Undo).
  undo: [{ id: "lose-skill", what: "Lose a Skill by mistake",
    async mistake(u) {
      // The undo check's tap takes text labels only, so skip the welcome cards directly (not under test here).
      await u.eval(() => dismissWelcome());
      for (const t of ["Thousand Year Old Vampire", "Surprise me", "Begin"]) await u.tap(t);
      await u.wait(3000);
      if (await u.sees("Got it")) await u.tap("Got it");
      await u.tap("Vampire"); await u.tap("Skills");
      await u.eval(() => { const c = document.querySelector("[data-room=skills] .trait-card, [data-room=skills] [onclick^=openTraitSheet]"); if (c) c.click(); });
      await u.wait(300); await u.tap("Lose"); await u.wait(300);
    }, undo: ["Restore", "Undo"] }],
  update: { sw: "sw.js", prompt: "#updateToast" },
  screens: ["Night", "Vampire", "Chronicle", "Which story?", "Vampire creation"],
  ends: [],
  quiz: [
    { q: "How many Memories can your vampire hold at once?", answer: "() => String(state.maxMemories)" },
    { q: "Which Prompt is your vampire on right now?", answer: "() => String(state.currentPrompt)" },
    { q: "What happens to a Memory when there's no room for a new one?", answer: "() => 'it goes into the Diary or is forgotten'" },
  ],
  strangerGoals: [
    "Make a vampire and play your first night",
    "Play three nights and keep each answer as a Memory",
    "Find out what the Diary is for",
    "Read back what you have written",
  ],
  // Design choices the owner accepted (first baseline review). Each says why.
  accept: [
    // The game's own words: the rulebook's terms are what players meet in the book, forums and
    // Prompts; ⋯ → "What the words mean" and the ⓘ dots explain them.
    { kind: "jargon", why: "the game's own terms, explained in the glossary" },
    // Keep: the player chooses which Memory holds the answer — every vessel is an equal, legal choice.
    { kind: "choice-overload", screen: "Night · remember|Vampire", why: "equal Memories / rooms by design" },
    { kind: "no-primary", screen: "Night · re|Vampire|Memory|Chronicle", why: "tiles, vessels and SYMA option cards are equal choices" },
    { kind: "dead-end", screen: "What the words mean", why: "a reference sheet; Got it closes it" },
    { kind: "help-needed", screen: "look-up-word|What the words mean", why: "the task is to open the help" },
    { kind: "still-needs-help", screen: "look-up-word|What the words mean", why: "the task is to open the help, every time" },
    // The Chronicle lists every night kept: each is an equal entry to open.
    { kind: "choice-overload", screen: "Chronicle", why: "one entry per night by design" },
    { kind: "lost-place", screen: "A thousand years, one night at a time", why: "a reload mid-welcome restarts the four short intro cards; nothing is lost (owner accepted)" },
    { kind: "out-of-thumb", screen: "Night", why: "one-handed reach only; the Roll / Continue pills sit low" },
    // The welcome cards slide by scrolling, which the bot reads as taps doing nothing.
    { kind: "rage-tap", why: "welcome-card scroll artefact" },
  ],
};
