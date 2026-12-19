# CLAUDE.md

Guidance for AI agents (and humans) working in this repository.

> **⚠️ MAINTENANCE RULE — READ FIRST**
> **Whenever you change the code, you MUST update this file in the same commit.**
> If you add/remove/rename a function, change the save-data shape, add a file,
> change game rules, or alter the UI structure, reflect it in the relevant
> section below. Treat an out-of-date CLAUDE.md as a bug. See
> [Keeping this file up to date](#keeping-this-file-up-to-date).
>
> **Also keep the [Roadmap](#roadmap--rules-fidelity-gaps) current** — when a
> change closes (or opens) a gap between this app and the rules-as-written, move
> or edit that roadmap item in the same commit. **Always merge the latest
> `main` into your working branch before you start and before you push**, so the
> roadmap and code never drift from `main`.

---

## Owner's working preferences (for AI agents)

- Report progress only as percentages (5%, 10% … 100%); don't narrate each step.
- Keep replies technical and brief; ask questions one at a time as menu options.
- Always keep the app faithful to the *Thousand Year Old Vampire* rules.
- Always update this file and merge to `main` after each change.

## What this project is

> **Two games.** Since the SYMA release the app also plays **So You’ve Met a
> Thousand Year Old Vampire** (Tim Hutchings, 2026) — see
> [The second game](#the-second-game-so-youve-met-a-thousand-year-old-vampire).
> Each save slot holds one game; everything below this note describes the
> original *Thousand Year Old Vampire* unless it says otherwise.

**Thousand Year Old Vampire — Companion** ("Vampire Chronicle") is a
browser-based companion app for the solo, single-player journaling tabletop RPG
*Thousand Year Old Vampire* by Tim Hutchings. The player rolls dice to move
through a numbered book of 80 prompts, and records the unlife of a vampire over
centuries as their Memories, Skills, Resources, Characters, and Marks accumulate
and decay.

This app digitizes that bookkeeping: it rolls the dice, tracks your position in
the prompt book, displays each prompt's narrative text, and manages all the
character state with autosave, multi-level undo, backup/restore, and a journal
export.

It is a **single-player, offline-capable Progressive Web App (PWA)** — no
backend, no accounts, no network calls for gameplay. All state lives in the
browser's `localStorage`.

## Tech stack

- **Vanilla JavaScript** (no framework, no bundler). State is a plain object
  rendered to the DOM; the DOM is never the source of truth.
- **Plain HTML** (`index.html`) + **external CSS** (`styles.css`).
- **PWA**: `manifest.json` + an auto-updating service worker (`sw.js`).
- **Tests**: Node's built-in test runner over the pure-logic module
  (`logic.js`). No browser/test framework needed.
- **Lint**: flat-config ESLint (`eslint.config.js`) — config only; run requires
  `npm install`.

### Running locally

Serve over HTTP (the service worker and `fetch` need an HTTP origin):

```bash
npm run serve     # python3 -m http.server 8000  → http://localhost:8000/
npm test          # run the logic unit tests (node --test)
npm run lint      # ESLint (needs `npm install` first; no network = skip)
npm run playthrough    # play 3 full games of each game in Chromium (CI runs this)
node tests/playthrough/run.js 6 syma   # more seeds / one game; PLAYTHROUGH_LOG=1, PLAYTHROUGH_SHOTS=<dir>
npx play-bots doctor   # check the bot setup
npm run bots:ux        # UX bots, quick personas (newbie, impatient, rules veteran, large text)
npm run bots:ux:all    # all 21 personas → bots/reports/ux/index.html
```

**UX bots notes** (keep the adapter in step when you change labels the tasks tap: “Next”, “Make my
vampire”, the game-card names, “Surprise me”, “Begin”, “Roll”, “Continue”, “Next →”, “Keep it”,
the Keep shelf's `.vessel.is-open`, the nav tabs, the Memories tile, ⋯ → “What the words mean”,
the trait sheet's “Lose”/“Restore”): the welcome loop taps `#welcomeNext` by css (the label “Next” also matches the Roll button's name, “…your next prompt”, behind the overlay) and stops at “Make my vampire” or once a double tap has already opened the chooser; its taps are
`mayDoNothing` (the cards slide by scrolling, not a DOM change) — the leftover rage-tap warnings
at that spot are the same artefact. `accept` lists the owner-accepted design choices (jargon,
equal choices on Keep / Vampire / option cards, the glossary's single Got it, one-handed reach,
the rage-tap artefact), each with a `why`. A veteran persona starts with the step tips seen
(`tyov_tour_seen`). First baseline (21 personas): **ease 92/100**, 78 fail, ~1.9k warn. After the fixes (see **UX
bot fixes** in the Roadmap's Done list): quick set ease 100, 0 fail; all personas ease ~100, 1 fail,
24 warn over 144 of 147 runs (the run was cut off by a timeout — allow it ≥ 35 min); only the chaos
tester leaves two tasks unfinished. SYMA's Roll (`#symaRoll`) then got the TYOV `.roll-btn` look
(it had an unstyled class), which cleared the last no-primary warning on its Night · roll.
Full run with a 55-min limit: 145/147 ✓, ease 100, 1 fail, 7 warn. The chaos tester's two
unfinished tasks aren't app bugs: it submits an empty answer (odd input), and Keep rightly shows
“Write something first” with a ← back to the page instead of the Memory shelf. Then fixed: the `#promptBanner` hover (the
generic red button hover made its label 1.75:1), the Memory sheet's ⋯ to 44px. The undo case skips
the welcome with `dismissWelcome()` (the undo check's tap takes text labels only). **The update
check reads “not shown” but is a harness limit**: it bumps `sw.js` through Playwright routing,
which the service worker's own `update()` fetch doesn't pass through (it passed before only
because the old first-visit reload re-registered after the bump). Verified by hand: a real changed
`sw.js` + `update()` shows `#updateToast`, and Update reloads onto the new worker.

## File map

| File | Purpose |
|------|---------|
| `index.html` | The UI markup only. An inline **SVG icon sprite** (`<symbol id="i-*">`: moon/character/journal/eye/quill/die/dots/undo/key/help/book/skill/resource/mark/check/skull/person-plus/flame, plus star/mist/vast/paw (Memory states), bell/hourglass/save/warn (banners), sparkle/bulb/back/diary/people/shuffle — **no emoji in the UI**, use these; plus line-art illustrations `art-hero`/`art-grave`/`art-diary`/`art-journal` and 15 Prompt vignettes `art-v-*` (moon/grave/blood/fire/sea/road/city/book/coin/crown/church/eye/mirror/bat/person, viewBox 160×56), stroked with `currentColor`; used via `<use href="#…">`). The `.app-header` holds the **vampire's name as the page title** (`#nameDisplay`; the quill reveals `#nameEditRow` with `#currentName` + Adopt New Name) and one `⋯` button (`#btnMenu`) opening `#mainMenu`: Meaning oracle (`#btnOracle`), Undo, Switch to <other game> (`#btnSwitchGame`), Keeper’s tools, How to play, Rules (`openRules`), What the words mean, Settings, and `#saveStatus`. Then short warnings/nudges, a sticky `#promptBanner` (current Prompt on non-Night tabs), and — inside `<main id="main">` (with a visually hidden `h1`) — **three tabs** — **Night** (`#panel-play`), **Vampire** (`#panel-character`), **Chronicle** (`#panel-journal`) — top tabs on desktop, a fixed bottom bar on ≤680px. `#panel-settings` is reached from the menu (not in the nav); `#panel-diary` is an empty legacy panel (the Diary lives on the Vampire tab). Night = `.night#night[data-stage]` with the `ol.beats` tracker and one `.stage` block per beat (roll/reveal/obey/write/gain/remember). The Vampire panel is `#vHome` (portrait: `#vSigil`, `#vSub`, `#candlesChar`, `#vTiles`, `#nameHistory`) plus six `.v-room[data-room]` sections inside `#traitsContainer` (memories/diary/skills/resources/people/marks, each with a `.room-head` ← back button); the people room has `#constellation`. Also the setup wizard — a **card deck** (`#wizChapters`, `#wizCount`, 17 `.wiz-card`s inside `#wizCards`, each with `data-ch` + `data-sug` (trait pool) or `data-tpl` (Memory template) and a `.wiz-sugs` box, then the `.wiz-review` card with `#wizReview`; `#wizErr`, `#wizBack`/`#wizNext`, `#wizSurprise`), the 4-card swipe `#welcomeOverlay` (`#welcomeTrack`/`#welcomeDots`), `#glossaryOverlay`, `#appModal`, `#keeperSheet` and `#editSheet` (bottom sheets on phones, dialogs on desktop), and the oracle panel. Help text sits behind ⓘ dots (`.help-dot` toggles the following `.section-help`). Loads `logic.js` → `data.js` → `data-alt.js` → `app.js`. The Read stage starts with `#altBtn` (“Choose an alternative Prompt”). No inline CSS. |
| `styles.css` | All styles. Opens with self-hosted `@font-face` rules (**Cinzel** display, **EB Garamond** body) and a **design-token layer**: type scale (`--fs-*`), spacing (`--sp-*`), radii (`--r-*`), and colour roles (`--bg`, `--surface`/`-2`/`-3`, `--ink`/`-soft`/`-muted`/`-faint`, `--accent`/`--accent-hover`/`--accent-ink`/`--on-accent`, `--gold`, `--moss`, `--steel` (+ `--moss-ink`/`--steel-ink` for text), `--amber-ink`, `--border`/`-strong`, shadows, `--page-bg`/`--surface-bg`). Two themes: **candlelit night** (`:root`, default) and **aged parchment** (`body.light-mode`, with an inline-SVG paper grain). The old names (`--bg-color`, `--accent-color`, …) survive as **aliases declared on `body`** (not `:root`) so they follow the active theme. Buttons: filled primary, `.btn-strike` = outlined secondary, `.btn-success`, `.btn-danger`. Then layout, components, `:focus-visible` gold outlines. Ends with a `@media (max-width: 680px)` block for the responsive/mobile layout; form controls use `min-width: 0` and the body has `overflow-x: hidden` so nothing scrolls sideways on phones. The body padding adds `env(safe-area-inset-*)` (with `viewport-fit=cover` in the `<head>`) so header content clears the iOS notch/status bar. The guided prompt-action buttons stack as a centered caption over two equal-width-button rows (`.prompt-actions` column + `.prompt-action-btns`; the second row is the green `.btn-add` quick-creates). `.play-recap`/`.recap-input` style the collapsible Play-tab trait recap, `.entry-actions` the File/Save entry buttons, `.slot-list`/`.slot-row` the Settings chronicle chooser, and `.welcome-*`/`.glossary`/`.section-help`/`.step-help`/`.coach-line`/`.advanced-bar` the onboarding layer (`.modal-content` scrolls internally so a long explainer never pushes its title off a phone screen). A **tap-target block** (the file's last rules) keeps link buttons, the header name, the Memory ⋯ (`.mem-menu-btn`), Chronicle controls, type chips and summaries ≥ 44px tall; the setup decks' `.wiz-nav` is sticky at the dialog's bottom. An `@media print` block hides all chrome and prints only `#journalTabContent` (B9). Free-form textareas marked `.autogrow` (Experiences, the setup Memory steps, the prompt journal, the Boxed Experience) size themselves to their content via `autoGrow`/`autoGrowAll`; `#journalTabContent` is capped to a 70ch measure. Tappable suggestion chips are `button.spark-tap` (wrapping) with a `.spark-dismiss` ✕ (Meaning spark on Memory sheets). Later sections (appended in order) style the Night ritual, the Vampire portrait/rooms/constellation (`.v-home`, `.v-tile`, `.v-pips`, `.v-room`, `.room-head`, `.constellation`/`.star`), the setup card deck (`.wiz-shell`, `.wiz-chapters`, `.wiz-card`, `.sug-card`, `.sug-titles`, `.sug-weave`, `.rv-*` review rows), and the Chronicle timeline (`.timeline`, `.tl-node`, `.tl-seal`, `.chron-more`). |
| `logic.js` | **Pure**, DOM-free helpers shared by the app and tests: `escapeHtml`, `getTier`, `getPromptText`, `altText(pick, visits, lists)` / `altChoices(num, visits, lists, used)` (Appendix One swaps, below), `altActions(text, key)` / `altFlags(text, key)` (`promptActions`/`promptFlags` plus the per-entry corrections in `ALT_FIXES`, keyed by alternative id + tier or `start`+letter), `nextOpenPrompt` (rules: landing on a used-up Prompt moves along to the next one with an unread entry; used by `rollAndMove` and `goToPendingPrompt`, noted in the roll details), `parseMarkdown`, `rollDice` (RNG injectable; `opts.reverse` d6−d10, `opts.add` d10+d6), `resolveTraitAction` (Skill/Resource substitution ladder), `ladderApplies(action, text)` (the ladder only for a real “check a Skill” / “lose a Resource” — not for 30c's “Uncheck a Skill” or 58a/14a/44c's regain/reclaim), `rollMeaning` (d100 → meaning-table word), `pickSuggestions` (n distinct setup-wizard example entries), `fillTemplate` (substitutes `{skill}`/`{resource}`/`{character}`/`{character2}`/`{sire}` in a Memory sentence template — capitalised tokens give a sentence-initial form, `{character2}` is always a different person, one pick per token kind, with fallbacks) and `traitForms` (normalises a tagged pool entry **or** a plain player-typed string to `full`/`short`/`name`), the gauge helpers `candleStates` (per-slot `lit`/`unlit`/`lost` for the Memory candles) and `trackMarks` (visited Prompts for the 1–80 track), `monogram` (Character initials + a stable hue for the wax-seal sigil), `promptActions` (reads a Prompt's text and returns the bookkeeping it asks for: `check`, `loseSkill`, `lose`, `kill`, `allMortals`, `newSkill`, `newResource`, `newCharacter`, `mark`, `loseMark`, `memory`, plus `toImmortal` (a mortal is made immortal, 1b/4c/26a — no new Character), `charToResource` (3c), `editMemory` (rewrite/swap/star a Memory's words), `editTrait` (degrade/rewrite/remake a trait), `gainSlot` (52a; “create a Skill based on a Memory” is only `newSkill` — the Memory is kept, so no Memory step), `rename` (“new name”), `dreamland` (48c), `unaging` (51c); `kill` is dropped when the only kill is “Strikeout all mortal Characters” (`allMortals`); `promptFlags(text)` → `{noExperience, diaryKeep}` (24b/37a/43b/54b; 43c); a conditional “create a mortal if none are available” / “if you have no living Characters … create” is dropped from `newCharacter` when the Prompt also has `kill` (`CONDITIONAL_CREATE`) — the Kill picker's `+ New mortal Character` covers it (1a, 5a); without a kill (3a) it stays), the night-ritual helpers `STAGES`/`normTurn`/`nextStage(stage, hasLoss, hasGain)`/`prevStage` (stage order roll→reveal→obey→write→gain→remember; `obey`/`gain` are skipped when the Prompt asks for nothing of that kind) `eraFor(prompt)` (`ERAS`: 1–20 candle, 21–40 lantern, 41–60 gas, 61–80 electric — atmosphere only), `promptVignette` (picks the Prompt card's picture from the *story* sentences — sentences starting with a game instruction are ignored — by ordered keyword groups `VIGNETTES`, default `moon`) and `splitActions` (+`GAIN_ACTIONS`: `newSkill`/`newResource`/`newCharacter`/`mark`/`gainSlot` go to `gain`, everything else to `loss`), the save-state helpers `genId`/`defaultState`/`normMem`/`normalizeState` (+`SAVE_VERSION`), and the **second game's** rules helpers `SYMA_TYPES`/`SYMA_PROMPTS`, `symaTypesIn`, `symaParseChanges` (an option's “Change X into Y” / “Begin a New Arc with …” → `{from, to}` / `{newArc, to}`; `'any'` for “any Experience”; tolerates the book's “Change a Trust or Betrayal a Life” and 29b's “Change a Truth or a Secret” (Truth = Trust); “Change a Betrayal to a Life or a Secret to a Betrayal” (54a, 56a) is two Changes), `symaEffects` (Skulls taken/removed, Check the Coffin, Tell a Story, Relationship Skulls, create a Relationship, endings, Return to Normal / go to Prompt N, 83b's d10 Skulls + d6 in the Coffin + count-from-Prompt-50, 86a's 3d10 back, 1b's proxy rule, lasting rules, 70a's strike-and-replace, no-write, 36c's `countFrom` and `setSkulls`, 48b's “Lose a Skull”, 51c's `eraseRel`, 59a's `sendAway`; “give them/it N Skulls” incl. “that many” = `'d10'`; “Create … Relationship” with adjectives or “Make … into a … Relationship”; Skulls promised for later — “if you ever…”, “the next … Prompt”, “at that time”, and a “Give them…” sentence right after one (25b) — are not taken, given or created now but read as lasting rules/reminders (the reminder keeps the “Give them…” sentence); `cond` = `{skulls, coffin}`, the condition of a conditional step (“If you lie or use violence Take a Skull”, “Take a Skull if something dangerous happens”, 54a's “If you send that Relationship away… Check the Coffin”; not when any sentence asks unconditionally, the clause mentions the Coffin, or it's about the outcome); `createSkulls` (36a/36c “Create/Make … Relationship and give them N Skulls”: the new person starts with N); `clearRelSkulls` (26b); “introduces/introducing … Relationship” (1c, 7c, 73c) creates one; `createRel2` = a second Relationship asked for (73c's device, 1c's “two new Relationships”); 63c's “All Experiences added to this Arc” is a lasting rule), `symaEntriesFor`, `symaNextPrompt` (count from Prompt 5 — or 1 — on the first roll; a used-up Prompt passes to the next), `symaTier`, `symaEligibleArcs` (only an Arc's **bottom** Experience can be Changed), `symaCoffin` (dice total < Skulls ⇒ the story ends), `symaReminders` (timed instructions → `{kind: span|at|zero|story, n, text}`: “during the next Prompt”, “the next three Prompts”, “five Prompts from now”, “until at least four Prompts have passed”, “the next time your roll equals zero”, “the next time the Vampire Tells A Story”, 66c's “within three Prompts”; “your next Prompt” travel lines and rest-of-game rules excluded), `symaNextTurn` (shared-Vampire play: next player whose story hasn't ended, wrapping; −1 if none), `symaWorm` (random generic Worm), `symaWormNormalize` (repairs any Worm: 10–60 cells, cells in range, brackets ordered, arrows pointing back and deduplicated, optional clitellum) and `symaWormCell` (a cell's notes: clitellum, events, brackets, time jumps, arrows, end). Exposed as `window.TYOV` in the browser and `module.exports` in Node. |
| `app.js` | The game engine: the `state` object, render-from-state functions, save/load + v1→v2 migration, full-state undo stack, dice/prompts, traits/memories/diary, triggers, guided prompt actions, nudges, the Meaning Oracle, import/export. |
| `data-syma.js` | **So You’ve Met…** text, bundled at the owner’s request (the book is ©2026 Petit Guignol LLC — the owner chose to publish it with the app): `const symaPrompts` (`1..95` → `{ a, b, c }`, each `{ text, options?: [opt1, opt2] }`; 86–93 have a/b, 94–95 a single `a`) and `const symaAlt` (Appendix I: 341 `{ n, g: 'sequence'|'first'|'second'|'third', t }`). **Generated** from the plaintext book by a parser (Entry/Option markers, NFKC ligature clean-up, wrapped-line joining) — regenerate rather than hand-edit. Source fix: the plaintext's 25b option 1 repeated the entry text; it was restored from the printed book (“You steal it, but are unsure why you do so. Change a Trust or Secret into a Life… Give them five Skulls.”) Also 22b's entry, which the plaintext replaced with a copy of 22a option 2; restored from the printed book (“The Vampire has arranged to have an easy, legal, or ethical source of sustenance. Pick one. The other two options become problematic.”). And 66c, whose source text breaks off (“…and your life”): the app appends a bracketed, labelled guess “[will return to normal — the app's guess; the source text breaks off here].” (no game effect). And 73c, cut off mid-word in the plaintext (“…or some equivalent–create”): restored from the printed book (“…create a Relationship entry for it.”). Keep these when regenerating (the generator's `SOURCE_FIXES`). |
| `data-alt.js` | **Appendix One** of the TYOV rulebook (bundled at the owner's request, like the SYMA text): `const tyovAlt` (136 alternative Prompts `{ id, n, by, sec, e: {a, b?, c?, …} }` — `id` is `n`, or `"74-2"` for Jackson Tegu's second 74), `const tyovAltStarts` (A–E, alternate starting Prompts) and `const tyovAltEndings` (A–E). **Generated** from the plaintext rulebook (headings/“Additional Prompts by …” lines stripped, soft hyphens removed; source fixes: the first “40c” is 40a, the first “74c” is 74b) — regenerate rather than hand-edit. Loaded before `app.js`. |
| `data-syma-ideas.js` | `const symaIdeaPacks`: **original** setup ideas for the second game (not book text) — eight settings (Lisbon 1755, London 1888, New Orleans 1924, Edo 1803, Seoul today, Cairo 1923, Petrograd 1917, Ohio 1976), each with `names`, `rels` (`{name, pronouns, desc}`), `life1`–`life4` and `meet.{secret,trust}` sentences using only the tokens `{name}`/`{rel1}`/`{rel2}` (tested). |
| `syma.js` | The second game's UI and state (`syma`), loaded after `app.js`; see the section on the second game. |
| `data.js` | The prompt database: `const promptDB`, keyed `1..80`, each with tiers `a`/`b`/`c` (first/second/third visit). Also `const meaningTable` — the 100-word Meaning Oracle list (1-indexed by a d100 roll) — `const settingPacks`, **six coherent setting packs** (Medieval Europe, Norse Coast, Silk Road, West African Sahel, Imperial China, Mesoamerica), each with 8 `names`/`skills`/`resources`/`characters`/`marks`; skills/resources/characters are **tagged** (`{ text, short }` / `{ text, name }`) so templates can substitute them mid-sentence without breaking grammar. And `const memoryTemplates` (`themes.{life,combine,turning}`/`life`/`combine`/`turning`), the sentence-starter templates behind 💡 Sentence starter and Surprise me. |
| `assets/fonts/*.woff2` | Self-hosted Latin subsets: Cinzel 600/700, EB Garamond 400/400-italic/600 (~112 KB), precached by the SW and `<link rel=preload>`ed. Licences in `assets/fonts/OFL-*.txt` (SIL OFL 1.1). |
| `assets/dice.wav`, `assets/page.wav` | Bundled, precached sound effects (dice roll, page turn) — local so audio works offline. Generated lightweight WAVs. |
| `assets/icon-192.png`, `assets/icon-512.png`, `assets/icon-180.png` | PWA / home-screen icons (192 & 512 for the manifest incl. `maskable`; 180 for the iOS `apple-touch-icon`). Generated PNGs (blood-red field, dark moon, white fangs). |
| `manifest.json` | PWA manifest: name/short_name/description, `start_url`/`scope`/`id` (all relative so it works under a Pages subpath), `standalone`, colors, and PNG icons (`any` + `maskable`). Drives "Add to Home Screen". |
| `sw.js` | Service worker. `CACHE_NAME` = `vampire-chronicle-v88`. Precaches assets (incl. `assets/*.wav`, `assets/icon-*.png` and `assets/fonts/*.woff2`), deletes old caches on activate, network-first for navigations + same-origin html/js/css/json (avoids version skew), stale-while-revalidate for other assets. **Does not `skipWaiting()` on install** — it waits so the page can offer "tap to update", and calls `skipWaiting()` only on a `SKIP_WAITING` message. |
| `.github/workflows/pages.yml` | GitHub Actions workflow: on push to `main`, runs `npm test` then deploys the repo root to **GitHub Pages**. Requires Pages Source = "GitHub Actions" (one-time repo setting). |
| `.github/workflows/ci.yml` | CI workflow: on push to `main` and on PRs, runs `npm ci` → `npm test` → `npm run lint`, then installs Chromium and runs `npm run playthrough`. |
| `tests/logic.test.js` | Unit tests for `logic.js` (escaping, tiers, prompt text, markdown, dice, `resolveTraitAction`, `rollMeaning`, `pickSuggestions`, `fillTemplate`, `traitForms`, `candleStates`, `trackMarks`, `monogram`, `promptActions`, the turn stages (`nextStage`/`prevStage`/`normTurn`/`splitActions`), reminders/`countFrom`, Appendix One `altText`/`altChoices`/`altActions`/`ALT_FIXES` + the data's shape, `promptVignette` (incl. every Prompt maps to a known picture), `eraFor`, state normalization `normalizeState`/`normMem`/`defaultState`, the second game's idea packs, and the second game: change parsing, effects, travel, tiers, the bottom-of-Arc rule, two-Change options, deferred and conditional steps, the Coffin, the Worm (generated and hand-made), and a check that all 95 Prompts parse). |
| `tests/playthrough/run.js` | **Full-game regression**: plays whole games of both games through the real UI in Chromium (play-bots' `serve`/`launch`/`seedScript`, a 390×844 phone, seeded dice), tapping every step card, picker, sheet and ending choice, and fails on JS errors, stuck beats, untappable or covered controls, pickers with nothing to pick, a game that never ends, a Chronicle missing nights or an empty book. Args `[count=3] [tyov|syma|both]`; exits 1 on any failure. Run by CI after lint. |
| `package.json` / `package-lock.json` | Scripts: `test`, `serve`, `lint`, `playthrough`, and play-bots' `bots`, `bots:quick`, `bots:ux`, `bots:ux:all`. devDependencies: ESLint, `play-bots` (pinned `github:arti47/play-bots#v1.7.0`) and `playwright-core`; the lockfile pins them. |
| `bots/adapters/tyov-companion/` | The **play-bots 1.7.0** adapter. `index.js`: modes `solo`/`syma`, the screen map (existing ids, no `data-bot` tags), setup, session, invariants, `explore`, `health`, mutants. `flows.js`: reads the screen (`READ`) and plays nights of both games with real clicks (the app's ghost-tap guard drops synthetic ones). `referee.js`: the rules from the rulebooks (move, tier, creation, caps, SYMA move/Coffin/setup). `rulebook.js`: the rules table (31 rules: checked / manual / gap, cited by chapter — the text editions have no pages) and the `rulebook` block (`setDice` wraps `TYOV.rollDice`; 5 dice checks, 22 cases, random vampires and mortals, 10 data mutants). `ui.js`: 35 screens of both games, light (body.light-mode) and dark, JPEG, `.toast` masked. `ux.js` = the **UX bots** block (`ux: require("./ux")`): 7 newcomer tasks from a first launch, tapped by visible label with budgets (make-vampire, first-roll, first-night, read-chronicle, see-memories, look-up-word, other-game), 18 jargon words with plain words, the selectors (`explained`, `result`, `nav`, `help`, `dialog`, `screen`, a `route` naming the open dialog / tab + Night beat or Vampire room), an undo case (lose a Skill → Restore), the update check (`sw.js` → `#updateToast`), a quiz and stranger goals. Since 1.7.0 the tasks are repeatable (the newbie does each three times: `ready(u)` skips creation on repeats and finishes a half-played night; So You've Met repeats check the Prompt survived the reopen) and `terms` lists the rulebooks' own words (check a Skill — never tick; strike out; Skills not abilities; the Death Die; Skulls). `accept` lists the owner-accepted design choices, each with a `why`. Reports go to `bots/reports/` (git-ignored). |
| `.claude/agents/`, `.claude/skills/play-bots/` | Installed by `play-bots init`: the `solo-rpg-playtester` and `ux-stranger` agents and the play-bots skill. |
| `eslint.config.js` | Flat ESLint config with browser + test globals (plus a block for `tests/playthrough/` with the page globals it reads). |
| `.gitignore` | Ignores `node_modules/`, editor cruft, and `_qa_*.html` scratch files. |
| `README.md` | Minimal. |

## How it works

### State (the `state` object in `app.js`)
A single source of truth, serialized to `localStorage` under the **active save slot's** key — `tyov_save` for the first slot (unchanged, so old chronicles keep loading) and `tyov_save_<id>` for the rest (B8):
- `version` (currently **2**), `maxMemories` (5), `maxDiary` (4).
- `currentPrompt` (0 before first roll), `promptVisits` (`{ num: count }`).
- `futureTriggers` (`[{ prompt, text }]`), `namesHistory`, `turnCount`,
  `rollsSinceOldAge`, `rollsSinceBackup` (drive the old-age / backup nudges),
  `gameOver` (bool), `rollHistory` (strings), `journalHistory` (`[{ prompt, text }]`).
- `turn` (`{ stage, done[] }`): where the player is in tonight's ritual —
  `stage` ∈ `TYOV.STAGES`, `done` = step-card keys already ticked. Normalised by
  `normTurn` (no Prompt yet ⇒ `roll`). Rolls/jumps reset it to `reveal`.
- `rewrittenEnding` (string): 10b's “rewrite the ending as you like” — offered at game over while the `loseFirst` Resource is still held (`heldArtifact`, `#btnRewriteEnd` → `openRewriteEnding`, a sheet with a textarea); replaces the book's ending page.
- `alts` (`{ promptNum: { kind: 'alt'|'start'|'end', id, visit? } }`): Appendix One swaps. An `alt`'s entries follow the visits (a/b/c; 88d–f unused); a `start`/`end` replaces only the visit it was chosen on (`visit`). Journal entries answered on a swap carry `alt` (“Alt. 40a”), shown in the timeline, the book and both exports.
- `reverseMark` (a Mark id or `''`): alt. 77a — while that Mark is held (not lost) every roll is d6 − d10 (`reverseMarkHeld`). `season` (1+): bumped by ending E. `nextRollAdd` (bool): alt. 55c — the next roll is d10 + d6 (`rollDice({add})`), cleared by the roll. `#rollRule` (`renderRollRule`) names either rule above the Roll button.
- `nextPrompt` (0, or 10 after 48c's “abandon this Earth”: the next Roll goes there without dice — `goToPendingPrompt`).
- `currentName`, `boxedExp`, `currentJournal`, `activeTab` (last-viewed tab:
  `play`|`character`|`diary`|`journal`|`settings`, restored on load).
- `skills` (`{ id, text, lost, checked }`), `marks` (`{ id, text, lost }`),
  `resources` (`{ id, text, lost, isDiary? }` — `isDiary` marks the one
  auto-managed Diary Resource; `loseFirst?` = 10b's artifact, listed first in the Lose picker and set by `quickCreate` on 10b or the sheet's toggle, `setLoseFirst`), `characters` (`{ id, text, type, doom, lost, unaging }` — `unaging` = 51c: still mortal, spared by Pass a Century and ignored by the old-age nudge; `setUnaging`, picker kind `unaging`).
- `memories` / `diary` (`{ id, theme, experiences[], memState, lost }` — `lost`
  strikes out a Memory, e.g. when the Diary Resource is lost). `experiences` is a
  **compact** array (≥1, up to 3 — or 5 when Vast); trailing empties are trimmed
  by `normMem`, and rows are added/removed via `addExperience`/`removeExperience`. Each Experience
  renders as an **auto-growing `<textarea>`** so a whole paragraph stays visible
  without scrolling (see `.autogrow` below).
- `settings` (`isLightMode`, `fontSize`, `hideGraveyard`, `muteSound`,
  `multiplayer`, `compactNight`, `ambient`, `haptics` — on unless `false`). **`reverseTime` is intentionally NOT persisted** — it is a
  one-shot cleared after each roll.
- `display` (`promptResult`, `rollDetails`, `promptText`).

`undoStack` (in `app.js`, not persisted) holds JSON snapshots of the **full**
`state` plus the journal textarea (`pushUndo()`), for multi-level undo (cap 50)
covering rolls **and** trait/memory edits. `tyov_save_history` is a separate
rolling backup of the last 10 good saves used to recover a corrupt `tyov_save`.

### Persistence
- **Render from state, never read the DOM as truth.** Each list has a
  `render*()` that rebuilds its `innerHTML` from `state`, escaping all user text
  with `escapeHtml`.
- **Text inputs** update `state` via per-field handlers (`setEntityText`,
  `setMemoryTheme`, `setExperience`) **without re-rendering**, so focus is
  preserved while typing. **Structural** changes (add/lose/delete/migrate/state)
  mutate `state` then re-render that list.
- Autosave: global `input`/`change` listeners call a **debounced** `persist()`
  (300 ms). `persist()` pulls the few free-form DOM fields (name, boxed exp,
  current journal, settings) into `state`, writes JSON, appends to the rolling
  `tyov_save_history` backup, and updates the `#saveStatus` indicator.
- `loadGame()` (on `window.onload`) parses the save, runs **migration** if it's
  legacy (`migrateV1`, see below), `normalizeState()`s it, renders, and re-saves.
  Corrupt JSON is preserved under `tyov_save_corrupt`; the loader then tries to
  **recover from the newest `tyov_save_history` snapshot** before falling back to
  opening the wizard.
- Backup/restore export and import the same JSON. **Import is validated**
  (`importSaveData` → migrate/normalize in a `try/catch`) before replacing the save.

- **Which game a slot holds**: a save whose JSON has `game: 'syma'` is a
  So You’ve Met… chronicle. `loadGame` hands it to `symaBoot`; an empty slot
  opens the **game chooser** (`#gamePick` → `pickGame('tyov'|'syma')`), also
  reached after the first-run welcome. `persist()` defers to `symaSaveSoon`
  while `activeGame === 'syma'`. Display/sound preferences are shared through
  `collectSettings()` / `applySettingsObj(st)` (both games store them).
  The slot index records `game: 'syma'` so the chooser can badge it.
- **Switching game** (`⋯ → Switch to …`, `switchGame`): finds the most
  recently updated *other* slot whose save is the other game (`slotGame`
  reads the save: `game:'syma'` or else TYOV) and `switchSlot`s to it; with
  none, it confirms, adds a slot, sets `tyov_pending_game` and reloads —
  `loadGame`'s empty-slot path then opens that game's setup (`pickGame`)
  instead of the chooser. `syncSwitchLabel` names the other game when the
  menu opens (`GAME_NAMES`, `otherGame`).

### Save migration (v1 → v2)
The old format stored the `innerHTML` of each list under `htmlData`. `migrateV1`
parses those blobs with `DOMParser` into the structured arrays. The raw v1 save
is backed up to `tyov_save_v1_backup`. A save is "legacy" if it has `htmlData`
or no `version`.

### Gameplay flow

**"One night at a time" (the ritual redesign).** The UI was rebuilt so a new
player only ever sees one decision. Three tabs: **Night**, **Vampire**,
**Chronicle**; everything rare lives in the `⋯` menu or **Keeper’s tools**.
- **Night** (`renderNight`, driven by `state.turn.stage`; `#night[data-stage]`
  shows one `.stage` at a time, the `ol.beats` dots show Roll · Read · Do ·
  Write · Gain · Keep, a past dot is tappable via `gotoBeat`). **Why Do comes
  before Write and Gain after it:** the rules don't fix an order; losses
  (check, lose, kill, Memory changes) are inputs to the story, so they're
  chosen first, while creations are usually “… that reflects this”, so they're
  named from the written answer (`nightSplit` → `TYOV.splitActions`):
  1. *roll* — an altar candle (`renderNightCandle`, burns down with
     `currentPrompt/80`, smokes at game over) and one Roll pill (`rollNight` →
     `rollAndMove`). At game over the Roll hides and `#endActions` offers the
     Chronicle.
  2. *reveal* — the hero Prompt card only, topped by a line-art vignette
     (`#promptVignette`, set in `renderPromptSeal` from
     `TYOV.promptVignette`; fades in, still under reduced motion), then Continue (`nextBeat`, which
     uses `TYOV.nextStage(stage, nightActions().length > 0)`).
  3. *obey* (Do) — **step cards** (`renderStepCards` → `fillStepCards`,
     `STEP_CARDS` map over `promptActions` keys): one card per thing the
     Prompt takes or changes (Check a Skill, Lose a Resource, Kill a
     Character…) in `#stepCards`. Tapping runs the existing guided
     action (pickers, quick-create, Memory ops); non-picker steps tick at once,
     picker steps tick only when a trait is actually picked (new picker kinds: `toimmortal` (with no living mortal it offers “+ New immortal Character”, `createImmortalFromPicker`, which ticks the step and opens the new Character's sheet), `chartores`, `editmem`/`edittrait` — these open the Memory/trait sheet; `gainMemorySlot`, `abandonEarth` (confirm; strikes every Character, Mark and Resource incl. the Diary, adds A Silver Sword, sets `nextPrompt` 10))
     (`autoMarkStep` from `pickTrait`/`pickMemoryOp`); the ✓ (`markStep`) lets
     the player tick it by hand. Every other action sits in a collapsed
     “Something else…” (`details.more-actions` → the old `#promptActions`).
  4. *write* — one big page (`#promptJournal.page-textarea`), a collapsible
     Prompt peek (`renderPeek`), “Inspire me” (Meaning spark) and “My vampire”
     (`togglePeekVampire` → the `#playRecap`). Its button (`#writeNext`)
     reads “Next →” when a Gain beat follows, else “Keep it →”.
  4b. *gain* — the answer (`#gainQuote`) above the creation cards
     (`#gainCards`: Gain a Skill / Resource, Meet a new Character, Take a
     Mark); each opens the trait sheet to name it and ticks at once.
  5. *remember* — the answer becomes an Experience: `renderKeep` shows the
     Memory shelf; tapping a vessel with room (`keepIn`) files it, “New
     Memory” (`keepInNew`) creates one and opens its sheet. At 5 active
     Memories the shelf shows **make room…** (`keepRoomMode`) with To Diary /
     Forget per vessel (`keepMakeRoom`) — the rules' forced forgetting.
     There is **no skip**: every answer becomes an Experience (rules) — except Prompts that say “Do not create an Experience” (`promptFlags.noExperience`: an “end the night” button, offered even when nothing was written). 43c (`diaryKeep`) also offers “New Diary entry” (`keepInDiary`). Only
     when no legal place exists (every slot lost, nothing forgettable) does
     `renderKeep` offer “end the night” without one. `finishNight` archives
     the journal and resets the turn to `roll`.
- **Vampire = portrait + rooms.** The tab opens on one screen (`renderPortrait`):
  a big wax seal with the vampire's initials (`renderPortraitSigil`), a
  “Prompt N · X nights remembered” line, the Memory candles, and six tiles
  (`ROOMS`: Memories, Diary, Skills, Resources, Characters, Marks) showing an
  icon, a count and pips (`pipsHtml`: filled = usable, hollow = spent/lost).
  A tile whose actions the current Prompt asks for gets `.is-suggested`.
  `openRoom(name)` shows that one `.v-room` (← / Esc / tapping the Vampire
  nav again — `navTo` — return home; `vRoom` is session-only;
  `showTab('diary')` opens the diary room). The Characters room starts with a
  **constellation** (`renderConstellation`): the vampire's seal in the centre,
  each Character's sigil on a ring joined by a dotted thread — dead ones grey,
  immortals black wax — tap to open its sheet. `renderTraitCards`/
  `renderListCardsOnly`/`updateMemoryCount`/`updateDiaryCount`/
  `syncNameDisplay` all refresh the portrait. “Hide lost traits” moved to
  Settings.
- Inside the rooms — Memories as a **shelf of vessels** (`vesselHtml`: Theme,
  first Experience, used/cap dots; tap → `openMemorySheet` /
  `renderMemorySheet`, which reuses `memoryBlockHtml` inside `#editSheet`),
  the Boxed Experience, the Diary shelf (`.diary-shelf`), then Skills /
  Resources / Characters / Marks as **cards** (`traitCardHtml` /
  `renderTraitCards`; tap → `openTraitSheet` / `renderTraitSheet`: name,
  Check/Un-check, Mortal↔Immortal, + Doom dot, Lose/Kill/Restore). `+ Skill`
  etc. call `addAndEdit(kind)` (adds, then opens the sheet; `closeEditSheet`
  drops a still-unnamed new trait). `renderListCardsOnly` refreshes the grids
  without touching an open sheet.
- **Chronicle = timeline** (`renderJournalTab`): Export ▾, the 1–80
  `#progressTrack`, then `ol.timeline` — one red wax seal per kept night
  (Prompt number + tier pill, “Night N”, a 130-char excerpt; each is a
  `<details>` that opens to the full entry), an open gold seal for tonight
  (taps back to Night) or a skull seal at game over; the Boxed Experience on
  top; Memories and Diary in collapsed `.chron-more` sections; dice log
  last. `printChronicle` opens every entry before printing.
- **The keepsake book** (both games): `#keepsake` (full-screen, `.ks-*`) shows the
  chronicle as pages — cover (seal, name, subtitle, setting/old names, night
  count, `art-hero`), Contents, the nights (vignette + label + text with a
  drop cap, ❦ between), the sections (TYOV: Boxed Experience, Memories,
  Diary, Characters, Skills, Resources, Marks; SYMA: each player's Arcs,
  Relationships, Lasting rules; struck items lined through) and an ending
  page (`art-grave` + the final Prompt / the SYMA end reason, or “goes on”).
  `tyovBook()` (app.js) / `symaBook()` (syma.js) build a game-neutral model,
  `renderKeepsake(b)` draws it, `openKeepsake`/`closeKeepsake` (Esc),
  `printKeepsake` adds `body.ks-printing` so `@media print` prints only the
  book, one page per section (cleared on `afterprint`). Opened from Export ▾
  → “The book”, the SYMA Chronicle's **Book** button, and the game-over
  screens of both games (“Open the book”). The book is **always parchment**:
  `.keepsake` shares the `body.light-mode` token block and the legacy-alias
  block, so it reads as paper even in the dark theme. The bar's “How to play”
  checkbox (`#ksGuide` → `setKeepsakeGuide`, saved per device in
  `localStorage.tyov_ks_guide`, try/catch) adds a “How this game is played”
  page before the ending: `KS_GUIDE.tyov` / `KS_GUIDE.syma`, short summaries
  in the app's own words (not book text), set as `book.guide`.
- **Appendix One swaps** — on Read, `#altBtn` → `openAltPicker` (in `#editSheet`): 4 random alternatives (`TYOV.altChoices`: those with an entry for this visit, not swapped in at another Prompt; on Prompt 1's first visit also starts A–E; on 72–80 the endings A–E) + Other ideas / Back to the book's Prompt / Cancel. `useAlt(kind, id)` (undoable) sets `state.alts`, redraws the card and restarts the beat; `promptTextFor(num, visits)` (used by `updatePromptDisplay`) applies it, so step cards read the swapped text; every step/flag read goes through `curActions()`/`curFlags()` (`altKey()` → `TYOV.altActions`/`altFlags`). `altLabel` names it on the button and in the archived entry. **Ending E** (the 1,000-year “second season”, `seasonEnding()`): swapping it in on 72–80 un-ends the game (`checkGameOver` skips it; `useAlt` re-runs `checkGameOver` so going back to the book ends it again); its steps are `gainSlot3` (`gainMemorySlot(3)`) plus two Skills / Resources / mortal Characters (`ALT_TITLES` relabels the cards); after Keep, `finishNight` starts `state.season + 1` at Prompt 0 with `promptVisits` kept (“Prompts filled in now stay filled in”), and that season's first roll counts from 0. Alt-only steps: `reverseMark` (Gain beat, picker kind `reversemark`: choose the Mark) and `addD6` (`setNextRollAdd`); alt. 134a's flag `keepForever` adds “Keep it forever (Boxed Experience)” on Keep (`keepForever` appends the answer to the Boxed Experience and ends the night). `autoMarkStep` ticks picker steps on the Gain beat too.
- **Night · Write** shows the Prompt (`.prompt-peek`, no longer collapsible)
  above the page; while a step tip is showing, the coach line hides (they
  said the same thing).
- **Menu / sheets** — `toggleMainMenu`/`closeMainMenu` (outside click, Esc);
  `openKeeper`/`closeKeeper` (`#keeperSheet`: Rev. Time, Group play, Back one
  Prompt, Go to Prompt, Future-Prompt triggers, Pass a Century, Lose a Memory
  slot). Sheet backdrops close on click; `anySheetOpen` guards Esc. The trait
  picker is now a centred popover appended to `document.body` with a dimmed
  backdrop (`.tp-centered`); `[data-opens-picker]` buttons are exempt from
  its outside-click close.
- **Rules** — `⋯ → Rules` (`openRules`, app.js) fills `#editSheet` with the
  whole game in the app's own words (not book text): `RULES.tyov` /
  `RULES.syma`, arrays of `[heading, html]`, one `details.rules-sec` per
  topic (setup, a turn, Experiences and Memories, Diary, Skills/Resources
  ladder, Characters, Marks, the end, optional rules). Static markup only.
  Keep it in step with any rules change. “How to play” stays the 4-card intro.
- **Help** — `initHelpDots` puts an ⓘ before each `.section-help`, collapsed by
  default. The welcome is 4 swipe cards (`welcomeNext`/`syncWelcomeDots`); the
  wizard asks one plain question per step.
- **Night extras** — *step tips*: `#tourTip` above the stages shows one tip
  per beat (`TOUR_TIPS`, `renderTour`, `dismissTour`), each once per device
  (`localStorage.tyov_tour_seen`, outside the save); the roll tip only before
  the first roll; `⋯ → Show step tips again` = `replayTour`. *Swipe*
  (`initNightSwipe`, phones): left = `nextBeat`, right = previous beat via
  `TYOV.prevStage` + `gotoBeat`; never rolls, never leaves Keep (a Memory must
  be chosen), ignored on fields/shelves/sheets and in compact mode. *Dawn*:
  `finishNight` → `playDawn` adds `.is-dawn` (a 1.9 s sunrise glow; skipped
  under reduced motion). *Compact night* (Settings → “Whole night on one
  page”, `settings.compactNight`, `isCompact`/`setCompactNight`): after a roll
  every beat shows at once (`.night.is-compact`, beats/Continue/peek hidden,
  `no-loss`/`no-gain` hide Do/Gain); the Roll still appears only after Keep, so the
  Memory step can't be skipped; `nightInput` refreshes the Keep shelf as you
  type. *Wide screens* (≥1024px): the write beat is a two-column grid with the
  Prompt (`.prompt-peek`, forced open by `renderPeek`) sticky on the left.
- **Game over in the ritual** — the final Prompt (72–80, or a
  `declareGameOver` mid-night, which jumps the turn to `write`) is still
  read, answered and kept; `obey`/`gain` are skipped (`nightActions` is empty)
  and the Roll is gone. After Keep, the roll beat shows the tombstone and
  “Read your Chronicle”. `#gameWarning` hides at game over.
- **Nudges** — `syncNudges` (from `renderNight`/`showTab`) sets
  `body.nudges-quiet` unless on Night at the roll beat, hiding `#ageNudge`/
  `#backupNudge` mid-night and on other tabs.
- **Memory fading** — vessels carry `v-<memState>`; forgotten ones
  (`.is-lost`, stamp FORGOTTEN) are scorched and sepia (`--scorch`), Diary
  vessels are ruled pages (`--diary-rule`), hazy ones misted. Every site that
  strikes a Memory calls `markForgotten(m)` (`forgottenAt[id]`) so the next
  render plays a one-off ember burn (`.is-forgetting`, 1.3 s).
- **The sky ages** — `#night` carries `data-era` (`TYOV.eraFor`); a
  `.night-sky` layer behind the stages has stars that fade era by era
  (`--star-op`), a coloured glow (`--era-candle/lantern/gas/electric`) and a
  CSS-masked skyline (`--era-mask`: hills + tower → gabled roofs + spire →
  chimneys, a dome and a gas lamp → towers). `#eraName` names the era under
  the candle; the portrait subtitle uses it too.
- **Chronicle drawings** — each timeline night shows its Prompt's vignette
  (`vignetteFor(num, tier)` → `TYOV.getPromptText` + `promptVignette`).
- **Sound cues + vibration** — `cue(name)` (`tick`/`check`/`lose`/`forget`/
  `keep`/`gain`/`roll`): short WebAudio tones/noise (`cueTone`/`cueNoise`,
  one lazy `cueCtx`) unless “Mute sounds”, and `navigator.vibrate`
  (`CUE_BUZZ`) when “Vibrate on actions” (`#optHaptics`, hidden where the API
  is missing, e.g. iOS). Hooked into `setSkillChecked`, `toggleLoseEntity`,
  `killAllMortals`, `markForgotten`, `keepIn`/`keepInNew`, `quickCreate`,
  `markStep` and the roll; throttled to one per name per 150 ms.
- **Night ambience** (Settings, `settings.ambient`, off by default) —
  synthesised in WebAudio, no files: looped brown-noise wind with a slow LFO
  plus random filtered candle crackles (`buildAmbient`). `syncAmbient` fades
  it in/out from `ambientWanted()` (option on, not muted, page visible) and
  suspends the context once silent; a saved “on” waits for the first
  `pointerdown` (autoplay rules).
- `showTab('diary')` is kept for old calls: it opens Vampire and scrolls to
  `#diarySection`.

The numbered notes below describe the underlying engine; where they mention
the old Play/Character/Diary/Journal tabs, read Night/Vampire/Vampire/Chronicle.

1. **Setup wizard = a deck of cards** (`#setupWizard`): one question per card,
   17 cards in the rulebook's order — name; 3 Skills; 3 Resources; 3 mortal
   Characters; Memory 1 (life) and Memories 2–4 (each ties two traits);
   the Immortal who turned you; its Mark; Memory 5 (the turning) — then a
   **review** card (`renderWizReview`: seal + name, chip rows per group, the
   five Memories; tap any row to jump back to that card) whose Next reads
   **Begin** → `finishSetup`. `wizGoto(i)` shows a card, draws the chapter
   strip (`WIZ_CHAPTERS` icons) and auto-fills its ideas once
   (`wizSuggest`): trait cards get three `.sug-card`s from the locked setting
   pack (excluding values already used; the sire card gets pack names +
   “, an ancient immortal”) — tapping one fills the field and advances
   (`wizPick(btn, id, true)`); Memory cards get two sentence starters
   (`memoryTemplates[tpl]` + `TYOV.fillTemplate` over `currentSetupTraits`,
   with the sire only on the turning card), two title chips, and for the
   combining cards a collapsed “Weave in one of your traits” row
   (`wizWeave` inserts at the caret). “Other ideas” re-rolls. `wizNext`
   requires every field on the card (`wizValid`), `wizValidateAll` jumps to
   the first empty card before Begin; Enter moves field → field → next card.
   Fields keep their ids (`setupName`, `setupSkill1`…), so `finishSetup`,
   `surpriseMe` (fills blanks, then jumps to the review card) and
   `currentSetupTraits` are unchanged. On touch screens the first field is
   not auto-focused, so the keyboard doesn't hide the idea cards. Setting
   packs: the first helper locks one pack (`activeSettingPack`, cleared by
   `resetSettingPack` when the wizard opens); `packEntryFor` maps a field's
   text back to its tagged pool entry; `rotateTraits` spreads Surprise me's
   combining Memories across traits. `finishSetup` seeds name, 3 Skills,
   3 Resources, 3 Mortal Characters, the **Immortal sire**, a Mark and **five
   Memories each seeded with one Experience**.
2. **Roll** (`rollAndMove`): snapshots undo, archives the journal entry, rolls via
   `TYOV.rollDice` (d10−d6; d6−d10 if "Rev. Time"; two d10s if "Multi"),
   **clears the one-shot Rev. Time**, plays a brief dice animation (`animateDice`
   → `#diceAnim`: SVG dice from `dieFace` — the d10 as a kite face, the d6 as a
   pipped bone cube, two d10s in group play; the tumble is skipped under
   reduced motion), advances `currentPrompt` (through `TYOV.nextOpenPrompt`, so a used-up Prompt passes to the next), picks tier a/b/c from
   visit count, updates the tier/visit badge (`updatePromptMeta`), ticks the
   old-age/backup nudge counters, logs history, checks triggers/game-over.
3. **Navigation**: `jumpToPrompt`, `stepBackOnePrompt` (manual back-one; formerly
   "Accursed Strings"), `advanceToNextPrompt` (offered once all three tiers are
   answered), `undoLastRoll` (multi-level, full-state).
4. **Guided prompt actions** (`promptCheckSkill`/`promptLoseResource`/
   `promptKillCharacter`): open a **hovering picker popover** (`showTraitPicker`→
   `traitPickerHTML`/`traitPickerRow`, anchored under the button by
   `positionTraitPicker`, centered on ≤520px screens) listing the relevant traits.
   Each row (`pickTrait`) toggles state live — check/un-check a Skill (via
   `setSkillChecked`), lose/restore a Resource, or kill/revive a Character
   (both via `toggleLoseEntity`, Diary-aware) — so you can also **un-select** a
   mistoggle. The **Kill-a-Character** picker (kind `characters`) lists **all**
   Characters (mortals first, each tagged Mortal/Immortal via `traitPickerRow`'s
   `tag`), since most kill prompts say "kill a Character" (Immortals included) and
   only a few specify a mortal; it also offers a `+ New mortal Character` row
   (`createMortalFromPicker`) for the rules' "create a mortal if none are
   available". Check/Lose follow the rules substitution ladder via
   `TYOV.resolveTraitAction` (when `TYOV.ladderApplies`) — check↔lose (a pick in the swapped picker ticks the step that was asked for: `ladderFor`, set after `showTraitPicker`, cleared by `closeTraitPicker`), and when neither is possible
   `offerGameOver`→`declareGameOver` (Kill-a-Character is outside that ladder).
   The buttons are equal-width across two rows (`.prompt-action-btns`); the
   second row is **quick-create** (`quickCreate`) for `+ Skill`/`+ Resource`/
   `+ Character`/`+ Mark`, which adds the trait in place and focuses it in the
   Play recap (120 of the 222 prompt entries say "create/gain" one). The picker
   closes on outside-click, Esc, or tab-switch (`closeTraitPicker`; the open
   popover is tracked in `openTraitPicker`).
   **Prompt ↔ controls linking** (`updatePromptSuggestions`, run from
   `updatePromptMeta` and `checkGameOver`): `TYOV.promptActions` reads the
   current Prompt and every control tagged `data-suggest="<action>"` — on the
   Play tab *and* the Character tab — gets a gold `.is-suggested` ring
   (`aria-describedby="suggestNote"`). Rare actions live in `#promptExtras` and
   only appear when asked for (`data-extra`): **Lose a Skill** / **Lose a Mark**
   (`promptLoseSkill`/`promptLoseMark` → picker kinds `loseskills`/`losemarks`,
   toggling `.lost`; on “lose an unchecked Skill” the Skill picker hides checked Skills) and **Pass a Century** (`killAllMortals`). Guided only —
   nothing changes until the player taps. `quickCreate('characters')` starts
   the Character as an Immortal when the Prompt says "create … immortal".
   `checkSurvivalState()`
   warns when no Skill can be checked (unchecked and not lost) and no Resource
   is left — the same test as the substitution ladder; `checkGameOver()` sets `gameOver` on
   prompts 72–80 (each a "the game is over" prompt) and disables the roll button.
5. **Traits**: add/lose (strikethrough = "graveyard") Skills, Resources,
   Characters (Mortal/Immortal + Doom Dots, tooltip = Prompt-98 lifespan halving),
   Marks. Each list renderer (`renderSkills`/`renderResources`/
   `renderCharacters`/`renderMarks`) ends by refreshing the Play recap, so no
   code path can leave it stale; checking a Skill re-runs the survival check and
   any Character change re-runs the old-age nudge. Lost rows carry `data-stamp` (`LOST`, or `DEAD` for Characters) which
   CSS draws as a worn red-ink stamp. Character rows (`renderCharacters`) show a
   **monogram wax seal** (`sigilHtml` → `TYOV.monogram`; red wax for mortals,
   hue-shifted per person via `--wax-shift`; black wax + gold rim for
   immortals), a **Mortal/Immortal toggle chip** (calls `setCharacterType`
   with the other type), and doom as solid pips. Every structural mutation calls `pushUndo()` first. A periodic old-age
   **nudge** suggests striking mortals; "Pass a Century" (`killAllMortals`) and
   `loseMemorySlot` **confirm** first.
6. **Memories & Diary**: cards with Theme + **flexible Experience rows**
   (`addExperience`/`removeExperience`, each row has a `×`, `+ Experience` up to
   the cap). The state is picked with **wax-seal chips** (`.seal-chip`,
   `role="radio"`; `changeMemoryState` ignores a tap on the active one), and
   Move to Diary / Delete live in a **`⋯` overflow menu** (`toggleMemMenu`/
   `closeMemMenus`; closes on outside click and Esc). The Diary tab panel is
   drawn as a bound book (leather spine, gold bands, brass clasp — CSS only).
   States: normal / starred (excluded from active count) / hazy
   (verbs+adjectives only) / vast (up to 5 experiences) / primal (feelings clause
   only) — each shows a writing reminder. The **Diary is an auto-managed Resource**
   (`ensureDiaryResource`, `isDiary` flag): holds ≤4 Memories, its Memories are
   **frozen** (read-only Experiences, no add/remove), and losing the Diary
   Resource strikes out (`lost`) its Memories. No Diary-expand or "2nd Season".
   "Frozen" means **no new Experiences** (no add/remove rows); the existing
   Theme/Experience text stays **editable**, because Prompts such as 39a/39b
   alter Diary entries directly — a `.mem-hint` says to edit only when told.
   The Memory-ops **Skill from a Memory** mode has an "Also strike out that
   Memory (convert it)" box, pre-ticked when the Prompt says "convert a
   Memory" (8b); the strike and the new Skill are one undo step.
7. **Journal & the core loop**: per-prompt text is archived into
   `journalHistory` (tagged `<prompt><tier>`) on the next roll/jump — and, since
   the roll button is disabled once the game ends, also by `declareGameOver` and
   `checkGameOver` so the final entry can never be lost. **Save entry to
   Chronicle** (`saveEntryNow`) archives on demand. **📓 File as an Experience**
   (`fileExperience` → `memoryPickerHTML`/`pickMemoryForExperience`) files the
   answer into one of your Memories — the rules' actual loop — via the same
   popover, listing each Memory with its used/cap count (full ones disabled) plus
   `createMemoryWithExperience` for a new one. At the cap,
   `offerMemorySlotRelief` names the Diary-or-forget choice and routes there
   instead of dead-ending on a toast; `activeMemoryCount` ignores starred/lost
   Memories. A `#startNote` first-turn hint shows until the first roll, and a
   collapsible **`#playRecap`** (`renderPlayRecap`/`recapGroup`/`syncTraitLists`)
   keeps editable Skills/Resources/Characters/Marks beside the Prompt so
   answering needs no tab switch. The **Journal tab** (`renderJournalTab` → `#journalTabContent.chronicle-page`)
   renders the chronicle as a book page — Prompt rubrics, a drop cap per entry,
   `ORNAMENT` fleurons between sections — with one **Export ▾** menu
   (`toggleExportMenu`/`closeExportMenu`: .txt / .md / Print); `exportJournal` downloads `.txt` (both skip
   struck-out Memories). `parseMarkdown` supports `*italics*`/`**bold**` and
   **escapes first**.
   **Tabs** (`showTab`, `TABS` array, persisted in `state.activeTab`): Play (dice/
   prompt/response/history/triggers) · Character (traits + Memories) · Diary ·
   Journal · Settings (theme/font/mute + backup/restore/wipe). On `≤680px` the tab
   bar becomes a fixed bottom bar (icon over label); toasts and the oracle
   sheet sit above it (`--nav-h`). Home-indicator clearance is `--safe-b`
   (`env(safe-area-inset-bottom) − 16px`, ~18px on iPhones — the full 34px
   floated the icons far above the edge). The bar is solid `--surface` and its
   `::after` extends that colour 120px below it, because some iOS versions give
   a home-screen app a layout viewport shorter than the screen, which left the
   page showing under a `bottom: 0` bar. Every tab button keeps a 2px top
   border (gold when active) — the mobile `.tab-btn.active` rule must use the
   full `border-top` shorthand, or the desktop `border-top: none` wins and the
   active icon/label jumps 2px on each switch. `showTab` keeps a per-tab
   scroll position (`tabScroll`, session only) and restores it on switch
   instead of scrolling to the top. Same-tab calls (load, undo, re-render)
   don't touch the scroll.
   **Phone app shell** (`@media screen and (max-width: 680px)`): `html` is
   `overflow: hidden` and the **body is the scroll container** (`height:
   100dvh; overflow-y: auto; position: relative`). The document never
   scrolls, so the browser's address bar never collapses/expands — that
   viewport resize is what made the fixed bottom bar jump when moving from a
   scrolled tab to a short one. `position: relative` keeps absolutely-placed
   descendants inside the body scroller (otherwise they stretched the
   document and made it scrollable again). Always read/write page scroll via
   `getPageScroll`/`setPageScroll` (`pageScroller()` picks body or document);
   don't use `window.scrollTo`/`scrollY`.
   Sticky things inside the body scroller measure `bottom` from inside its
   padding, which already clears the tab bar: the Night's `.next-btn` uses
   `bottom: 8px` (adding `--nav-h` again floated it a bar too high and hid the
   last step card).
   The phone body padding must keep `env(safe-area-inset-*)` (a plain `12px`
   once put the header under the iOS status bar). The `.app-header` is
   **sticky on phones**: `top` and `margin-top` are both
   `-(12px + safe-top)` because sticky offsets count from inside the body
   scroller's padding; its `::before` paints a solid `--bg` strip edge to edge
   (a pseudo-element, not `clip-path`, so the `⋯` menu isn't clipped), so
   scrolled content never runs under the clock and the name stays visible.
   In the light theme an `::after` keeps just the safe-area-top strip dark
   (`--ink`), since iOS draws the clock/battery in white. Pickers call `scrollIntoView
   ({block:'nearest'})` on open so low ones don't open off-screen. The `#promptBanner`
   (`updatePromptBanner`) shows the current prompt on non-Play tabs and jumps back
   to Play when tapped.
   **Meaning spark** (`sparkInto(id, fieldIds?)`): a 🎲 button on setup memory
   steps and each Character-tab Memory block rolls `rollMeaning` ×3 and shows the
   words beside the field; with `fieldIds` each word is a **tappable chip** that
   inserts via `applySuggestion`. The Play tab's prompt journal has the same
   🎲 spark row (`#sparkJournal`). The floating oracle still inserts at the caret.
   **Play layout (restyle phase 2):** a `.roll-zone` (Roll button, dice, and
   `#progressTrack` — `renderProgressTrack`: visited Prompts as ticks, a gold
   bead for the current one, 72–80 hatched as the end zone), then the
   **`.prompt-card` hero** (`renderPromptSeal` draws the wax-seal number with
   its a/b/c pill; the Prompt text gets an illuminated drop cap), then the coach
   line *below* the card. `.play-side` holds the **Memory candles**
   (`renderCandles`/`candleSvg`, mirrored under the Character-tab Memories
   heading as `#candlesChar`; refreshed by `updateMemoryCount`) and the traits
   recap. On ≥1024px `.play-main` is a two-column grid with that side column
   sticky on the right (and the recap opened by `applyState`).
   **Illustrations & motion (restyle phase 4):** the welcome overlay opens
   with `art-hero`; `#gameOverArt` (`art-grave`) appears in the roll zone once
   the game ends (`updateCoachLine` toggles it with `toggleAttribute`, since an
   `<svg>` has no `.hidden` property; `checkGameOver` re-runs it because
   `gameOver` can flip after the meta pass); an empty Diary shows `art-diary`
   and an empty Journal `art-journal` (`artHtml`). `turnPage` plays a brief
   page-turn on the Prompt card for each new Prompt, panels fade in on tab
   switch, and the Roll button breathes a candle glow (`.is-inviting`) until
   the first roll — all disabled under `prefers-reduced-motion`.
8. **Teaching the game** (players arrive without the rulebook): a first-run
   `#welcomeOverlay` explains what a solo journalling RPG is and how a turn
   works before the wizard opens (`showWelcomeIfFirstRun`/`dismissWelcome`,
   gated by `tyov_welcome_seen`); `#glossaryOverlay` defines all 15 terms
   (`openGlossary`/`closeGlossary`); the header `?` (`openHelpMenu`) and
   Settings reach both. `updateCoachLine` keeps a live "what to do now" line
   under the roll button, `updateTierExplain` glosses the a/b/c badge in plain
   words, and the fiddly navigation controls sit in a collapsed
   `.advanced-bar`. `showConfirm` gained `onCancel` so a prompt can offer two
   real choices.
9. **Nudges & feedback**: `toast()` shows non-blocking messages; `#saveStatus`
   shows autosave state; dismissable banners nudge old-age deaths (`#ageNudge`)
   and periodic backups (`#backupNudge`). Blocking decisions use the in-app modal
   `showConfirm`/`showAlert` (`#appModal`, callback-based, Esc = cancel) instead
   of native `alert()`/`confirm()`.

### Meaning Oracle (floating idea generator)
The **Meaning oracle** item in the `⋯` menu (`#btnOracle`, `aria-expanded` kept in sync) toggles the `#oraclePanel` — a popover under the header on desktop, a sheet above the bottom bar on mobile. (The old floating `#oracleFab` was removed: it covered controls.) `rerollOracle()`
rolls `TYOV.rollMeaning(meaningTable)` three times; `renderOracle()` shows each
word with its d100 roll. `insertOracle()` drops the three words into the text
field you last had focused — a global `focusin` listener records the last
insertable field (`lastActiveField`) so the button taking focus doesn't lose it;
`insertAtCaret()` splices at the caret and fires an `input` event so autosave and
per-field handlers run. Textareas get one word per line; single-line inputs get a
comma separator; with no active field it copies to the clipboard. Not a rule —
purely a brainstorming aid.

### PWA install & self-update
- **Add to Home Screen**: `manifest.json` (PNG icons `any` + `maskable`,
  `standalone`, relative `start_url`/`scope`) plus iOS `apple-touch-icon` and
  `apple-mobile-web-app-*` meta tags in `<head>` make the app installable on
  Android (Chrome install prompt) and iOS (Share → Add to Home Screen).
- **Tap-to-update**: `initServiceWorker()` (in `app.js`, run on `load`) registers
  `./sw.js` and watches for an updated worker. When one finishes installing (and
  a controller already exists), it calls `showUpdateToast()` → the `#updateToast`
  banner. `applyUpdate()` posts `SKIP_WAITING` to the waiting worker; the worker
  activates, `controllerchange` fires, and the page reloads onto the new code.
  For this to trigger on a deploy, the changed build must produce a byte-different
  `sw.js` — i.e. **bump `CACHE_NAME`** (see below).

### Deployment (GitHub Pages)
`.github/workflows/pages.yml` deploys the repo root to GitHub Pages on push to
`main` (running `npm test` first as a gate). Enable it once via
**Settings → Pages → Source: "GitHub Actions"**. The site serves at
`https://<owner>.github.io/<repo>/`; all asset paths are relative so it works
under that subpath. Every asset the SW precaches must stay same-origin/relative.

### Conventions to follow
- **Public functions are global** and called from inline `onclick`/`onchange`.
  If you rename one, update every reference in `index.html` and in the
  template-literal HTML that `render*()` emits.
- **Always escape user text** with `escapeHtml` (or `parseMarkdown`, which
  escapes) before putting it in `innerHTML`. Never interpolate raw user input.
- **Use the design tokens** — no hard-coded hex colours or inline colour
  styles in new markup/CSS. Pick a role token (`--ink-muted`, `--accent`, …);
  if a theme needs a different value, override it under `body.light-mode`.
  Keep text at **≥ 4.5:1** against `--surface` in both themes.
- **Header name**: `syncNameDisplay()` mirrors `#currentName` into the title;
  `editName(open)` toggles the editor (and remembers the name it opened with, `nameAtEdit`); `changeName` (Adopt New Name) archives that old name when a new one was typed over it, else archives the current name and clears the field for typing; `nameKeydown` closes on Enter/Esc
  (`preventDefault`, or Enter re-clicks the just-focused title button).
  `syncThemeColor()` keeps `<meta name="theme-color">` in step with the theme.
- **Tap guard**: `guardTaps(ms)` (app.js) swallows clicks for ~700 ms within 40px of the tap that switched the screen (a capture listener), so deliberate fast taps elsewhere still work; keyboard presses (`ev.detail === 0`) always pass (they have no position, so they were swallowed);
  `openOverlay`/`closeOverlay`, `nextBeat` (each Night beat change), `finishSetup`, the SYMA setup's close, `dismissTour` (the controls slide up into the tip), both Surprise me buttons and opening the ⋯ menu call it. Call it when
  you add another full-screen open/close.
- **Keyboard**: a capture-free `keydown` handler gives `[role=tablist]` ← → and `[role=menu]` ↑ ↓ plus Home / End (the pattern those roles promise); Tab still reaches every control. Controls with an `aria-label` must contain the words they show (voice control): the header name and the Prompt banner carry an `.sr-only` suffix instead of a label, the Vampire tiles have none.
- **Setup drafts**: while either creation deck is open, `saveSetupDraft` (on input/change and each
  card change) stores its fields, card and setting pack under `<slot key>_setup`;
  `loadGame` → `resumeSetupDraft` reopens the deck on an empty slot; `finishSetup` /
  `symaFinishSetup` → `clearSetupDraft`. `symaPersist` never saves a game with no Arcs.
- **Service worker reload**: `controllerchange` reloads only when the page already had a
  controller at load (an update), not on the first install's `clients.claim()`.
- **No native `alert()`/`confirm()`** — use `showAlert`/`showConfirm` (callback
  onConfirm) or `toast()` for non-blocking notices.
- After mutating `state`, call the relevant `render*()` and `persist()`
  (or rely on the global autosave listener for plain text edits).
- **Call `pushUndo()` BEFORE any structural mutation** (add/lose/delete/state
  change, rolls, jumps) so multi-level undo stays complete. Do **not** call it on
  per-keystroke text edits — those flood the stack and are covered by autosave.
- Keep pure, testable logic in `logic.js` and add a test in
  `tests/logic.test.js`. Keep `app.js` for DOM/state wiring.
- No external libraries — keep it dependency-free and vanilla.
- The game data in `data.js` is the canonical TYOV prompt text; edit it only to
  fix transcription errors.

### Bumping the service worker cache
If you change any cached asset (`index.html`, `styles.css`, `logic.js`,
`app.js`, `data.js`, `manifest.json`, `assets/*.wav`, `assets/icon-*.png`), bump
`CACHE_NAME` in `sw.js` (currently `-v88`). Bumping it is also what makes the
deployed `sw.js` byte-different, which is what triggers the tap-to-update toast
for existing installs. The SW also network-first-loads navigations, so updates
generally land on next load even without a bump — but bump for certainty, and
keep the `ASSETS` precache list in sync when you add/remove files.

## The second game: So You’ve Met a Thousand Year Old Vampire

You play a **mortal** whose life the Vampire interrupts. Code: `syma.js`
(UI/state), `logic.js` `TYOV.syma*` (pure rules, tested), `data-syma.js`
(text). `body.game-syma` shows the `.syma-only` blocks and hides the TYOV ones
(`.tyov-only`, and every non-`.syma-only` child of the three panels); the
Vampire tab is relabelled **You**. Cross-file globals are declared in the
`/* global */` headers of `app.js` and `syma.js`.

- **State** (`syma`, saved under the slot key): `game:'syma'`, `currentName`,
  `setting`, `arcs` (`[{ id, exps: [{ id, type, text, struck, night }] }]`),
  `skulls`, `rels` (`[{ id, name, pronouns, desc, kind: mundane|unusual|
  supernatural, skulls, gone, safe }]` — `safe` = 59a's “sent away”: no more Skulls, no Coffin check; `symaSafePick`/`symaSendAway`), `coffin` (the hidden dice — a d10, plus a
  d6 after 83b; a d6 in Victim Speedrun), `coffinD6`, `survived`, `prompt`,
  `visits`, `start` (5, or 1 for “an especially bloody game”), `turn`
  (`{ stage: roll|read|do|write, tier, option, done[], change, type, arc,
  free, strike, destroy, roll }`), `nights` (`[{ prompt, tier, option, text,
  type, arc }]`), `lasting` (rules a Prompt set “for the rest of the game”),
  `proxy` (1b), `destroyed` (set when the Vampire was destroyed instead of a failed Coffin; `symaEndGame` then names it in the end reason), `reminders` (`[{ id, kind, n, text, from, created }]`), `rtn`/`rtnDone`/`rtnRolling`, `ended`, `became`, `opts`
  (`speedrun`, `becomeAfter`, `worm`), `victims`, `players`/`cur` (shared-Vampire play, below), `alts` (Prompt → Appendix I
  number), `nextRoll` (83b), `settings`, `activeTab`. `symaNormalize` repairs
  a loaded save. Own undo stack (`symaPushUndo`/`symaUndo`, the menu's Undo).
- **Setup** (`#symaSetup`, `symaStartSetup`/`symaSetupGo`/`symaSetupNext`/
  `symaFinishSetup`): four Life Experiences, one per Arc (who you are + the
  life you'd have had; a Relationship; hopes and labours + another
  Relationship; what you were doing right before), then **meet the Vampire**
  by Changing one of those Lives into a Secret or Trust (the book's four
  questions rotate in `#symaMeetQ`), then ≥3 Relationships (2 Skulls each),
  then a review card with the optional rules: bloody start, Worm, becoming a
  vampire after N survived checks, Victim Speedrun. You start with 2 Skulls
  and a hidden d10 in the Coffin. Required fields carry `data-req`.
  **Ideas** (`symaRenderIdeas(step)` into each card's `#symaIdeas-<step>`):
  the first card offers the eight settings (`symaPickPack` locks one pack and
  fills the setting), name chips and two opening Lives; later cards offer
  that pack's sentences (`symaUseIdea` fills the field; on the meeting card it
  also sets Secret/Trust and, if none is chosen, Arc IV); the people card
  fills empty rows (`symaFillRels`). `symaPackFill` resolves the tokens.
  **Surprise me** (`symaSurprise`) fills every blank card from one pack and
  opens the review card.
- **Night** (`#symaNight`, `symaRenderNight`): *Roll* (`symaRollNow`: d10−d6
  via `TYOV.rollDice` → `symaNextPrompt`; `nextRoll` handles 83b) → *Read*
  (`symaRenderRead`: vignette, seal, the entry and its two option cards under a `.opt-head` line — “How do you react? Choose one — it decides the Change you make.”;
  “Choose another Prompt” = `symaSwapPrompt`, an Appendix I alternative of the
  same tier) → *Do* (`symaDoSteps` turns `symaEffects` of the entry **and** the
  chosen option — `symaEffectText` — into tappable step cards; ending
  Prompts get End / Return to Normal / Go back to Prompt N) → *Write*
  (`symaRenderWrite`: the Change rule, target-type chips coloured by type,
  the Arcs with only **eligible bottoms** enabled, “write freely (+2
  Skulls)” — the book's penalty — and “choose the other option”;
  `symaKeepWrite` appends, starts a new Arc, or strikes-and-replaces for
  70a). Entries that say “write no response” end at Do.
- **Shared-Vampire play** (the book's multiplayer framework 2; Appendix V):
  You tab → “Add a player” (or Keeper's tools) runs the setup deck in
  `add` mode (`symaStartSetup('add')`: fields cleared, same setting pack,
  ≥0 people, no optional rules, a Cancel link) → `symaFinishAddPlayer`.
  `syma.players` = `[{ id, name, arcs, skulls, survived, victims, became,
  out }]`, `syma.cur` = whose turn. The current player's sheet is mirrored
  at the top level (`currentName`, `arcs`, `skulls`, `survived`, `victims`,
  `became`) so all game code works unchanged; `symaSyncCur` writes it back
  (every save), `symaLoadPlayer(i)` loads one. **Shared**: the Prompt track
  and visits, the Coffin, Relationships (one cast), lasting rules,
  reminders, the Worm, the nights log. After each kept night the turn
  passes (`symaNextPlayer` → `TYOV.symaNextTurn`); a failed Coffin on the
  current player marks them `out` and play goes on until nobody is left.
  `#symaTurn` shows the table on Night; “At the table” (`#symaTable`) on
  You; the Chronicle's Arcs view has a player picker (others' Arcs are
  read-only); nights and the Markdown export name the player.
- **Step cards** (`symaDoSteps`): a conditional Take-a-Skull / Coffin step reads “… — only if <condition>” (`fx.cond`); `symaRelClearPick` empties one Relationship's Skulls (26b); `symaNewRel(kind, doneKey, skulls)` / `symaEditRel(…, skulls)` / `symaSaveRel(…, skulls)` start a new Relationship with the Prompt's Skulls (36a) and say so on the sheet; `createRel2` adds a “Create another Relationship” step.
- **Timed reminders**: when the entry/option has a timed instruction, Do
  offers “Remind me: …” (`symaAddReminders`; `created` = tonight's index).
  `symaReminderActive` decides the nights it shows (`span`: the next n;
  `at`: exactly n Prompts on; `zero`: a night whose roll was 0,
  `turn.zero`); `#symaRemind` lists them above the stages with a dismiss ×;
  `symaExpireReminders` drops spent ones after each night; `story`
  reminders appear in the Tell a Story sheet and clear when its words are
  used. 36c's “Begin counting at Prompt Fifteen…” sets `nextRoll` kind
  `base` (a normal d10−d6 counted from that Prompt).
- **Audit** (all 442 entry/option texts): a Node pass flags any instruction
  sentence the reader doesn't cover, and a browser pass renders Read/Do/Write
  for every one with every bottom type present (no errors, every Write has a
  legal target or “write no response”). Reviewed leftovers are narrative or
  covered by guided steps (e.g. 15b's either/or, 23b's inverted Coffin, 74c's
  “play a Prompt from their earlier life” — the player does it).
- **The Coffin** (`symaOpenCoffin` → `symaRevealCoffin`): choose whose story
  (you, or any Relationship), reveal, compare total to Skulls, reroll hidden.
  A failed check on a Relationship removes them; on you it ends the story
  after you write (or starts a new victim in Speedrun, `symaNewVictim`). If an
  Arc ends in a Trust you may **destroy the Vampire instead** (`symaDestroyInstead`:
  Change that Trust, then Return to Normal). Survived checks count toward
  “become a vampire” (`symaCheckBecome`).
- **Tell a Story** (`symaTellStory`): three cards, each a random Prompt
  vignette + a Meaning-table word, tap to redraw — the stand-in for the book's
  collage pages (not reproducible).
- **Return to Normal** (`symaStartRtn`, stage `rtn`): write a Life under any
  Arc's bottom, then end — or keep rolling, where every Change becomes
  any → Life (`rtnRolling`).
- **You** (`symaRenderYou`): seal, Skulls, the Coffin line, tiles for
  Relationships (`symaEditRel`, ± Skulls, remove from play), Arcs (opens the
  Chronicle), Lasting rules, and the Worm track.
- **Worm designer** (the Worm room, also Keeper's tools → Design the Worm):
  `opts.worm` = `{ len, events[{at,note}], brackets[{start,end,note}],
  times[{at,note}], arrows[{from,to,note}], clitellum{start,end,note}|null }`,
  always stored through `symaWormNormalize`. `symaWormEditorHtml` lists every
  part with Remove (`symaWormRemove`); `symaWormAdd` places an Event, Scene
  bracket, Time jump, Arrow back or the Clitellum (`WORM_KINDS` drives the
  fields, `symaWormKind`); `symaWormSetLen` resizes (never below nights
  played); `symaWormNew('random'|'blank'|null)`. The night's cell notes show
  on Read; the last cell ends the story.
- **Chronicle** (`symaRenderChronicle`): *Arcs* as side-scrolling columns
  (bottom Experience gold-ringed; tap to edit or strike through) and
  *Nights* as the vignette timeline; `symaExportMarkdown`.
- **Keeper's tools** (`.syma-keeper`): go to Prompt, set Skulls, Check the
  Coffin, Tell a Story, Return to Normal, end the story, add/remove the Worm,
  Speedrun, become-a-vampire threshold. **How to play** / the glossary open
  `symaHelp` → `openRules()` (the Rules sheet, `RULES.syma`).
- **Interpretations** (the book is ambiguous; change here if the author
  clarifies): 83b's d10 + d6 are **summed** for a Coffin check; Victim
  Speedrun uses a d6 Death Die and offers a Coffin step every night; the
  Worm's last cell ends the game (the book: a Worm can set a time limit);
  the random one has 24 cells, 2 brackets, 3 time jumps, 3 arrows and a
  clitellum, and any Worm can be redesigned by hand. Not implemented: 28c's
  “play five rounds of Thousand Year Old Vampire” (the app offers the book's
  fallback, a random third-tier Prompt), multiplayer framework 1 (the
  Interlocutor — a person, not software). Shared-Vampire play chooses one
  shared Prompt track and one shared cast of Relationships (the book leaves
  this open).

## Roadmap — rules-fidelity gaps

Tracked differences between this app and *Thousand Year Old Vampire* as written
(rulebook + appendices). Verified against the full source text. Keep this list
live: when you close a gap, move it to **Done**; if you find a new one, add it.
Severity reflects how far the app drifts from the rules-as-written, not effort.

**Design principle:** *Guided* — the app surfaces the correct move and nudges
toward it, but the player can override. (Exception: setup is fully faithful and
required.) Delivery is **phased**; Phases 1–2 and Phase 3's a11y/CI are done —
only save-slots/export (B8/B9) remain.

### Planned / open

- **Appendix One leftovers (player's job)** — Not tracked: 46a/46c's Reputation Resource holding Memories, 75c's book as
  an extra Diary, 47a/47b/71c/74a/74b writing on other pages, 49b tearing pages, 65b/66b's
  descendant rolls.

*(No rules-fidelity gaps outstanding. The UI restyle below is tracked here
until it lands.)*

**UI restyle — "gothic manuscript" (complete; all four phases in Done)**
- ~~Phase 1~~ done: tokens, fonts, both themes, header, nav, oracle, contrast.
- ~~Phase 2~~ done: hero Prompt card, SVG dice, 1–80 track, candles,
  two-column Play, tidy action grid.
- ~~Phase 3~~ done: seal chips + `⋯` menu, sigils, type chip, doom pips,
  LOST/DEAD stamps, bound-book Diary, inline styles → classes.
- ~~Phase 4~~ done: line-art illustrations, book-page Journal + Export ▾,
  page-turn, tab fade, Roll glow, gold-framed modals.

### Scoping decisions (not bugs)

- `data.js` is the **Standard Prompt Database (1–80)**; Appendix One lives in
  `data-alt.js` and is only used when the player swaps a Prompt.
- Prompts **72–80** are each single-entry "The game is over" Prompts, so
  `checkGameOver()` disabling the roll across that range is **faithful**.

### Done

**Play bots 1.7.0** (every check turned on) — functionality (explore: 34 screens, no page errors or dead ends; health: old saves, an update mid-game, 20 sessions, speed and offline, all clean; first save `bots/saves/v2.0.0*.json`), rules (31-rule table from both rulebooks, cited by chapter — the text editions have no page numbers; dice fairness for d10−d6, group 2d10−d6 and So You've Met; 22 worked examples and edge values; random vampires and mortals; all 10 planted number changes caught; no rules mismatch found), UI (35 screens × light/dark × phone/desktop = 140 approved pictures in `bots/approved/ui/`), UX (23 personas, learning curve, interruptions, keyboard, voice, rulebook words). App fixes, each approved by the owner: at 200% text the bottom-bar label, Night beat labels, Vampire / You tiles and setup review chips no longer run out of their boxes; the parchment theme's black-wax seals got readable initials; the So You've Met Chronicle bar wraps at 320px; the glossary and Rules say “check” a Skill, as the book does (never “tick”); keyboard presses pass the ghost-tap guard (a keyboard player couldn't start a game); arrow keys in the tab bar and menus; control names contain their visible words; the Prompt banner's hover keeps 4.5:1. A double tap on Continue / Keep it no longer lands on the next beat (it filed the answer into the Memory under the finger): `nextBeat` calls `guardTaps`. Accepted: the setup decks' sticky Back/Next overlap (by design). Known: toggling group play and rolling within 0.3 s, then undoing, also undoes the toggle (settings reach the undo snapshot through the debounced autosave).

**Second narrated So You've Met game** (74 nights, Edo 1803, ended by destroying the Vampire) —
on phones the sticky Write/Next button sat a nav-bar too high (the body scroller's bottom padding already clears the bar, and Chromium measures sticky `bottom` inside it), hiding the last step card for good; now `bottom: 8px`. 54a/56a's “X to Y or A to B” offered one merged Change; now two. 25b's five Skulls (next Prompt) and 75b's correspondent (“at that time”) are no longer offered at once; 36a's six Skulls go to the new Relationship (they were a separate step listed before it); 26b's “Remove all Skulls from that Relationship” is a step; conditional steps say “— only if …” (20a, 54a, 72a…); 73c's “introduces … Relationship” creates one; 63c's Arc rule is a lasting rule. 73c's text, cut off mid-word in the source, was then restored from the printed book (“…create a Relationship entry for it.”), with a second Create step for the device.

**Narrated game fixes** — So You've Met: 66c's “will perish within three Prompts” is now a three-Prompt reminder; destroying the Vampire is named in the ending and the book's last page (`syma.destroyed`). 66c's text breaks off mid-sentence in the source (“…and your life”); it now ends with a bracketed guess marked as the app's; 59a option 1's send-away is now a step: that Relationship is marked “safe away”, gains no more Skulls (+ disabled, skipped by “each Relationship”) and drops out of the Coffin's list.  So You've Met 29b's “Change a Truth or a Secret into a Strength” dropped the Truth (the book's slip for Trust), so a Trust couldn't be Changed; it now reads as Trust. 22b's entry was a copy of 22a option 2 in the plaintext; restored from the printed book. Take a new name: typing over the selected name and tapping Adopt New Name archived the *new* name and cleared the field (the old name was lost); now the old name goes to the past names and the new one stays. “Lose an unchecked Skill” (37a, 66a): the Lose-a-Skill picker lists only unchecked Skills (and lost ones, to restore), and says when there are none.

**Playthrough regression in CI** — `npm run playthrough` plays 3 full games of each game on every push. First catch: on a phone the sticky Write → covered SYMA's ending buttons (End the game / Return to Normal); it no longer sticks while they show (`.next-btn.no-stick`).

**Playthrough fixes** (15 full TYOV games + 4 So You've Met games driven through the UI) — “Create a Skill based on a Memory” (2b, 13b, 20a, 21b, 23a, 55a, 63b, 71a) offered a Memory step whose first tap forgot a Memory; now it's only Gain a Skill. A substituted pick (no Skill to check → lose a Resource, or the reverse) now ticks the step. “Uncheck a Skill” (30c) and regain-only Resource steps (58a; 14a/44c's reclaim) no longer go down the substitution ladder. So You've Met: “Create an unusual Relationship” (was “a unusual”). 26a with no living mortal now offers “+ New immortal Character”. Seen and kept: a new Memory opens on the Vampire tab to be named; declining the game-over offer lets play go on (Guided).

**Switch game** — ⋯ → Switch to the other game: opens your latest chronicle of it, or starts one in a new slot; each game keeps its own save.

**Rules sheet** — ⋯ → Rules: the full rules of each game in the app's own words, one section per topic (How to play is only a short intro).

**UX bot fixes** (first `bots:ux:all` review, owner chose “fix real ones, accept the rest”) —
a tap guard after any screen opens or closes (double taps no longer fall through to the game
chooser or the nav), setup drafts survive a reload in both creation decks (and a half-made So
You've Met game is no longer autosaved as an empty game), Back/Next stick to the bottom of both
decks, the first visit no longer reloads itself, ≥ 4.5:1 text (chooser names, Secret/Trust tags,
the Prompt banner, “none”, light-theme gold), 44px tap targets, `<main>`/`h1`, Skull counts as
`role="img"`, a keyboard-scrollable welcome. Design choices accepted in the adapter's `accept`.

**Appendix One ending E** — the “second season”: three more permanent Memory slots, two Skills, Resources and mortal Characters, then the same vampire carries on from Prompt 0 with used Prompts staying used.

**Appendix One lasting rules** — 77a's time running backwards while its Mark lasts, 55c's d10 + d6 next roll (both named above the Roll button) and 134a's Experience kept forever (into the Boxed Experience).

**Appendix One step audit** — all 261 alternative entries and the 5 starts checked against their step cards; 42 corrected in `ALT_FIXES` (e.g. 37b lose/change a Mark, 38a mortal → immortal + strike all mortals, 46b no Experience, 48a/55c/70c/78a/88a kills, 51a/51c/69c hazy/vast/primal, 65b/66b strike the child, 106b three Skills, start D cross off all mortals).

**Appendix One alternatives** — Read offers “Choose an alternative Prompt”: any of the 136 contributed alternatives in place of the book's Prompt (its later entries follow later visits), the five alternate starts on the first Prompt, and the alternate endings A–E on 72–80 (E: see below); swaps persist, are undoable and are labelled in the Chronicle, book and exports.

**Rulebook check** — data.js verified against the full rulebook text: all 222 entries match word for word. Fixed: landing on a Prompt whose entries are all used now moves on to the next Prompt automatically, as the rules say (was a placeholder + offer). Confirmed faithful: first roll counts from Prompt 1 (Appendix Six example), group play's 2d10 and shared entries (Appendix Five).

**Keepsake book** — a printable book of the chronicle for both games (cover, contents, nights with drawings, traits/Arcs, an ending page); print or save as PDF.

**TYOV full-Prompt audit** — all 222 entries checked against the steps offered: ~60 fixed (e.g. 1b/4c/26a convert a mortal to immortal, 3c Character→Resource, 7b/32b create mortals, 8c and seven others “new name”, 13a/14b/31b/42b/46b/50a/55a/67a missed Skills/Resources, 15c/53c Marks, 17a/17c/23c/27c/36b kills, 23b/46c/15c Resource losses, 52a gain a Memory slot, 48c abandon this Earth → Prompt 10, Memory rewrites 11c/24b/29b/33b/39a–c/43b/51a/54b/67b/70b, trait rewrites 2c/11b/37c/62a, “no Experience” on 24b/37a/43b/54b, Diary keep on 43c; false steps removed: kill on 1c/10a/48a, Memory strike on 39a/51a). Then the leftovers: 51c un-aging mortals and 10b's “lose this item first” artifact are tracked (badges, sheet toggles, picker order). At game over, holding that artifact offers “Rewrite the ending” (shown on the book's last page). Still the player's job: 39c (a sheet from an earlier game).

**Second game: So You’ve Met a Thousand Year Old Vampire** — a game chooser
for new chronicles; card-deck setup (four Lives, meeting the Vampire,
Relationships, optional rules); the Night as Roll · Read · Do · Write with
option cards, effect steps and the bottom-of-Arc Change rule; Skulls, the
hidden Coffin, proxy checks, destroying the Vampire; Tell a Story oracle;
Return to Normal; Appendix I alternatives; Worm; becoming a vampire; Victim
Speedrun; You sheet, Arcs/Nights Chronicle, Markdown export. Prompt 25b
option 1 restored from the printed book; timed reminders for “next
Prompt(s)” instructions. Then: a Worm
designer (events, scenes, time jumps, arrows back, clitellum, length), and
setup ideas from eight original setting packs with Surprise me, and
shared-Vampire multiplayer (turns on one device, own Arcs and Skulls, one
Prompt track, one cast). Full-game audit: 13 misreads fixed. All 95 Prompts
and 341 alternatives parsed and tested.

**Portrait, card-deck setup, timeline** — the Vampire tab became one
screen (seal, candles, six icon tiles) with a room per group and the people
drawn as a constellation; setup became 17 one-question cards with tappable
ideas and a review card; the Chronicle became a timeline of wax seals; the
Write beat always shows its Prompt; emoji replaced by drawn icons; every
Prompt card carries one of 15 line-art vignettes matched to its story
(also shown on the Chronicle timeline); the Night sky ages across four
eras; sound cues and vibration mark checks, losses, forgetting and keeping; the
welcome cards no longer drop rapid taps. Rules unchanged (same creation
order and required fields).

**“One night at a time” ritual redesign** — 5 tabs → 3 (Night / Vampire /
Chronicle); the Play screen became a five-beat ritual (Roll · Read · Do ·
Write · Keep) showing one thing at a time; Prompt bookkeeping became tappable
step cards; filing the answer into a Memory is now its own beat with the
5-Memory forced-forgetting built in; traits and Memories became cards/vessels
with edit sheets; header reduced to name + `⋯` menu; rare rules moved to
Keeper’s tools; help text behind ⓘ; 4-card welcome; one-question wizard.
The Keep beat has no skip — every answer must become an Experience. Then:
step tips, swipe between beats, dawn animation, compact one-page night,
and a side-by-side Prompt + page on desktop. Then: the final Prompt runs
through the ritual, quieter nudges, Memory fading visuals, night ambience.
Then: Do (losses) before Write, a new Gain beat (creations) after it.
Conditional “create a mortal if none are available” no longer adds a Gain
card when the Prompt's kill step already covers it.
Rules unchanged: setup still required, substitution ladder, Diary cap and
loss, game over 72–80, nothing automatic.

**Cross-tab linking + rules audit** — Prompts now point at the controls
they need on every tab (`promptActions` → `updatePromptSuggestions`), with
on-demand Lose a Skill / Lose a Mark / Pass a Century buttons. Rules fixes:
the survival warning ignored that checked Skills can't be checked; Diary
entries were read-only although Prompts 39a/39b edit them; "convert a Memory
to a Skill" didn't strike the Memory; immortal-creating Prompts produced a
Mortal; the Play recap went stale after checking a Skill, killing all
mortals or changing a Character's type; convert and quick-create each left a
dead extra undo step.

**UI restyle Phase 4** — Line-art SVG illustrations (welcome hero: spire,
bare tree, crescent moon, bat; game-over tombstone with a smoking candle; empty
Diary and Journal vignettes). The Journal is a book page with Prompt rubrics,
drop caps, ornamental fleurons and a single Export ▾ menu. Page-turn on each
new Prompt, tab fade, Roll candle-glow before the first roll, gold-framed
modals. Fixed: the disabled Roll button kept its red gradient at game over;
the welcome's sticky buttons were clipped on phones; the header printed.

**UI restyle Phase 3** — Memory cards: wax-seal state chips replace the
oversized `<select>`, Move to Diary/Delete moved into a `⋯` menu, Theme set in
Cinzel. Characters: monogram wax-seal sigils, a Mortal/Immortal toggle chip in
place of a full-width `<select>`, solid doom pips. Lost traits get a worn
LOST/DEAD ink stamp. The Diary is drawn as a bound book. Inline `style=`
attributes cut from 71 to 9 (the remaining ones are JS-toggled `display`).

**UI restyle Phase 2** — Play rebuilt around the Prompt: wax-seal number +
a/b/c pill, drop cap, coach line moved under the card (it said "above" while
sitting above), SVG d10/d6 with tumble, 1–80 progress track, 5 Memory-slot
candles with flicker (lit = used, missing = slot lost), sticky side column on
desktop, action buttons in a grid that wraps cleanly instead of truncating.

**UI restyle Phase 1** — design tokens + two themes (candlelit dark, parchment
light), self-hosted Cinzel/EB Garamond, SVG icon sprite, compact header with the
name as the title, mobile bottom tab bar, oracle moved into the header, all
measured text ≥ 4.5:1 in both themes, inline colour styles → classes.

**Phase 3 — saves / export**
- **B8** Multiple save slots: `tyov_slots` index + `tyov_active_slot`, with
  `saveKeyFor`/`historyKeyFor` repointing `SAVE_KEY`/`HISTORY_KEY` per slot
  (`ensureSlotIndex` bootstraps a pre-slots save as slot one, keeping the
  original `tyov_save` key). Chooser in Settings (`renderSlots`,
  `switchSlot`/`newSlot`/`renameSlot`/`deleteSlot`); slot labels track the
  vampire's name via `touchActiveSlot`.
- **B9** `exportJournalMarkdown` (headings, boxed-experience blockquote,
  per-Prompt sections, Memories, and a Traits appendix with `[x]` checked
  Skills and `~~struck~~` lost traits) plus `printChronicle` and a
  print-friendly `@media print` stylesheet.

**Solo-flow audit fixes**
- Guided **Memory operations** (`promptMemoryOps` → `memoryOpsHTML`/
  `pickMemoryOp`): strike out / restore any Memory (Diary included), make a
  Skill from a Memory, and lose a Memory slot — covering the 28 Prompt entries
  that manipulate Memories.

**Phase 3 — accessibility + CI**
- **B10** Screen-reader live region (`#srAnnounce`/`announce()`) for roll/jump/
  step/advance/game-over; modal focus trap (`focusablesIn`/`openModalEl` + Tab
  handler) with Esc closing dismissable overlays and focus moved in on open;
  `role="dialog"`/`aria-modal` on the wizard & journal modals; `.sr-only`; the
  noisy `#saveStatus`/`#tierBadge` live regions were made visual-only.
- **C1** `genId`/`defaultState`/`normMem`/`normalizeState` moved to `logic.js`
  and unit-tested (18 tests total). (v1 `migrateV1` stays in `app.js` — it needs
  `DOMParser`, untestable in Node without jsdom.)
- **C2** `.github/workflows/ci.yml` runs `npm ci` → `npm test` → `npm run lint`
  on push/PR. `package-lock.json` committed; `node_modules/` git-ignored.

**Phase 2 — UX polish** (complete)
- **B2** Responsive/mobile layout pass — verified in a real 390px viewport
  (headless Chromium via an iframe; note `--window-size` alone does **not** set
  `innerWidth`, so measure inside a sized iframe or via `getBoundingClientRect`).
- **B3** In-app `showConfirm`/`showAlert` modal (`#appModal`) replacing every
  native `alert()`/`confirm()`; non-critical notices became `toast()`s.
- **B7** Flexible Experience rows (compact `experiences[]`, `addExperience`/
  `removeExperience`, `×` per row + `+ Experience`, capped at 3 / 5 when Vast).
- **B11** Dice-roll animation (`animateDice` → `#diceAnim`), with
  `prefers-reduced-motion` respected.

**Phase 1 — rules fidelity + audio + data safety** (this commit)
- **A1** Setup wizard rebuilt (8 steps, required): 5 seeded Memories + Immortal sire.
- **A2/A3** Guided `promptCheckSkill`/`promptLoseResource` substitution ladder
  (`resolveTraitAction`) with game-over-on-exhaustion offer.
- **A4** Rev. Time is now a one-shot (auto-clears after a roll).
- **A5** "Strings (-1)" relabeled to a neutral "Step Back" (`stepBackOnePrompt`).
- **A6** Faithful Diary: frozen Experiences, auto Diary Resource (`isDiary`),
  4-cap, and lose-Resource-strikes-Memories.
- **A7** Removed the unfounded "2nd Season" (and the Diary "Expand Limit"). A second season now exists only through Appendix One's ending E (see above).
- **A8/A12** Doom-dots tooltip (Prompt-98 lifespan) + periodic old-age nudge.
- **A9** Auto-advance offer once all three tiers are answered.
- **A10** Optional-end note on Prompt 69c.
- **A11** Hazy/Primal/Vast/Starred writing reminders; **B6** tier + visit badge.
- **B1** Bundled local `assets/*.wav` audio, precached in the SW.
- **B4** Autosave `#saveStatus` indicator; **B12** periodic backup nudge.
- **C4** Rolling `tyov_save_history` snapshots + corrupt-save recovery.
- **B5** Undo extended to full-state (covers trait/memory edits too).

## Keeping this file up to date

This is a hard requirement of working in this repo:

1. **Merge the latest `main`** into your working branch before you start.
2. Make your code change.
3. Update the affected section(s) above (file map, state shape, save format,
   flow, conventions).
4. Update the [Roadmap](#roadmap--rules-fidelity-gaps): move any gap you closed
   to **Done**, and add any new gap you introduced or discovered.
5. If you changed cached assets, bump `CACHE_NAME` and update `ASSETS` in `sw.js`.
6. Add/adjust tests in `tests/` for any logic change.
7. Commit the code and the `CLAUDE.md` update **together**.
8. **Merge `main` again and push** so the branch never drifts from `main`.

If a change makes any statement here false, fix the statement.
