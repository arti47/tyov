/* tyov-companion flows — how a bot does each thing in this app. The app has no data-bot tags (the
   owner chose to keep it untouched), so every name goes through index.js's screenMap ({ css } on the
   app's own ids). Reads come from what the page shows (text, aria labels, data-stage), never from the
   app's state object or functions. */
const wait = (ctx, ms = 120) => ctx.page.waitForTimeout(ms);

// ---- reading the screen -------------------------------------------------------------------------
// One page function that reads what a player of either game can see right now.
const READ = () => {
  const vis = (e) => !!e && e.getClientRects().length > 0 && !e.closest("[hidden]");
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];
  const txt = (s) => ((q(s) || {}).textContent || "").replace(/\s+/g, " ").trim();
  const game = document.body.classList.contains("game-syma") ? "syma" : "tyov";
  const dice = (box) => qa(box + " svg[aria-label]").map((s) => {
    const m = /(d10|d6): (\d+)/.exec(s.getAttribute("aria-label")); return m ? { die: m[1], v: +m[2] } : null;
  }).filter(Boolean);
  const pr = /Prompt (\d+)([abc])/.exec(txt("#promptResult"));
  const vessels = (box) => qa(box + " .vessel").map((v) => {
    const m = /(\d+) of (\d+)/.exec((v.querySelector(".v-dots") || {}).getAttribute ? v.querySelector(".v-dots").getAttribute("aria-label") : "") || [];
    const st = (/\bv-(normal|starred|hazy|vast|primal)\b/.exec(v.className) || [])[1] || "normal";
    return { lost: v.classList.contains("is-lost"), filled: +m[1] || 0, cap: +m[2] || 0, state: st };
  });
  const cards = (id) => qa("#" + id + " .t-card").map((c) => ({
    lost: c.classList.contains("strikethrough"), checked: c.classList.contains("is-checked"),
    type: ((c.querySelector(".t-badge.t-mortal, .t-badge.t-immortal") || {}).textContent || "").trim(),
    diary: !!c.querySelector("use[href='#i-diary']"),
  }));
  return {
    game,
    gamePick: vis(q("#gamePick")), wizard: vis(q("#setupWizard")), symaSetup: vis(q("#symaSetup")),
    welcome: vis(q("#welcomeOverlay")),
    stage: game === "syma" ? ((q("#symaNight") || {}).dataset || {}).stage : ((q("#night") || {}).dataset || {}).stage,
    prompt: pr ? +pr[1] : 0, tier: pr ? pr[2] : "", promptText: txt("#promptTextDisplay"),
    dice: dice("#diceAnim"), symaDice: dice("#symaDice"),
    rollShown: vis(q("#btnRoll")), over: vis(q("#endActions")),
    memories: vessels("#memoriesContainer"), diary: vessels("#diaryContainer"),
    skills: cards("skillsList"), resources: cards("resourcesList"), characters: cards("charactersList"), marks: cards("marksList"),
    candles: qa("#candlesChar svg, #candlesChar .candle").length,
    symaSeal: txt("#symaSeal"), symaRollLine: txt("#symaRollLine"), symaSkulls: txt("#symaYouSkulls, .skull-count"),
  };
};
const look = (ctx) => ctx.page.evaluate(READ);

// ---- small helpers ------------------------------------------------------------------------------
async function visible(page, sel) {
  const l = page.locator(sel);
  const n = await l.count().catch(() => 0);
  for (let i = 0; i < n; i++) if (await l.nth(i).isVisible().catch(() => false)) return l.nth(i);
  return null;
}
async function click(ctx, bot, sel, what) {
  const l = await visible(ctx.page, sel);
  if (!l) return false;
  try { await l.click({ timeout: 4000 }); }
  catch (e) {
    await ctx.find("stall", `${what} can't be tapped`, /intercepts pointer events/.test(e.message) ? "another control covers it" : e.message.split("\n")[0], bot);
    return false;
  }
  await wait(ctx, 160);
  return true;
}
// Tap a control the game needs, as a person does (a real, positioned tap: the app's ghost-tap
// guard drops position-less synthetic clicks for 0.7 s after a screen changes). Missing = a stall.
async function need(ctx, bot, name, why) {
  const sel = ctx.screen.sel(name);
  for (let t = 0; t < 15; t++) {
    const l = await visible(ctx.page, sel);
    if (l && (await l.isEnabled().catch(() => false))) {
      try { await l.click({ timeout: 4000 }); await wait(ctx, 140); return true; }
      catch (e) { await ctx.find("stall", `${why} "${name}" can't be tapped`, /intercepts pointer events/.test(e.message) ? "another control covers it" : e.message.split("\n")[0], bot); return false; }
    }
    await wait(ctx, 100);
  }
  await ctx.find("stall", `${why} "${name}" — missing`, "", bot);
  return false;
}
async function tips(ctx) { for (let i = 0; i < 3; i++) { const g = await visible(ctx.page, "#tourTip button"); if (!g) return; await g.click().catch(() => {}); await wait(ctx, 120); } }

