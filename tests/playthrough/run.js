'use strict';
// Full-game playthroughs driven through the UI, like a player on a phone.
// Plays N seeded games of each game to the end and fails on script errors,
// stuck screens, steps with nothing to pick, or a game that never ends.
//
//   npm run playthrough               3 games of each, seeds 1..3
//   npm run playthrough -- 5 tyov     5 Thousand Year Old Vampire games
//   PLAYTHROUGH_LOG=1 npm run playthrough   print every night
//
// Uses play-bots' static server and Chromium finder (play-bots/core/env).
const path = require('path');
const env = require('play-bots/core/env');

const ROOT = path.join(__dirname, '..', '..');
const COUNT = parseInt(process.argv[2], 10) || 3;
const ONLY = process.argv[3] || 'both';
const VERBOSE = !!process.env.PLAYTHROUGH_LOG;

function rng(seed) {
    let a = seed >>> 0;
    return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

async function newGamePage(browser, url, seed) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (e) => errors.push('JS error: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(env.seedScript(seed));
    await page.addInitScript(() => {
        try { if (!sessionStorage.getItem('pt')) { localStorage.clear(); localStorage.setItem('tyov_welcome_seen', '1'); sessionStorage.setItem('pt', '1'); } } catch (e) { /* ignore */ }
    });
    await page.goto(url);
    await page.waitForTimeout(500);
    return { page, errors };
}

const visible = async (page, sel) => {
    const l = page.locator(sel);
    const n = await l.count();
    for (let i = 0; i < n; i++) if (await l.nth(i).isVisible()) return l.nth(i);
    return null;
};
// On a failure, save a screenshot when PLAYTHROUGH_SHOTS names a folder.
async function shot(page, issues, game, seed) {
    if (!issues.length || !process.env.PLAYTHROUGH_SHOTS) return;
    await page.screenshot({ path: path.join(process.env.PLAYTHROUGH_SHOTS, `${game}-${seed}.png`) });
}
const dismissTips = async (page) => {
    for (let i = 0; i < 3; i++) { const g = await visible(page, '#tourTip button'); if (!g) return; await g.click(); await page.waitForTimeout(150); }
};

// --- Thousand Year Old Vampire ---------------------------------------------
async function playTyov(browser, url, seed) {
    const R = rng(seed);
    const { page, errors } = await newGamePage(browser, url, seed);
    const issues = [], warns = [], log = [];
    await page.click('#gamePick >> text=Thousand Year Old Vampire');
    await page.waitForTimeout(300);
    await page.click('#wizSurprise'); await page.waitForTimeout(300);
    await page.click('#wizNext'); await page.waitForTimeout(800);
    const st = () => page.evaluate(() => ({
        stage: state.turn.stage, prompt: state.currentPrompt, tier: state.promptVisits[state.currentPrompt] || 0,
        over: state.gameOver, done: state.turn.done.slice(), acts: nightActions(), text: state.display.promptText,
        tab: state.activeTab
    }));

    async function popups(ctx) {
        for (let g = 0; g < 6; g++) {
            await page.waitForTimeout(150);
            if (await visible(page, '#appModal .modal-content')) {
                const btns = page.locator('#appModal button:visible');
                const labels = await btns.allTextContents();
                const ok = labels.findIndex((l) => !/cancel|not now|not yet|keep/i.test(l));
                log.push('  modal → ' + labels[ok < 0 ? 0 : ok]);
                await btns.nth(ok < 0 ? 0 : ok).click(); continue;
            }
            const row = await visible(page, '.trait-picker .tp-row:not(.tp-on):not(.tp-check):not([disabled])');
            if (row) {
                log.push('  picked ' + (await row.textContent()).trim().slice(0, 40));
                await row.click(); await page.waitForTimeout(150);
                if (await visible(page, '.trait-picker')) await page.keyboard.press('Escape');
                continue;
            }
            if (await visible(page, '.trait-picker')) { issues.push(ctx + ': picker with nothing to pick'); await page.keyboard.press('Escape'); continue; }
            if (await page.evaluate(() => !document.getElementById('editSheet').hidden)) {
                const fields = page.locator('#editSheet input[type="text"]:visible, #editSheet textarea:visible');
                for (let i = 0; i < await fields.count(); i++) if (!(await fields.nth(i).inputValue()).trim()) { await fields.nth(i).fill('Bot entry'); break; }
                await page.evaluate(() => closeEditSheet()); continue;
            }
            return;
        }
    }
    async function cards(box, ctx) {
        const s = await st();
        const n = await page.locator('#' + box + ' .step-card').count();
        for (let i = 0; i < n; i++) {
            const c = page.locator('#' + box + ' .step-card').nth(i);
            if ((await c.getAttribute('class')).includes('is-done')) continue;
            const title = (await c.locator('.step-title').textContent()).trim();
            log.push(' step: ' + title);
            try { await c.locator('.step-main').click({ timeout: 5000 }); }
            catch (e) { issues.push(`P${s.prompt} ${ctx} "${title}": can't be tapped (${/intercepts pointer events/.test(e.message) ? 'covered by another control' : 'timeout'})`); return; }
            await popups(`P${s.prompt} ${ctx} "${title}"`);
            if ((await st()).over) return;
            const c2 = page.locator('#' + box + ' .step-card').nth(i);
            if (await c2.count() && !(await c2.getAttribute('class')).includes('is-done')) {
                warns.push(`P${s.prompt} ${ctx} "${title}" not ticked by its action`);
                await c2.locator('.step-tick').click();
            }
        }
    }

    let nights = 0, last = '', same = 0;
    for (let loop = 0; loop < 1500; loop++) {
        await dismissTips(page);
        const s = await st();
        const key = JSON.stringify([s.stage, s.prompt, s.tier, s.done]);
        if (key === last) { if (++same > 4) { issues.push('stuck at ' + key); break; } } else same = 0;
        last = key;
        if (s.stage === 'roll') {
            if (s.tab !== 'play') { await page.click('#tab-play'); await page.waitForTimeout(250); }
            if (await visible(page, '#endActions')) break;
            const r = await visible(page, '#btnRoll');
            if (!r) { issues.push('Roll beat with no Roll button'); break; }
            await r.click(); await page.waitForTimeout(500);
            const s2 = await st();
            if (s2.stage === 'roll') continue; // a tap within the ghost-tap guard: not rolled, try again
            nights++;
            log.push(`Night ${nights}: Prompt ${s2.prompt}${'abc'[Math.min(s2.tier, 3) - 1]} — ${s2.acts.join(', ') || 'no steps'}`);
        } else if (s.stage === 'reveal') {
            await (await visible(page, '#night .next-btn')).click(); await page.waitForTimeout(200);
        } else if (s.stage === 'obey' || s.stage === 'gain') {
            await cards(s.stage === 'obey' ? 'stepCards' : 'gainCards', s.stage === 'obey' ? 'Do' : 'Gain');
            const nx = await visible(page, '#night .next-btn'); if (nx) await nx.click();
            await page.waitForTimeout(200);
        } else if (s.stage === 'write') {
            await page.fill('#promptJournal', `Night ${nights}: the answer to Prompt ${s.prompt}.`);
            await page.click('#writeNext'); await page.waitForTimeout(200);
        } else if (s.stage === 'remember') {
            const open = await visible(page, '#keepShelf .vessel.is-open');
            const nw = await visible(page, '#keepShelf .vessel-new:not(.is-closed)');
            const noexp = await visible(page, '#keepShelf button:has-text("no Experience")');
            if (noexp && R() < 0.5) await noexp.click();
            else if (open && (!nw || R() < 0.6)) await open.click();
            else if (nw) { await nw.click(); await popups('Keep'); }
            else {
                const closed = await visible(page, '#keepShelf .vessel-new.is-closed');
                if (closed) { await closed.click(); await page.waitForTimeout(200); }
                const diary = await visible(page, '#keepShelf button:has-text("To Diary")');
                const forget = await visible(page, '#keepShelf button:has-text("Forget")');
                const b = diary && R() < 0.5 ? diary : (forget || diary);
                if (b) { await b.click(); await popups('make room'); }
                else { const any = await visible(page, '#keepShelf button'); if (!any) { issues.push(`P${s.prompt} Keep: no way forward`); break; } await any.click(); }
            }
            await page.waitForTimeout(400);
        } else { issues.push('unknown stage ' + s.stage); break; }
    }
    const fin = await st();
    if (!fin.over) issues.push(`game never ended (Prompt ${fin.prompt}, ${nights} nights)`);
    const kept = await page.evaluate(() => state.journalHistory.length);
    if (kept < nights) issues.push(`Chronicle has ${kept} entries for ${nights} nights`);
    await shot(page, issues, 'tyov', seed);
    await page.evaluate(() => openKeepsake()); await page.waitForTimeout(200);
    if (!(await page.locator('#keepsake .ks-page').count())) issues.push('the book has no pages');
    await page.close();
    return { game: 'tyov', seed, nights, end: 'Prompt ' + fin.prompt, issues: errors.concat(issues), warns, log };
}

// --- So You've Met a Thousand Year Old Vampire -----------------------------
async function playSyma(browser, url, seed) {
    const R = rng(seed);
    const { page, errors } = await newGamePage(browser, url, seed);
    const issues = [], warns = [], log = [];
    await page.click('#gamePick >> text=So You');
    await page.locator('#symaSetup button:visible', { hasText: 'Surprise me' }).click(); await page.waitForTimeout(300);
    await page.locator('#symaSetup button:visible', { hasText: /^Begin/ }).first().click(); await page.waitForTimeout(800);
    const st = () => page.evaluate(() => ({
        stage: syma.turn.stage, prompt: syma.prompt, tier: syma.turn.tier, opt: syma.turn.option, ended: !!syma.ended,
        why: syma.ended ? (syma.ended.reason || String(syma.ended)) : '', done: (syma.turn.done || []).slice(), nights: syma.nights.length, tab: syma.activeTab, rtn: !!syma.rtn, rtnDone: (syma.rtnDone || []).length
    }));
    async function sheet(ctx) {
        for (let g = 0; g < 8; g++) {
            await page.waitForTimeout(150);
            if (await visible(page, '#appModal .modal-content')) {
                const btns = page.locator('#appModal button:visible'); const labels = await btns.allTextContents();
                const ok = labels.findIndex((l) => !/cancel|not now|not yet/i.test(l));
                await btns.nth(ok < 0 ? 0 : ok).click(); continue;
            }
            if (!(await page.evaluate(() => !document.getElementById('editSheet').hidden))) return;
            const btns = page.locator('#editSheetBody button:visible');
            const labels = (await btns.allTextContents()).map((s) => s.trim());
            const prefer = ['Open the Coffin', 'Use these words', 'Add', 'A new victim…', 'The story ends', 'Write it first', 'Close the Coffin', 'Done', 'Close'];
            let hit = -1; for (const w of prefer) { hit = labels.indexOf(w); if (hit >= 0) break; }
            const fields = page.locator('#editSheetBody input[type="text"]:visible, #editSheetBody textarea:visible');
            for (let i = 0; i < await fields.count(); i++) if (!(await fields.nth(i).inputValue()).trim()) await fields.nth(i).fill('Bot');
            if (hit >= 0) { await btns.nth(hit).click(); continue; }
            await page.evaluate(() => closeEditSheet());
        }
        issues.push(ctx + ': a sheet would not close');
    }
    let last = '', same = 0;
    for (let loop = 0; loop < 2000; loop++) {
        await dismissTips(page);
        const s = await st();
        if (s.ended) break;
        const key = JSON.stringify([s.stage, s.prompt, s.tier, s.opt, s.done, s.nights, s.rtn, s.rtnDone]);
        if (key === last) { if (++same > 5) { issues.push('stuck at ' + key); break; } } else same = 0;
        last = key;
        if (s.tab !== 'play') { await page.click('#tab-play'); await page.waitForTimeout(250); continue; }
        if (s.rtn) {
            // Return to Normal: write a Life under one Arc, then end (or keep rolling).
            const ta = await visible(page, '#symaRtnArcs .rtn-text');
            if (ta && !s.rtnDone) {
                await ta.fill('Life goes on.');
                await page.locator('#symaRtnArcs .rtn-arc:not(.is-done) button').first().click();
            } else {
                await page.locator('#symaNight .stage[data-stage="rtn"] .end-choices button').nth(R() < 0.3 ? 0 : 1).click();
            }
            await page.waitForTimeout(250);
        } else if (s.stage === 'roll') {
            const r = await visible(page, '#symaRoll'); if (!r) { issues.push('Roll beat with no Roll button'); break; }
            await r.click(); await page.waitForTimeout(500);
            const s2 = await st(); log.push(`Night ${s2.nights + 1}: Prompt ${s2.prompt}${s2.tier}`);
        } else if (s.stage === 'read') {
            const c = page.locator('#symaOptions .opt-card'); const n = await c.count();
            if (n) await c.nth(Math.floor(R() * n)).click();
            else { const nx = await visible(page, '#symaReadNext'); if (nx) await nx.click(); }
            await page.waitForTimeout(200);
        } else if (s.stage === 'do') {
            const n = await page.locator('#symaDoCards .step-card').count();
            for (let i = 0; i < n; i++) {
                const c = page.locator('#symaDoCards .step-card').nth(i);
                if ((await c.getAttribute('class')).includes('is-done')) continue;
                const t = (await c.textContent()).trim();
                try { await c.locator('button').first().click({ timeout: 5000 }); }
                catch (e) { issues.push(`P${s.prompt}${s.tier} "${t.slice(0, 40)}": can't be tapped (${/intercepts pointer events/.test(e.message) ? 'covered by another control' : 'timeout'})`); break; }
                await sheet(`P${s.prompt}${s.tier} "${t.slice(0, 40)}"`);
                const s3 = await st(); if (s3.ended || s3.stage !== 'do') break;
            }
            const s3 = await st(); if (s3.stage !== 'do' || s3.ended) continue;
            const endc = await visible(page, '#symaEndChoices');
            if (endc) { const bs = endc.locator('button'); const k = await bs.count(); try { await bs.nth(k > 1 && R() < 0.6 ? 1 : 0).click({ timeout: 5000 }); }
                catch (e) { issues.push(`P${s.prompt}${s.tier} ending choice can't be tapped (${/intercepts pointer events/.test(e.message) ? 'covered by another control' : 'timeout'})`); break; }
                await sheet('end choice'); continue; }
            const nx = await visible(page, '#symaDoNext'); if (!nx) { issues.push(`P${s.prompt}${s.tier} Do: no way forward`); break; }
            await nx.click(); await page.waitForTimeout(200);
        } else if (s.stage === 'write' || s.stage === 'rtn') {
            const chip = await visible(page, '#symaChangeChips button:not(.is-on)'); if (chip) await chip.click();
            const tc = page.locator('#symaTypeChips button:visible:not([disabled])');
            if (await tc.count() && !(await visible(page, '#symaTypeChips button.is-on'))) await tc.first().click();
            const arc = await visible(page, '#symaWriteArcs .arc-pick:not([disabled])');
            if (arc && !(await visible(page, '#symaWriteArcs .arc-pick.is-on'))) await arc.click();
            if (!(await visible(page, '#symaWriteArcs .arc-pick.is-on'))) {
                const fr = await visible(page, '#symaFreeLink');
                if (fr) { await fr.click(); const a2 = await visible(page, '#symaWriteArcs .arc-pick:not([disabled])'); if (a2) await a2.click(); }
            }
            const ta = await visible(page, '#symaWriteText, .stage:not([hidden]) textarea');
            if (ta) await ta.fill(`Night ${s.nights + 1}: Prompt ${s.prompt}${s.tier}.`);
            const keep = await visible(page, '#symaNight .next-btn');
            if (!keep) { issues.push(s.stage + ': no Keep button'); break; }
            await keep.click(); await sheet('after write'); await page.waitForTimeout(400);
        } else { issues.push('unknown stage ' + s.stage); break; }
    }
    const fin = await st();
    if (!fin.ended) issues.push(`story never ended (Prompt ${fin.prompt}, ${fin.nights} nights)`);
    await shot(page, issues, 'syma', seed);
    await page.evaluate(() => openKeepsake()); await page.waitForTimeout(200);
    if (!(await page.locator('#keepsake .ks-page').count())) issues.push('the book has no pages');
    await page.close();
    return { game: 'syma', seed, nights: fin.nights, end: fin.why.slice(0, 60), issues: errors.concat(issues), warns, log };
}

(async () => {
    const { server, url } = await env.serve(ROOT);
    const browser = await env.launch();
    const jobs = [];
    for (let s = 1; s <= COUNT; s++) {
        if (ONLY !== 'syma') jobs.push(playTyov(browser, url, s).catch((e) => ({ game: 'tyov', seed: s, nights: 0, end: '', issues: ['crashed: ' + e.message], warns: [], log: [] })));
        if (ONLY !== 'tyov') jobs.push(playSyma(browser, url, s).catch((e) => ({ game: 'syma', seed: s, nights: 0, end: '', issues: ['crashed: ' + e.message], warns: [], log: [] })));
    }
    const results = await Promise.all(jobs);
    await browser.close();
    server.close();
    let failed = 0;
    for (const r of results) {
        const name = r.game === 'tyov' ? 'Thousand Year Old Vampire' : "So You've Met…";
        console.log(`${r.issues.length ? '✗' : '✓'} ${name} seed ${r.seed}: ${r.nights} nights, ended at ${r.end || '—'}`);
        if (VERBOSE) r.log.forEach((l) => console.log('    ' + l));
        [...new Set(r.issues)].forEach((i) => console.log('    FAIL ' + i));
        [...new Set(r.warns)].forEach((w) => console.log('    warn ' + w));
        if (r.issues.length) failed++;
    }
    console.log(failed ? `\n${failed} of ${results.length} games failed.` : `\nAll ${results.length} games played to the end.`);
    process.exit(failed ? 1 : 0);
})();