// Answer whatever popped up after a step: a confirm, a picker, the edit sheet.
async function popups(ctx, bot, where) {
  const page = ctx.page;
  for (let g = 0; g < 8; g++) {
    await wait(ctx, 150);
    if (await visible(page, "#appModal .modal-content")) {
      const btns = page.locator("#appModal button:visible");
      const labels = await btns.allTextContents();
      const ok = labels.findIndex((l) => !/cancel|not now|not yet|keep/i.test(l));
      await btns.nth(ok < 0 ? 0 : ok).click().catch(() => {});
      continue;
    }
    const row = await visible(page, ".trait-picker .tp-row:not(.tp-on):not(.tp-check):not([disabled])");
    if (row) { await row.click().catch(() => {}); await wait(ctx, 150); if (await visible(page, ".trait-picker")) await page.keyboard.press("Escape"); continue; }
    if (await visible(page, ".trait-picker")) {
      // Only struck rows left is fine (e.g. 58a "recover…": restoring is optional); no rows at all is not.
      if (!(await visible(page, ".trait-picker .tp-row"))) await ctx.find("stall", "A picker with nothing to pick", where, bot);
      await page.keyboard.press("Escape"); continue;
    }
    if (await visible(page, "#editSheet .sheet-panel")) {
      const fields = page.locator("#editSheet input[type=text]:visible, #editSheet textarea:visible");
      for (let i = 0; i < await fields.count(); i++) if (!(await fields.nth(i).inputValue()).trim()) { await fields.nth(i).fill("A bot's entry"); break; }
      const sy = page.locator("#editSheetBody button:visible");
      const labels = (await sy.allTextContents()).map((s) => s.trim());
      const prefer = ["Open the Coffin", "Use these words", "Add", "A new victim…", "The story ends", "Close the Coffin", "Done"];
      let hit = -1; for (const w of prefer) { hit = labels.indexOf(w); if (hit >= 0) break; }
      if (hit >= 0) { await sy.nth(hit).click().catch(() => {}); continue; }
      await page.locator("#editSheet .sheet-head .icon-btn").click().catch(() => {});
      continue;
    }
    return;
  }
}

// ---- Thousand Year Old Vampire ------------------------------------------------------------------
// Make a vampire the quick way a newcomer would: pick the game, Surprise me, Begin.
async function makeVampire(ctx, bot) {
  if ((await look(ctx)).welcome) await ctx.page.evaluate(() => { try { localStorage.setItem("tyov_welcome_seen", "1"); } catch (_) {} });
  if ((await look(ctx)).welcome) { await ctx.page.reload(); await wait(ctx, 400); }
  await need(ctx, bot, "game-tyov", "Pick the game:");
  await wait(ctx, 800);   // the app ignores taps for 0.7 s after a screen opens (its ghost-tap guard)
  await need(ctx, bot, "wiz-surprise", "Make a vampire:");
  await wait(ctx, 800);
  await need(ctx, bot, "wiz-next", "Begin:");
  await wait(ctx, 900);
}

// Tap every open step card in a box, answering what each opens.
async function stepCards(ctx, bot, box) {
  const page = ctx.page;
  const n = await page.locator(`#${box} .step-card`).count();
  for (let i = 0; i < n; i++) {
    const c = page.locator(`#${box} .step-card`).nth(i);
    if (!(await c.count()) || (await c.getAttribute("class")).includes("is-done")) continue;
    const title = ((await c.locator(".step-title").textContent().catch(() => "")) || "").trim();
    try { await c.locator(".step-main").click({ timeout: 4000 }); }
    catch (e) { await ctx.find("stall", `Step "${title}" can't be tapped`, /intercepts/.test(e.message) ? "covered" : "timeout", bot); return; }
    const at = await look(ctx);
    await popups(ctx, bot, `Prompt ${at.prompt}${at.tier} "${title}" — ${at.promptText.slice(0, 160)}`);
    if ((await look(ctx)).over) return;
    const c2 = page.locator(`#${box} .step-card`).nth(i);
    if (await c2.count() && !(await c2.getAttribute("class")).includes("is-done")) await c2.locator(".step-tick").click().catch(() => {});
  }
}

// One whole night: Roll · Read · Do · Write · Gain · Keep. The referee checks the move.
async function playNight(ctx, bot, ref, opts = {}) {
  const page = ctx.page;
  bot.mem.visits = bot.mem.visits || {};
  for (let guard = 0; guard < 16; guard++) {
    await tips(ctx);
    const s = await look(ctx);
    if (s.stage === "roll") {
      if (bot.mem.rolled) return "done";
      if (s.over) return "over";
      // Keeping into a new Memory opens the Vampire tab to name it; a person goes back to Night.
      if (!s.rollShown) { await need(ctx, bot, "tab-night", "Back to the Night:"); await wait(ctx, 250); continue; }
      const before = s.prompt || 1;   // the rulebook: start at Prompt 1
      if (!(await need(ctx, bot, "roll", "Roll:"))) return "stuck";
      await wait(ctx, 750);
      const a = await look(ctx);
      if (a.stage === "roll") { await ctx.find("stall", "The Roll button did nothing", `still at Prompt ${a.prompt}`, bot); return "stuck"; }
      bot.mem.rolled = true;
      await ctx.verify(bot, "tyov-move", ref.move({ before, dice: a.dice, prompt: a.prompt, tier: a.tier, visits: bot.mem.visits, group: !!opts.group }));
      await ctx.verify(bot, "tyov-tier", ref.tier({ prompt: a.prompt, tier: a.tier, visits: bot.mem.visits }));
      bot.mem.visits[a.prompt] = (bot.mem.visits[a.prompt] || 0) + 1;
      bot.mem.last = a;
      ctx.log(bot, `rolled ${a.dice.map((d) => d.die + ":" + d.v).join(" ")} → Prompt ${a.prompt}${a.tier}`);
    } else if (s.stage === "reveal") {
      await need(ctx, bot, "next", "Read → Do:");
    } else if (s.stage === "obey" || s.stage === "gain") {
      await stepCards(ctx, bot, s.stage === "obey" ? "stepCards" : "gainCards");
      if ((await look(ctx)).stage === s.stage) await need(ctx, bot, "next", "Continue:");
    } else if (s.stage === "write") {
      const text = `Night ${(ctx.mem.nights || 0) + 1}: I answer Prompt ${s.prompt}${s.tier}.`;
      await need(ctx, bot, "journal", "Write:");
      await page.fill("#promptJournal", text);
      (ctx.mem.story = ctx.mem.story || []).push({ kind: "night", text: `Prompt ${s.prompt}${s.tier} — ${s.promptText.slice(0, 120)}` });
      await need(ctx, bot, "write-next", "Write → Keep:");
    } else if (s.stage === "remember") {
      const r = ctx.rng;
      const open = await visible(page, "#keepShelf .vessel.is-open");
      const nw = await visible(page, "#keepShelf .vessel-new:not(.is-closed)");
      const noexp = await visible(page, "#keepShelf button:has-text('no Experience'), #keepShelf button:has-text('end the night')");
      if (noexp && (!open || r.chance(0.5))) await noexp.click();
      else if (open && (!nw || r.chance(0.6))) await open.click();
      else if (nw) { await nw.click(); await popups(ctx, bot, "Keep"); }
      else {
        const closed = await visible(page, "#keepShelf .vessel-new.is-closed");
        if (closed) { await closed.click(); await wait(ctx, 200); }
        const diary = await visible(page, "#keepShelf button:has-text('To Diary')");
        const forget = await visible(page, "#keepShelf button:has-text('Forget')");
        const b = diary && r.chance(0.5) ? diary : (forget || diary);
        if (b) { await b.click(); await popups(ctx, bot, "make room"); }
        else await ctx.find("stall", "Keep: no way to file the answer", `Prompt ${s.prompt}`, bot);
      }
      await wait(ctx, 400);
      if ((await look(ctx)).stage === "roll") { ctx.mem.nights = (ctx.mem.nights || 0) + 1; bot.mem.rolled = false; return "kept"; }
    } else if (s.gamePick || s.wizard) {
      await makeVampire(ctx, bot);
    } else {
      await wait(ctx, 200);
    }
  }
  await ctx.find("stall", "A night never came back to the Roll", `stage ${(await look(ctx)).stage}`, bot);
  return "stuck";
}

// ---- So You've Met a Thousand Year Old Vampire --------------------------------------------------
async function makeMortal(ctx, bot) {
  await need(ctx, bot, "game-syma", "Pick the game:");
  await wait(ctx, 800);
  const s = await visible(ctx.page, "#symaSetup button:has-text('Surprise me')");
  if (!s) { await ctx.find("stall", "So You've Met setup has no Surprise me", "", bot); return; }
  await s.click(); await wait(ctx, 800);
  const b = await visible(ctx.page, "#symaSetup button:text-matches('^Begin')");
  if (!b) { await ctx.find("stall", "So You've Met setup has no Begin", "", bot); return; }
  await b.click(); await wait(ctx, 900);
}

async function symaNight(ctx, bot, ref) {
  const page = ctx.page;
  for (let guard = 0; guard < 20; guard++) {
    await tips(ctx);
    const s = await look(ctx);
    if (s.stage === "ended") return "over";
    if (await visible(page, "#symaNight .stage[data-stage='rtn']")) {
      const b = await visible(page, "#symaNight .stage[data-stage='rtn'] .end-choices button:last-child");
      if (b) await b.click();
      await wait(ctx, 300); continue;
    }
    if (s.stage === "roll") {
      if (bot.mem.rolled) { bot.mem.rolled = false; ctx.mem.nights = (ctx.mem.nights || 0) + 1; return "kept"; }
      const before = bot.mem.symaPrompt || 0;
      await need(ctx, bot, "syma-roll", "Roll:");
      await wait(ctx, 750);
      const a = await look(ctx);
      const n = +((/(\d+)/.exec(a.symaSeal) || [])[1] || 0);
      bot.mem.symaPrompt = n; bot.mem.rolled = true;
      await ctx.verify(bot, "syma-move", ref.symaMove({ before, dice: a.symaDice, prompt: n, line: a.symaRollLine }));
    } else if (s.stage === "read") {
      const c = page.locator("#symaOptions .opt-card");
      const k = await c.count();
      if (k) await c.nth(Math.floor(ctx.rng.next() * k)).click(); else await click(ctx, bot, "#symaReadNext", "Continue");
    } else if (s.stage === "do") {
      const n = await page.locator("#symaDoCards .step-card").count();
      for (let i = 0; i < n; i++) {
        const c = page.locator("#symaDoCards .step-card").nth(i);
        if ((await c.getAttribute("class")).includes("is-done")) continue;
        await c.locator("button").first().click({ timeout: 4000 }).catch(() => {});
        await popups(ctx, bot, "So You've Met step");
        const t = await look(ctx); if (t.stage !== "do") break;
      }
      if ((await look(ctx)).stage !== "do") continue;
      const endc = await visible(page, "#symaEndChoices");
      if (endc) { await endc.locator("button").first().click().catch(() => {}); await popups(ctx, bot, "end choice"); continue; }
      await need(ctx, bot, "syma-do-next", "Do → Write:");
    } else if (s.stage === "write") {
      const chip = await visible(page, "#symaChangeChips button:not(.is-on)"); if (chip) await chip.click();
      const tc = page.locator("#symaTypeChips button:visible:not([disabled])");
      if (await tc.count() && !(await visible(page, "#symaTypeChips button.is-on"))) await tc.first().click();
      const arc = await visible(page, "#symaWriteArcs .arc-pick:not([disabled])");
      if (arc && !(await visible(page, "#symaWriteArcs .arc-pick.is-on"))) await arc.click();
      if (!(await visible(page, "#symaWriteArcs .arc-pick.is-on"))) {
        const fr = await visible(page, "#symaFreeLink");
        if (fr) { await fr.click(); const a2 = await visible(page, "#symaWriteArcs .arc-pick:not([disabled])"); if (a2) await a2.click(); }
      }
      await page.fill("#symaWriteText", `Night ${(ctx.mem.nights || 0) + 1}: I write what changed.`).catch(() => {});
      await click(ctx, bot, "#symaNight .stage[data-stage='write'] .next-btn", "Keep it");
      await popups(ctx, bot, "after write");
    } else {
      await wait(ctx, 200);
    }
  }
  await ctx.find("stall", "A So You've Met night never came back to the Roll", `stage ${(await look(ctx)).stage}`, bot);
  return "stuck";
}

// Kept for the explore/wander use: tap one visible control at random.
async function wander(ctx, bot) {
  const picked = await ctx.page.evaluate((seed) => {
    const vis = (e) => e.getClientRects().length && !e.closest("[hidden]") && !e.disabled;
    const any = [...document.querySelectorAll("button, a[href^='#'], [role=button], summary")].filter(vis);
    if (!any.length) return null;
    const e = any[Math.floor(seed * any.length)];
    e.click();
    return (e.getAttribute("aria-label") || e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
  }, ctx.rng.next());
  if (picked === null) await ctx.find("stall", "Nothing to tap on this screen", "", bot);
  await wait(ctx, 150);
}

module.exports = { wait, need, READ, look, visible, click, tips, popups, makeVampire, stepCards, playNight, makeMortal, symaNight, wander };
