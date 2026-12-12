// syma.js — "So You've Met a Thousand Year Old Vampire", the app's second game.
//
// A chronicle is either a Thousand Year Old Vampire game (`state`, app.js) or
// a SYMA game (`syma`, here). Which one is decided per save slot by the save's
// `game` field. In a SYMA chronicle `body.game-syma` hides the TYOV screens and
// shows the `.syma-only` ones; app.js's persist() stands aside (activeGame).
//
// Rules model (book: Tim Hutchings, 2026): the player is a mortal Character.
// Arcs hold Experiences (Life/Trust/Secret/Strength/Betrayal); a Prompt option
// says "Change X into Y" — write a Y under an Arc whose *bottom* Experience is
// an X (or anywhere, taking 2 Skulls). Skulls measure danger; Checking the
// Coffin reveals a hidden d10 and ends a story when it is lower than the
// Skulls. Guided, never automatic: every effect is a step the player taps.
//
// Pure rules live in logic.js (TYOV.syma*); Prompt text in data-syma.js.

/* global openRules, guardTaps, saveSetupDraft, clearSetupDraft, el, val, setVal, setText, escapeHtml, ico, toast, showConfirm, showAlert, showTab,
   setPageScroll, cue, playSound, autoGrow, autoGrowAll, artHtml, insertAtCaret, announce,
   openEditSheetEl, closeEditSheet, dieFace, playDawn, checked, setChecked, syncNameDisplay,
   rollMeaning, meaningTable, symaPrompts, symaAlt, symaIdeaPacks, TYOV, readSlots, writeSlots, sigilHtml, showWizard,
   activeSlotId, SAVE_KEY, collectSettings, applySettingsObj, closeOverlay, openOverlay, isGameLoaded:writable,
   updatePromptBanner, closeKeeper */

var activeGame = 'tyov';
var syma = null;
var symaUndoStack = [];
var SYMA_TYPE_NAMES = { life: 'Life', trust: 'Trust', secret: 'Secret', strength: 'Strength', betrayal: 'Betrayal' };
var SYMA_TYPE_HINT = {
    life: 'Everyday life: work, home, frustrations.',
    trust: 'The Vampire shows it trusts you.',
    secret: 'Something you shouldn’t know about the Vampire.',
    strength: 'You have an advantage over the Vampire.',
    betrayal: 'The Vampire is a predator: cruel, selfish or alien. It may rewrite what you thought was true.'
};
var VIGNETTE_KEYS = ['moon', 'grave', 'blood', 'fire', 'sea', 'road', 'city', 'book', 'coin', 'crown', 'church', 'eye', 'mirror', 'bat', 'person'];

function symaRoll(sides) { return 1 + Math.floor(Math.random() * sides); }
function symaId() { return TYOV.genId(); }
function symaTypeLabel(t) { return SYMA_TYPE_NAMES[t] || t; }

function symaDefault() {
    return {
        game: 'syma', version: 1, currentName: '', setting: '',
        arcs: [], skulls: 2, rels: [],
        coffin: [symaRoll(10)], coffinD6: false, survived: 0,
        prompt: 0, visits: {}, start: 5,
        turn: { stage: 'roll', tier: null, option: null, done: [], change: 0, free: false, roll: null },
        nights: [], lasting: [], proxy: false, rtn: false, ended: null, became: false, destroyed: false,
        opts: { speedrun: false, becomeAfter: 0, worm: null },
        victims: [], alts: {}, nextRoll: null, settings: {}, activeTab: 'play',
        dying: false, rtnDone: [], rtnRolling: false, reminders: [],
        players: [], cur: 0
    };
}

// Repair a loaded save (missing fields, bad values) without losing writing.
function symaNormArcs(arcs) {
    return (Array.isArray(arcs) ? arcs : []).map(function (a) {
        return { id: a.id || symaId(), exps: (a.exps || []).map(function (x) {
            return { id: x.id || symaId(), type: TYOV.SYMA_TYPES.indexOf(x.type) !== -1 ? x.type : 'life',
                text: String(x.text || ''), struck: !!x.struck, night: x.night || 0 };
        }) };
    });
}

function symaNormalize(d) {
    var s = symaDefault();
    d = d || {};
    Object.keys(s).forEach(function (k) { if (d[k] !== undefined) s[k] = d[k]; });
    s.game = 'syma';
    s.arcs = symaNormArcs(s.arcs);
    // Shared-Vampire play: everyone's sheet lives in `players`; the current
    // player's sheet is also mirrored at the top level (arcs, skulls, …) so the
    // rest of the game code works on whoever's turn it is.
    s.players = (Array.isArray(s.players) ? s.players : []).map(function (p) {
        return { id: p.id || symaId(), name: String(p.name || ''), arcs: symaNormArcs(p.arcs),
            skulls: Math.max(0, Number(p.skulls) || 0), survived: Number(p.survived) || 0,
            victims: Array.isArray(p.victims) ? p.victims : [], became: !!p.became, out: !!p.out };
    });
    s.cur = s.players.length ? Math.max(0, Math.min(s.players.length - 1, Number(s.cur) || 0)) : 0;
    s.rels = (Array.isArray(s.rels) ? s.rels : []).map(function (r) {
        return { id: r.id || symaId(), name: String(r.name || ''), pronouns: String(r.pronouns || ''),
            desc: String(r.desc || ''), kind: r.kind || 'mundane', skulls: Math.max(0, Number(r.skulls) || 0), gone: !!r.gone, safe: !!r.safe };
    });
    if (!Array.isArray(s.coffin) || !s.coffin.length) s.coffin = [symaRoll(10)];
    s.skulls = Math.max(0, Number(s.skulls) || 0);
    s.turn = Object.assign(symaDefault().turn, s.turn || {});
    if (!(s.prompt > 0)) s.turn.stage = 'roll';
    s.opts = Object.assign(symaDefault().opts, s.opts || {});
    s.opts.worm = TYOV.symaWormNormalize(s.opts.worm);
    return s;
}

// --- Persistence -----------------------------------------------------------
var symaSaveTimer = null;
function symaPersist() {
    if (!syma) return;
    // Not begun yet (the setup deck is open): the setup draft holds the
    // entries; saving an empty game here made a reload boot into it.
    if (!syma.arcs || !syma.arcs.length) return;
    syma.currentName = val('currentName');
    syma.settings = collectSettings();
    symaSyncCur();
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(syma));
        symaTouchSlot();
        var st = el('saveStatus');
        if (st) st.textContent = 'Saved ✓';
    } catch (e) { toast('Could not save: storage is full or blocked.', 'warn'); }
}
function symaSaveSoon() { clearTimeout(symaSaveTimer); symaSaveTimer = setTimeout(symaPersist, 300); }
function symaTouchSlot() {
    var slots = readSlots();
    if (!slots) return;
    slots.forEach(function (sl) {
        if (sl.id === activeSlotId) { sl.name = syma.currentName || 'Unnamed'; sl.updated = Date.now(); sl.game = 'syma'; }
    });
    writeSlots(slots);
}
function symaPushUndo() {
    if (!syma) return;
    symaUndoStack.push(JSON.stringify(syma));
    if (symaUndoStack.length > 50) symaUndoStack.shift();
    var b = el('btnUndo');
    if (b) b.disabled = false;
}
function symaUndo() {
    if (!symaUndoStack.length) return;
    syma = symaNormalize(JSON.parse(symaUndoStack.pop()));
    var b = el('btnUndo');
    if (b) b.disabled = !symaUndoStack.length;
    symaRenderAll();
    symaPersist();
    toast('Undone.', 'info');
}

// --- Boot / game choice ----------------------------------------------------
function symaEnterMode() {
    activeGame = 'syma';
    document.body.classList.add('game-syma');
    var tl = document.querySelector('#tab-character .tab-label');
    if (tl) tl.textContent = 'You';
}

// Called by loadGame for a save whose `game` is 'syma'.
function symaBoot(data) {
    syma = symaNormalize(data);
    symaEnterMode();
    applySettingsObj(syma.settings || {});
    setVal('currentName', syma.currentName);
    syncNameDisplay();
    isGameLoaded = true;
    symaRenderAll();
    showTab(syma.activeTab || 'play');
}

// The game chooser shown for a new chronicle.
function chooseGame() { openOverlay('gamePick'); }
function pickGame(which) {
    closeOverlay('gamePick');
    if (which === 'syma') symaStartSetup();
    else showTabyovWizard();
}
function showTabyovWizard() { if (typeof showWizard === 'function') showWizard(); }

// --- Setup (Begin Play, steps 1–4) ------------------------------------------
// Cards: 4 Life Experiences (one per Arc), meeting the Vampire (Change one of
// them into a Secret or Trust), at least three Relationships, then review.
var symaSetupIndex = 0;
var SYMA_SETUP_QUESTIONS = [
    'Why does the Vampire choose to be around you?',
    'Why do you think the Vampire is interesting or special?',
    'What strange thing did you witness that involved the Vampire?',
    'How did you meet the Vampire, not yet knowing what they are?'
];
var symaSetupMode = 'new'; // 'new' | 'add' (another player at the table)
function symaStartSetup(mode) {
    symaSetupMode = mode === 'add' ? 'add' : 'new';
    symaPack = null;
    if (symaSetupMode === 'new') syma = symaDefault();
    symaEnterMode();
    var ov = el('symaSetup');
    ov.classList.toggle('is-adding', symaSetupMode === 'add');
    // A fresh deck for each player.
    Array.prototype.forEach.call(ov.querySelectorAll('#symaCards input[type="text"], #symaCards textarea'), function (f) { f.value = ''; });
    Array.prototype.forEach.call(ov.querySelectorAll('input[name="symaMeetArc"]'), function (f) { f.checked = false; });
    var q = el('symaMeetQ');
    if (q) q.textContent = '';
    if (symaSetupMode === 'add' && syma.setting) {
        setVal('symaSetting', syma.setting);
        // Same world for everyone at the table.
        symaPack = (typeof symaIdeaPacks !== 'undefined' ? symaIdeaPacks : []).filter(function (p) { return p.label === syma.setting; })[0] || null;
    }
    ov.style.display = 'flex';
    symaSetupRelRows(symaSetupMode === 'add' ? 1 : 3);
    symaSetupGo(0);
}
function symaAddPlayer() {
    if (typeof closeKeeper === 'function') closeKeeper();
    symaPushUndo();
    symaSyncCur();
    symaStartSetup('add');
}
function symaCancelAdd() {
    el('symaSetup').style.display = 'none';
    guardTaps();
    symaSetupMode = 'new';
}
function symaSetupCards() { return document.querySelectorAll('#symaCards .wiz-card'); }
function symaSetupGo(i) {
    var cards = symaSetupCards();
    symaSetupIndex = Math.max(0, Math.min(cards.length - 1, i));
    for (var k = 0; k < cards.length; k++) cards[k].hidden = k !== symaSetupIndex;
    var card = cards[symaSetupIndex];
    var isReview = card.classList.contains('wiz-review');
    setText('symaCount', isReview ? '' : (symaSetupIndex + 1) + ' of ' + (cards.length - 1));
    setText('symaErr', '');
    el('symaBack').style.visibility = symaSetupIndex === 0 ? 'hidden' : 'visible';
    el('symaNext').textContent = isReview ? 'Begin' : 'Next';
    el('symaNext').classList.toggle('btn-success', isReview);
    if (card.getAttribute('data-step') === 'meet') symaRenderMeetChoices();
    symaRenderIdeas(card.getAttribute('data-step'));
    if (isReview) symaRenderSetupReview();
    var dots = el('symaChapters');
    if (dots) {
        dots.innerHTML = Array.prototype.map.call(cards, function (c, j) {
            return '<li class="' + (j < symaSetupIndex ? 'done' : j === symaSetupIndex ? 'now' : '') + '"></li>';
        }).join('');
    }
    autoGrowAll(card);
    if (typeof saveSetupDraft === 'function') saveSetupDraft();
}
function symaSetupBack() { symaSetupGo(symaSetupIndex - 1); }
function symaSetupNext() {
    var card = symaSetupCards()[symaSetupIndex];
    if (card.classList.contains('wiz-review')) { symaFinishSetup(); return; }
    var step = card.getAttribute('data-step');
    if (step === 'meet') {
        if (!document.querySelector('input[name="symaMeetArc"]:checked')) { setText('symaErr', 'Choose which Life the meeting grows from.'); return; }
        if (!val('symaMeetText').trim()) { setText('symaErr', 'Write how you meet the Vampire.'); return; }
    } else if (step === 'rels') {
        if (symaSetupMode !== 'add' && symaSetupRels().length < 3) { setText('symaErr', 'Name at least three people.'); return; }
    } else {
        var req = card.querySelectorAll('[data-req]');
        for (var i = 0; i < req.length; i++) {
            if (!req[i].value.trim()) { setText('symaErr', req[i].getAttribute('data-req')); req[i].focus(); return; }
        }
    }
    symaSetupGo(symaSetupIndex + 1);
}
// ---- Setup ideas: one coherent setting pack (data-syma-ideas.js) ----
var symaPack = null;
function symaPackFill(t) {
    var p = symaPack;
    var first = (val('symaName').trim() || p.names[0]).split(/\s+/)[0];
    return t.replace(/\{name\}/g, first).replace(/\{rel1\}/g, p.rels[0].name).replace(/\{rel2\}/g, p.rels[1].name);
}
function symaIdeaCard(text, fieldId, extra) {
    return '<button type="button" class="sug-card sug-line" data-text="' + escapeHtml(text) + '" onclick="symaUseIdea(this,\'' + fieldId + '\'' + (extra ? ',\'' + extra + '\'' : '') + ')">' + escapeHtml(text) + '</button>';
}
function symaRenderIdeas(step) {
    var box = el('symaIdeas-' + step);
    if (!box || typeof symaIdeaPacks === 'undefined') return;
    var html = '';
    if (step === 'life1') {
        html += '<div class="sug-titles idea-settings"><span class="idea-label">A setting:</span>' + symaIdeaPacks.map(function (p) {
            return '<button type="button" class="chip-btn' + (symaPack === p ? ' is-picked' : '') + '" onclick="symaPickPack(\'' + p.key + '\')">' + escapeHtml(p.label) + '</button>';
        }).join('') + '</div>';
        if (symaPack) {
            html += '<div class="sug-titles"><span class="idea-label">A name:</span>' + symaPack.names.map(function (n) {
                return '<button type="button" class="chip-btn" data-text="' + escapeHtml(n) + '" onclick="symaUseIdea(this,\'symaName\')">' + escapeHtml(n) + '</button>';
            }).join('') + '</div>';
            html += symaPack.life1.map(function (t) { return symaIdeaCard(symaPackFill(t), 'symaLife1'); }).join('');
        }
        html += '<button type="button" class="link-btn wiz-surprise" onclick="symaSurprise()">' + ico('i-sparkle') + ' Surprise me — write the whole beginning</button>';
    } else if (symaPack && /^life[234]$/.test(step)) {
        html = symaPack[step].map(function (t) { return symaIdeaCard(symaPackFill(t), 'symaLife' + step.slice(4)); }).join('');
    } else if (symaPack && step === 'meet') {
        html = ['secret', 'trust'].map(function (ty) {
            return symaPack.meet[ty].map(function (t) {
                return '<span class="idea-type xp-tag xp-' + ty + '">' + symaTypeLabel(ty) + '</span>' + symaIdeaCard(symaPackFill(t), 'symaMeetText', ty);
            }).join('');
        }).join('');
    } else if (symaPack && step === 'rels') {
        html = '<button type="button" class="chip-btn" onclick="symaFillRels()">Fill with people from ' + escapeHtml(symaPack.label) + '</button>';
    }
    box.innerHTML = html;
}
function symaPickPack(key) {
    symaPack = symaIdeaPacks.filter(function (p) { return p.key === key; })[0] || null;
    if (symaPack && !val('symaSetting').trim()) setVal('symaSetting', symaPack.label);
    else if (symaPack) setVal('symaSetting', symaPack.label);
    symaRenderIdeas('life1');
}
function symaUseIdea(btn, fieldId, type) {
    var f = el(fieldId);
    if (!f) return;
    f.value = btn.getAttribute('data-text') || '';
    f.dispatchEvent(new Event('input', { bubbles: true }));
    autoGrow(f);
    if (type) {
        var r = document.querySelector('input[name="symaMeetType"][value="' + type + '"]');
        if (r) r.checked = true;
        if (!document.querySelector('input[name="symaMeetArc"]:checked')) {
            var four = document.querySelector('input[name="symaMeetArc"][value="4"]');
            if (four) four.checked = true;
        }
    }
    var row = btn.parentNode.querySelectorAll('.sug-card, .chip-btn');
    for (var i = 0; i < row.length; i++) row[i].classList.toggle('is-picked', row[i] === btn);
}
function symaFillRels() {
    if (!symaPack) return;
    var rows = document.querySelectorAll('#symaRelRows .rel-row');
    var used = Array.prototype.map.call(rows, function (r) { return r.querySelector('.rel-name').value.trim(); });
    var pool = symaPack.rels.filter(function (r) { return used.indexOf(r.name) === -1; });
    Array.prototype.forEach.call(rows, function (r) {
        if (r.querySelector('.rel-name').value.trim() || !pool.length) return;
        var p = pool.shift();
        r.querySelector('.rel-name').value = p.name;
        r.querySelector('.rel-pro').value = p.pronouns;
        r.querySelector('.rel-desc').value = p.desc;
    });
}
// Fill every blank card from one setting, then show the review card.
function symaSurprise() {
    guardTaps();
    if (!symaPack) symaPack = symaIdeaPacks[Math.floor(Math.random() * symaIdeaPacks.length)];
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function fill(id, t) { var f = el(id); if (f && !f.value.trim()) { f.value = t; autoGrow(f); } }
    fill('symaName', pick(symaPack.names));
    fill('symaSetting', symaPack.label);
    fill('symaLife1', symaPackFill(pick(symaPack.life1)));
    fill('symaLife2', symaPackFill(pick(symaPack.life2)));
    fill('symaLife3', symaPackFill(pick(symaPack.life3)));
    fill('symaLife4', symaPackFill(pick(symaPack.life4)));
    symaRenderMeetChoices();
    if (!document.querySelector('input[name="symaMeetArc"]:checked')) document.querySelector('input[name="symaMeetArc"][value="4"]').checked = true;
    if (!val('symaMeetText').trim()) {
        var ty = Math.random() < 0.5 ? 'secret' : 'trust';
        document.querySelector('input[name="symaMeetType"][value="' + ty + '"]').checked = true;
        fill('symaMeetText', symaPackFill(pick(symaPack.meet[ty])));
    }
    symaFillRels();
    symaSetupGo(symaSetupCards().length - 1);
    toast('A beginning in ' + symaPack.label + ' — read it through and change anything.', 'info');
}

function symaRenderMeetChoices() {
    var box = el('symaMeetArcs');
    if (!box) return;
    var prev = (document.querySelector('input[name="symaMeetArc"]:checked') || {}).value;
    box.innerHTML = [1, 2, 3, 4].map(function (n) {
        var t = val('symaLife' + n).trim();
        return '<label class="meet-arc"><input type="radio" name="symaMeetArc" value="' + n + '"' + (String(n) === prev ? ' checked' : '') + '>' +
            '<span class="meet-arc-n">Arc ' + ['I', 'II', 'III', 'IV'][n - 1] + '</span><span class="meet-arc-t">' + escapeHtml(t.slice(0, 120) || '…') + '</span></label>';
    }).join('');
    var q = el('symaMeetQ');
    if (q && !q.textContent) q.textContent = SYMA_SETUP_QUESTIONS[Math.floor(Math.random() * 4)];
}
function symaMeetQuestion() {
    var q = el('symaMeetQ');
    var i = SYMA_SETUP_QUESTIONS.indexOf(q.textContent);
    q.textContent = SYMA_SETUP_QUESTIONS[(i + 1) % SYMA_SETUP_QUESTIONS.length];
}
function symaSetupRelRows(n) {
    var box = el('symaRelRows');
    if (!box) return;
    var html = '';
    for (var i = 0; i < n; i++) html += symaRelRowHtml();
    box.innerHTML = html;
}
function symaRelRowHtml() {
    return '<div class="rel-row"><input type="text" class="rel-name" placeholder="Name">' +
        '<input type="text" class="rel-pro" placeholder="Pronouns">' +
        '<input type="text" class="rel-desc" placeholder="A few words: who are they to you?"></div>';
}
function symaAddRelRow() { el('symaRelRows').insertAdjacentHTML('beforeend', symaRelRowHtml()); }
function symaSetupRelsRaw() {
    return Array.prototype.map.call(document.querySelectorAll('#symaRelRows .rel-row'), function (r) {
        return { name: r.querySelector('.rel-name').value, pronouns: r.querySelector('.rel-pro').value, desc: r.querySelector('.rel-desc').value };
    });
}
function symaSetupRels() {
    return Array.prototype.map.call(document.querySelectorAll('#symaRelRows .rel-row'), function (r) {
        return { name: r.querySelector('.rel-name').value.trim(), pronouns: r.querySelector('.rel-pro').value.trim(),
            desc: r.querySelector('.rel-desc').value.trim() };
    }).filter(function (r) { return r.name; });
}
function symaRenderSetupReview() {
    var meet = (document.querySelector('input[name="symaMeetArc"]:checked') || {}).value;
    var type = (document.querySelector('input[name="symaMeetType"]:checked') || {}).value || 'secret';
    var html = [1, 2, 3, 4].map(function (n) {
        var h = '<div class="rv-arc"><b>Arc ' + ['I', 'II', 'III', 'IV'][n - 1] + '</b>' +
            '<p><span class="xp-tag xp-life">Life</span> ' + escapeHtml(val('symaLife' + n)) + '</p>';
        if (String(n) === meet) h += '<p><span class="xp-tag xp-' + type + '">' + symaTypeLabel(type) + '</span> ' + escapeHtml(val('symaMeetText')) + '</p>';
        return h + '</div>';
    }).join('');
    html += '<div class="rv-arc"><b>People</b><p>' + symaSetupRels().map(function (r) { return escapeHtml(r.name); }).join(' · ') + '</p></div>';
    el('symaReview').innerHTML = html;
}
function symaSetupArcs() {
    var meet = Number((document.querySelector('input[name="symaMeetArc"]:checked') || {}).value || 1);
    var type = (document.querySelector('input[name="symaMeetType"]:checked') || {}).value || 'secret';
    var arcs = [];
    for (var n = 1; n <= 4; n++) {
        var arc = { id: symaId(), exps: [{ id: symaId(), type: 'life', text: val('symaLife' + n).trim(), night: 0 }] };
        if (n === meet) arc.exps.push({ id: symaId(), type: type, text: val('symaMeetText').trim(), night: 0 });
        arcs.push(arc);
    }
    return arcs;
}
// Another player joins: their own Character, Arcs and 2 Skulls; their people
// join the shared cast.
function symaFinishAddPlayer() {
    symaSyncCur();
    if (!syma.players.length) syma.players.push(symaPlayerFromTop());
    var p = { id: symaId(), name: val('symaName').trim() || 'Player ' + (syma.players.length + 1), arcs: symaSetupArcs(),
        skulls: 2, survived: 0, victims: [], became: false, out: false };
    syma.players.push(p);
    symaSetupRels().forEach(function (r) {
        syma.rels.push({ id: symaId(), name: r.name, pronouns: r.pronouns, desc: r.desc, kind: 'mundane', skulls: 2, gone: false });
    });
    el('symaSetup').style.display = 'none';
    guardTaps();
    symaSetupMode = 'new';
    symaLoadPlayer(syma.cur);
    symaRenderAll();
    symaPersist();
    toast(p.name + ' joins the table. Turns go round after each night.', 'info');
}

function symaFinishSetup() {
    if (symaSetupMode === 'add') { symaFinishAddPlayer(); return; }
    syma = symaDefault();
    syma.currentName = val('symaName').trim() || 'You';
    syma.setting = val('symaSetting').trim();
    syma.arcs = symaSetupArcs();
    syma.rels = symaSetupRels().map(function (r) {
        return { id: symaId(), name: r.name, pronouns: r.pronouns, desc: r.desc, kind: 'mundane', skulls: 2, gone: false };
    });
    syma.start = checked('symaBloody') ? 1 : 5;
    syma.opts.speedrun = checked('symaSpeedrun');
    if (syma.opts.speedrun) syma.coffin = [symaRoll(6)];
    syma.opts.becomeAfter = checked('symaBecome') ? Math.max(1, Number(val('symaBecomeN')) || 3) : 0;
    if (checked('symaWormOn')) syma.opts.worm = TYOV.symaWormNormalize(TYOV.symaWorm(24));
    syma.settings = collectSettings();
    el('symaSetup').style.display = 'none';
    guardTaps();
    clearSetupDraft();
    setVal('currentName', syma.currentName);
    syncNameDisplay();
    isGameLoaded = true;
    symaRenderAll();
    showTab('play');
    symaPersist();
    toast('The Death Die is in the Coffin. You won’t see it until a Prompt says so.', 'info');
}

// --- Shared-Vampire play (the book's multiplayer framework 2) ---------------
// One Prompt track, one Coffin, one cast of Relationships; each player has a
// Character with their own Arcs and Skulls. Turns pass after each night.
function symaIsMulti() { return !!(syma && syma.players && syma.players.length > 1); }
function symaPlayerFromTop() {
    return { id: symaId(), name: syma.currentName, arcs: syma.arcs, skulls: syma.skulls, survived: syma.survived,
        victims: syma.victims, became: syma.became, out: false };
}
function symaSyncCur() {
    if (!syma || !syma.players || !syma.players.length) return;
    var p = syma.players[syma.cur];
    if (!p) return;
    p.name = syma.currentName; p.arcs = syma.arcs; p.skulls = syma.skulls;
    p.survived = syma.survived; p.victims = syma.victims; p.became = syma.became;
}
function symaLoadPlayer(i) {
    var p = syma.players[i];
    if (!p) return;
    syma.cur = i;
    syma.currentName = p.name; syma.arcs = p.arcs; syma.skulls = p.skulls;
    syma.survived = p.survived || 0; syma.victims = p.victims || []; syma.became = !!p.became;
    setVal('currentName', p.name);
    syncNameDisplay();
}
// Pass the turn to the next player still in the story. False if none is left.
function symaNextPlayer() {
    symaSyncCur();
    var i = TYOV.symaNextTurn(syma.players, syma.cur);
    if (i < 0) return false;
    symaLoadPlayer(i);
    return true;
}

// --- Prompt text --------------------------------------------------------------
function symaEntry(n, tier) {
    var key = n + tier;
    if (syma && syma.alts[key]) {
        var alt = symaAlt.filter(function (a) { return a.n === syma.alts[key]; })[0];
        if (alt) return { text: alt.t, alt: alt.n };
    }
    return (symaPrompts[n] || {})[tier] || { text: '' };
}
function symaCurrentEntry() {
    if (!syma || !(syma.prompt > 0)) return null;
    return symaEntry(syma.prompt, syma.turn.tier || 'a');
}
// The instruction text in force tonight: the chosen option, or the entry.
function symaInstruction() {
    var e = symaCurrentEntry();
    if (!e) return '';
    if (e.options && syma.turn.option != null) return e.options[syma.turn.option];
    return e.text;
}
// Entry-level instructions ("Create a new Mundane Relationship.") apply to
// both options, so the effects read the entry text and the chosen option.
function symaEffectText() {
    var e = symaCurrentEntry();
    if (!e) return '';
    if (e.options && syma.turn.option != null) return e.text + '\n' + e.options[syma.turn.option];
    return e.text;
}

// Split option text into its story line and its instructions.
function symaSplit(text) {
    var lines = String(text || '').split('\n');
    var story = [], rules = [];
    lines.forEach(function (l, i) {
        if (i === 0 && lines.length > 1) story.push(l);
        else if (lines.length === 1) story.push(l);
        else rules.push(l);
    });
    return { story: story.join(' '), rules: rules.join(' ') };
}

// --- Rendering -----------------------------------------------------------------
function symaRenderAll() {
    if (!syma) return;
    symaRenderNight();
    symaRenderYou();
    symaRenderChronicle();
    symaRenderKeeper();
    if (typeof updatePromptBanner === 'function') updatePromptBanner();
}

function symaSkullsHtml(n, cls) {
    var out = '';
    var show = Math.min(n, 12);
    for (var i = 0; i < show; i++) out += ico('i-skull', 'skull-pip');
    if (n > 12) out += '<span class="skull-more">+' + (n - 12) + '</span>';
    if (!n) out = '<span class="skull-none">no Skulls</span>';
    return '<span class="skulls ' + (cls || '') + '" role="img" aria-label="' + n + ' Skulls">' + out + '</span>';
}

// ---- Night ----
function symaRenderNight() {
    var night = el('symaNight');
    if (!night || !syma) return;
    var stage = syma.turn.stage;
    if (syma.ended) stage = 'ended';
    else if (syma.rtn) stage = 'rtn';
    night.setAttribute('data-stage', stage);
    night.setAttribute('data-era', TYOV.eraFor(Math.round((syma.prompt || 0) * 80 / 95)).key);
    setText('symaSkullCount', String(syma.skulls));
    el('symaSkullsTop').innerHTML = symaSkullsHtml(syma.skulls);
    var lr = el('symaLasting');
    if (lr) {
        lr.hidden = !syma.lasting.length || stage === 'roll' && !syma.prompt;
        lr.innerHTML = syma.lasting.map(function (t) { return '<li>' + ico('i-bell') + escapeHtml(t) + '</li>'; }).join('');
    }
    symaRenderReminders();
    var tc = el('symaTurn');
    if (tc) {
        tc.hidden = !symaIsMulti() || !!syma.ended;
        if (symaIsMulti()) {
            tc.innerHTML = syma.players.map(function (p, i) {
                return '<span class="turn-p' + (i === syma.cur ? ' is-now' : '') + (p.out ? ' is-out' : '') + '">' + escapeHtml(p.name || '?') + '</span>';
            }).join('');
        }
    }
    if (stage === 'roll') symaRenderRollStage();
    if (stage === 'read') symaRenderRead();
    if (stage === 'do') symaRenderDo();
    if (stage === 'write') symaRenderWrite();
    if (stage === 'rtn') symaRenderRtn();
    if (stage === 'ended') symaRenderEnded();
    var beats = night.querySelectorAll('.beats li');
    var order = ['roll', 'read', 'do', 'write'];
    var ci = order.indexOf(stage);
    for (var i = 0; i < beats.length; i++) {
        var bi = order.indexOf(beats[i].getAttribute('data-beat'));
        beats[i].className = bi < ci ? 'done' : bi === ci ? 'now' : '';
    }
}

function symaRenderRollStage() {
    var note = syma.prompt > 0
        ? (syma.nextRoll ? 'This roll is special: ' + syma.nextRoll.note : 'Roll to see what the Vampire does next.')
        : 'Your first roll counts from Prompt ' + syma.start + '.';
    if (symaIsMulti()) note = syma.currentName + '’s turn — pass the device and roll. ' + note;
    setText('symaRollNote', note);
    var w = syma.opts.worm;
    var wn = el('symaWormNote');
    if (wn) {
        if (w) {
            var cell = syma.nights.length + 1;
            wn.hidden = false;
            wn.textContent = 'The Worm: cell ' + Math.min(cell, w.len) + ' of ' + w.len;
        } else wn.hidden = true;
    }
}

function symaRollNow() {
    if (!syma || syma.ended) return;
    symaPushUndo();
    var r = TYOV.rollDice({}, null);
    var move = r.diff, note = '', target;
    if (syma.nextRoll && syma.nextRoll.kind === 'd10from') {
        move = r.d10_1;
        target = TYOV.symaNextPrompt(syma.nextRoll.from, move, syma.visits);
        note = 'd10 = ' + r.d10_1 + ', counted from Prompt ' + syma.nextRoll.from;
        syma.nextRoll = null;
    } else if (syma.nextRoll && syma.nextRoll.kind === 'base') {
        target = TYOV.symaNextPrompt(syma.nextRoll.from, move, syma.visits);
        note = 'd10 ' + r.d10_1 + ' − d6 ' + r.d6 + ' = ' + (move >= 0 ? '+' : '') + move + ', counted from Prompt ' + syma.nextRoll.from;
        syma.nextRoll = null;
    } else {
        target = TYOV.symaNextPrompt(syma.prompt, move, syma.visits, syma.start);
        note = 'd10 ' + r.d10_1 + ' − d6 ' + r.d6 + ' = ' + (move >= 0 ? '+' : '') + move;
    }
    var zero = move === 0;
    symaShowDice(r);
    symaGoPrompt(target, note);
    if (zero) { syma.turn.zero = true; symaRenderNight(); symaPersist(); }
    playSound('dice');
    cue('roll');
}
function symaShowDice(r) {
    var box = el('symaDice');
    if (!box) return;
    box.innerHTML = dieFace(r.d10_1, 'd10') + '<span class="die-op">−</span>' + dieFace(r.d6, 'd6') +
        '<span class="die-net">= ' + (r.diff >= 0 ? '+' : '') + r.diff + '</span>';
}
function symaGoPrompt(n, note) {
    var visits = syma.visits[n] || 0;
    syma.prompt = n;
    syma.turn = { stage: 'read', tier: TYOV.symaTier(visits), option: null, done: [], change: 0, free: false, roll: note || '' };
    syma.visits[n] = visits + 1;
    symaRenderAll();
    symaPersist();
    setPageScroll(0);
    announce('Prompt ' + n + syma.turn.tier);
}

function symaRenderRead() {
    var e = symaCurrentEntry() || { text: '' };
    var tier = syma.turn.tier;
    el('symaSeal').innerHTML = '<span class="seal-num">' + syma.prompt + '</span><span class="seal-tier">' + tier + '</span>';
    var use = document.querySelector('#symaVignette use');
    if (use) use.setAttribute('href', '#art-v-' + TYOV.promptVignette(e.text));
    setText('symaRollLine', syma.turn.roll || '');
    el('symaPromptText').innerHTML = escapeHtml(e.text).replace(/\n/g, '<br>');
    setText('symaAltBadge', e.alt ? 'Alternative Prompt ' + e.alt : '');
    var opts = el('symaOptions');
    if (e.options && e.options.length) {
        opts.innerHTML = '<p class="opt-head">How do you react? <b>Choose one</b> — it decides the Change you make.</p>' + e.options.map(function (o, i) {
            var sp = symaSplit(o);
            return '<button type="button" class="opt-card' + (syma.turn.option === i ? ' is-on' : '') + '" onclick="symaChooseOption(' + i + ')">' +
                '<span class="opt-n">' + (i + 1) + '</span><span class="opt-story">' + escapeHtml(sp.story) + '</span>' +
                (sp.rules ? '<span class="opt-rules">' + escapeHtml(sp.rules) + '</span>' : '') + '</button>';
        }).join('');
        el('symaReadNext').hidden = true;
    } else {
        opts.innerHTML = '';
        el('symaReadNext').hidden = false;
    }
    var w = syma.opts.worm;
    var wbox = el('symaWormRead');
    if (wbox) {
        var notes = w ? TYOV.symaWormCell(w, syma.nights.length + 1) : [];
        wbox.hidden = !notes || !notes.length;
        if (notes && notes.length) {
            wbox.innerHTML = '<b>The Worm</b> ' + notes.map(function (n) {
                var extra = '';
                if (n.kind === 'arrow') {
                    var back = syma.nights[n.to - 1];
                    if (back) extra = ' (Prompt ' + back.prompt + back.tier + ': “' + escapeHtml(back.text.slice(0, 80)) + '…”)';
                }
                return '<span class="worm-note worm-' + n.kind + '">' + escapeHtml(n.text) + extra + '</span>';
            }).join(' ');
        }
    }
}
function symaChooseOption(i) {
    syma.turn.option = i;
    symaAfterRead();
}
function symaAfterRead() {
    var fx = TYOV.symaEffects(symaEffectText());
    var hasDo = symaDoSteps(fx).length > 0 || syma.opts.speedrun;
    syma.turn.stage = hasDo ? 'do' : 'write';
    if (!hasDo && fx.noWrite) syma.turn.stage = 'do';
    symaRenderNight();
    symaPersist();
    setPageScroll(0);
}

// ---- Do: the option's effects as tappable steps ----
function symaDoSteps(fx) {
    var s = [];
    // A step the Prompt makes conditional says so ("If you lie or use violence…").
    var onlyIf = function (title, c) { return c ? title + ' — only if ' + c.replace(/\s+/g, ' ').trim() : title; };
    var cond = fx.cond || {};
    if (fx.skulls) s.push({ k: 'skulls', title: onlyIf(fx.skulls === 1 ? 'Take a Skull' : 'Take ' + fx.skulls + ' Skulls', cond.skulls), run: 'symaAddSkulls(' + fx.skulls + ')', icon: 'i-skull' });
    // 28c: "…or randomly choose another third tier Prompt from this game book."
    if (/\bthird tier Prompt\b/i.test(symaEffectText())) s.push({ k: 'alt3', title: 'Draw another third-tier Prompt instead', run: 'symaSwapPrompt()', icon: 'i-shuffle', keep: true });
    if (fx.coffin || (syma.opts.speedrun && !syma.ended)) s.push({ k: 'coffin', title: onlyIf('Check the Coffin', fx.coffin && cond.coffin), run: 'symaOpenCoffin()', icon: 'i-warn', keep: true });
    if (fx.removeSkulls) s.push({ k: 'remove', title: (/if you survive/i.test(symaEffectText()) ? 'If you survived: remove ' : 'Remove ') + fx.removeSkulls + (fx.removeSkulls === 1 ? ' Skull' : ' Skulls'), run: 'symaAddSkulls(-' + fx.removeSkulls + ')', icon: 'i-skull' });
    fx.relSkulls.forEach(function (r, i) {
        if (r.n === 'd10') {
            s.push({ k: 'rel' + i, title: 'Roll a d10 and give a Relationship that many Skulls', run: 'symaRelSkullsD10(\'rel' + i + '\')', icon: 'i-die', keep: true });
            return;
        }
        var label = (r.n > 0 ? 'Add ' + r.n : 'Remove ' + (-r.n)) + (Math.abs(r.n) === 1 ? ' Skull' : ' Skulls') + (r.each ? ' to each Relationship' : (r.n > 0 ? ' to a Relationship' : ' from a Relationship'));
        s.push({ k: 'rel' + i, title: label, run: r.each ? 'symaRelSkullsAll(' + r.n + ',\'rel' + i + '\')' : 'symaRelSkullsPick(' + r.n + ',\'rel' + i + '\')', icon: 'i-people', keep: true });
    });
    if (fx.clearRelSkulls) s.push({ k: 'clearRel', title: 'Remove all Skulls from a Relationship', run: 'symaRelClearPick()', icon: 'i-people', keep: true });
    if (fx.createRel) s.push({ k: 'createRel', title: 'Create ' + (fx.createRel[0] === 'any' ? 'a' : fx.createRel.map(function (k) { return (/^[aeiou]/i.test(k) ? 'an ' : 'a ') + k; }).join(' or ')) + ' Relationship' + (fx.createSkulls ? ' with ' + fx.createSkulls + ' Skulls' : ''), run: 'symaNewRel(\'' + (fx.createRel[0] === 'any' ? 'mundane' : fx.createRel[0]) + '\',\'createRel\'' + (fx.createSkulls ? ',' + fx.createSkulls : '') + ')', icon: 'i-person-plus', keep: true });
    // 73c (the device), 1c ("two new Relationships"): a second one.
    if (fx.createRel2) s.push({ k: 'createRel2', title: 'Create another ' + (fx.createRel2[0] === 'any' ? '' : fx.createRel2.join(' or ') + ' ') + 'Relationship', run: 'symaNewRel(\'' + (fx.createRel2[0] === 'any' ? 'mundane' : fx.createRel2[0]) + '\',\'createRel2\')', icon: 'i-person-plus', keep: true });
    if (fx.setSkulls) s.push({ k: 'setSkullsN', title: 'Set your Skulls to ' + fx.setSkulls, run: 'symaSetSkullsTo(' + fx.setSkulls + ')', icon: 'i-skull', keep: true });
    if (fx.sendAway) s.push({ k: 'safe', title: 'Send a Relationship away to safety', run: 'symaSafePick()', icon: 'i-people', keep: true });
    if (fx.eraseRel) s.push({ k: 'erase', title: 'Erase a Relationship — they never existed', run: 'symaErasePick()', icon: 'i-people', keep: true });
    if (fx.story) s.push({ k: 'story', title: 'The Vampire Tells a Story', run: 'symaTellStory()', icon: 'i-eye' });
    if (fx.setSkullsD10) s.push({ k: 'setSkulls', title: 'Roll a d10: that is your Skulls now', run: 'symaSetSkullsD10()', icon: 'i-die', keep: true });
    if (fx.addD6) s.push({ k: 'addD6', title: 'Add a hidden d6 to the Coffin', run: 'symaAddD6()', icon: 'i-die', keep: true });
    if (fx.rollFrom) s.push({ k: 'rollFrom', title: 'Next roll: one d10, counted from Prompt ' + fx.rollFrom, run: 'symaSetRollFrom(' + fx.rollFrom + ')', icon: 'i-die', keep: true });
    if (fx.goBack3d10) s.push({ k: 'back3', title: 'If you free it: roll 3d10 and go back that many Prompts', run: 'symaGoBack3d10()', icon: 'i-die', keep: true });
    var rem = TYOV.symaReminders(symaEffectText());
    if (rem.length) s.push({ k: 'remind', title: 'Remind me: ' + rem.map(symaReminderWhen).join('; '), run: 'symaAddReminders()', icon: 'i-bell', keep: true });
    if (fx.countFrom) s.push({ k: 'countFrom', title: 'Next roll: count from Prompt ' + fx.countFrom, run: 'symaSetCountFrom(' + fx.countFrom + ')', icon: 'i-die', keep: true });
    if (fx.proxy) s.push({ k: 'proxy', title: 'From now on you may Check the Coffin for a Relationship instead of yourself', run: 'symaSetProxy()', icon: 'i-people', keep: true });
    if (fx.lasting && !fx.proxy) s.push({ k: 'lasting', title: 'Keep this as a lasting rule', run: 'symaKeepLasting()', icon: 'i-bell', keep: true });
    if (fx.strikeReplace) s.push({ k: 'strike', title: 'Strike an earlier ' + fx.strikeReplace.from.map(symaTypeLabel).join(' or ') + ' and replace it', run: 'symaStartStrike()', icon: 'i-quill' });
    return s;
}
function symaRenderDo() {
    var fx = TYOV.symaEffects(symaEffectText());
    var steps = symaDoSteps(fx);
    var done = syma.turn.done;
    var sp = symaSplit(symaInstruction());
    setText('symaDoRules', sp.rules || sp.story);
    el('symaDoCards').innerHTML = steps.map(function (st) {
        var isDone = done.indexOf(st.k) !== -1;
        return '<div class="step-card' + (isDone ? ' is-done' : '') + '"><button type="button" class="step-main" onclick="' + st.run + (st.keep ? '' : '; symaMark(\'' + st.k + '\')') + '">' +
            ico(st.icon, 'step-ico') + '<span class="step-title">' + escapeHtml(st.title) + '</span></button>' +
            '<button type="button" class="step-tick" aria-label="Mark done" onclick="symaMark(\'' + st.k + '\')">' + ico('i-check') + '</button></div>';
    }).join('');
    var endBox = el('symaEndChoices');
    var showEnd = fx.ending || fx.rtn || fx.goTo;
    endBox.hidden = !showEnd;
    if (showEnd) {
        endBox.innerHTML = (fx.ending ? '<button class="btn-strike" onclick="symaEndGame(\'The Prompt ended the story.\')">End the game</button>' : '') +
            (fx.rtn ? '<button class="btn-strike" onclick="symaStartRtn(' + (typeof fx.rtn === 'number' ? fx.rtn : 0) + ')">Return to Normal</button>' : '') +
            (fx.goTo && !fx.rtn ? '<button class="btn-strike" onclick="symaJumpBase(' + fx.goTo + ')">Go back to Prompt ' + fx.goTo + '</button>' : '');
    }
    var nx = el('symaDoNext');
    nx.textContent = fx.noWrite ? 'Done for tonight →' : 'Write →';
    // A sticky button would sit over the ending buttons on a phone.
    nx.classList.toggle('no-stick', !!showEnd);
}
function symaMark(k) {
    if (syma.turn.done.indexOf(k) === -1) { syma.turn.done.push(k); cue('tick'); }
    symaRenderDo();
    symaPersist();
}
function symaDoNext() {
    var fx = TYOV.symaEffects(symaEffectText());
    if (fx.noWrite && !fx.strikeReplace) { symaFinishNight(null); return; }
    syma.turn.stage = 'write';
    symaRenderNight();
    symaPersist();
    setPageScroll(0);
}

function symaAddSkulls(n) {
    symaPushUndo();
    syma.skulls = Math.max(0, syma.skulls + n);
    cue(n > 0 ? 'lose' : 'tick');
    symaRenderAll();
    symaPersist();
    symaCheckBecome();
}
function symaRelSkullsAll(n, key) {
    showConfirm({
        title: (n > 0 ? 'Add ' : 'Remove ') + Math.abs(n) + ' Skull' + (Math.abs(n) === 1 ? '' : 's') + ' to every Relationship?',
        message: 'Applies to everyone still in play.',
        confirmLabel: 'Apply',
        onConfirm: function () {
            symaPushUndo();
            syma.rels.forEach(function (r) { if (!r.gone && !(n > 0 && r.safe)) r.skulls = Math.max(0, r.skulls + n); });
            symaMark(key);
            symaRenderAll();
            symaPersist();
        }
    });
}
function symaRelSkullsPick(n, key) {
    var alive = syma.rels.filter(function (r) { return !r.gone; });
    setText('editSheetTitle', (n > 0 ? 'Add ' : 'Remove ') + Math.abs(n) + ' Skull' + (Math.abs(n) === 1 ? '' : 's'));
    el('editSheetBody').innerHTML = (alive.length ? alive.map(function (r) {
        var shut = n > 0 && r.safe;
        return '<button type="button" class="tp-row"' + (shut ? ' disabled' : '') + ' onclick="symaRelSkullsOne(\'' + r.id + '\',' + n + ',\'' + key + '\')"><b>' + escapeHtml(r.name) + '</b> ' + symaSkullsHtml(r.skulls, 'skulls-sm') + (shut ? ' <i>safe away — no more Skulls</i>' : '') + '</button>';
    }).join('') : '<p class="empty-note">No Relationships in play.</p>') +
        '<div class="sheet-actions"><button class="btn-strike" onclick="symaNewRel(\'mundane\')">+ New Relationship</button><button class="btn-strike" onclick="closeEditSheet()">Cancel</button></div>';
    openEditSheetEl();
}
// 26b: "Remove all Skulls from that Relationship".
function symaRelClearPick() {
    var alive = syma.rels.filter(function (r) { return !r.gone; });
    setText('editSheetTitle', 'Remove all Skulls');
    el('editSheetBody').innerHTML = (alive.length ? alive.map(function (r) {
        return '<button type="button" class="tp-row" onclick="symaRelSkullsOne(\'' + r.id + '\',' + (-r.skulls) + ',\'clearRel\')"><b>' + escapeHtml(r.name) + '</b> ' + symaSkullsHtml(r.skulls, 'skulls-sm') + '</button>';
    }).join('') : '<p class="empty-note">No Relationships in play.</p>') +
        '<div class="sheet-actions"><button class="btn-strike" onclick="closeEditSheet()">Cancel</button></div>';
    openEditSheetEl();
}
function symaSetSkullsTo(n) {
    symaPushUndo();
    syma.skulls = n;
    symaMark('setSkullsN');
    symaRenderAll();
    symaPersist();
}
function symaErasePick() {
    setText('editSheetTitle', 'Erase a Relationship');
    el('editSheetBody').innerHTML = '<p class="section-help is-open">They never existed: they leave the cast entirely (Undo can bring them back).</p>' +
        syma.rels.map(function (r) {
            return '<button type="button" class="tp-row" onclick="symaEraseRel(\'' + r.id + '\')"><b>' + escapeHtml(r.name) + '</b> <i>' + escapeHtml(r.desc) + '</i></button>';
        }).join('') + '<div class="sheet-actions"><button class="btn-strike" onclick="closeEditSheet()">Cancel</button></div>';
    openEditSheetEl();
}
function symaEraseRel(id) {
    symaPushUndo();
    syma.rels = syma.rels.filter(function (r) { return r.id !== id; });
    closeEditSheet();
    symaMark('erase');
    symaRenderAll();
    symaPersist();
}
// 59a: send a Relationship away to safety — no more Skulls, and the Vampire
// can't take them (no Coffin check for them).
function symaSafePick() {
    var alive = syma.rels.filter(function (r) { return !r.gone && !r.safe; });
    setText('editSheetTitle', 'Send a Relationship away');
    el('editSheetBody').innerHTML = '<p class="section-help is-open">They gain no more Skulls and the Vampire cannot take them. You can still write about them.</p>' +
        (alive.length ? alive.map(function (r) {
            return '<button type="button" class="tp-row" onclick="symaSendAway(\'' + r.id + '\')"><b>' + escapeHtml(r.name) + '</b> ' + symaSkullsHtml(r.skulls, 'skulls-sm') + '</button>';
        }).join('') : '<p class="empty-note">No Relationships in play.</p>') +
        '<div class="sheet-actions"><button class="btn-strike" onclick="closeEditSheet()">Cancel</button></div>';
    openEditSheetEl();
}
function symaSendAway(id) {
    symaPushUndo();
    var r = symaRel(id);
    if (r) r.safe = true;
    closeEditSheet();
    symaMark('safe');
    symaRenderAll();
    symaPersist();
}
function symaRelSkullsD10(key) {
    var n = symaRoll(10);
    toast('d10 = ' + n + '.', 'info');
    symaRelSkullsPick(n, key);
}
function symaRelSkullsOne(id, n, key) {
    symaPushUndo();
    var r = symaRel(id);
    if (r && !(n > 0 && r.safe)) r.skulls = Math.max(0, r.skulls + n);
    closeEditSheet();
    symaMark(key);
    symaRenderAll();
    symaPersist();
}
function symaRel(id) { return syma.rels.filter(function (r) { return r.id === id; })[0]; }
function symaSetSkullsD10() {
    symaPushUndo();
    var d = symaRoll(10);
    syma.skulls = d;
    symaMark('setSkulls');
    toast('d10 = ' + d + '. You now have ' + d + ' Skulls.', 'info');
    symaRenderAll();
    symaPersist();
}
function symaAddD6() {
    symaPushUndo();
    if (!syma.coffinD6) { syma.coffin.push(symaRoll(6)); syma.coffinD6 = true; }
    symaMark('addD6');
    toast('A d6 joins the d10 in the Coffin. Both count when you Check it.', 'info');
    symaPersist();
}
function symaSetRollFrom(n) {
    syma.nextRoll = { kind: 'd10from', from: n, note: 'roll one d10 and count from Prompt ' + n + '.' };
    symaMark('rollFrom');
    symaPersist();
}
function symaGoBack3d10() {
    var a = symaRoll(10), b = symaRoll(10), c = symaRoll(10);
    var target = Math.max(1, syma.prompt - (a + b + c));
    showConfirm({
        title: 'You free the Vampire',
        message: 'Three d10: ' + a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + '. Go back to Prompt ' + target + '?',
        confirmLabel: 'Go to Prompt ' + target,
        onConfirm: function () { symaPushUndo(); symaFinishNight(null, true); symaGoPrompt(target, 'Freed: back ' + (a + b + c)); }
    });
}
// ---- Timed reminders ("during the next Prompt", "five Prompts from now"…) ----
function symaReminderWhen(r) {
    if (r.kind === 'zero') return 'the next time you roll a zero';
    if (r.kind === 'story') return 'the next time the Vampire Tells a Story';
    if (r.kind === 'at') return r.n + (r.n === 1 ? ' Prompt' : ' Prompts') + ' from now';
    return r.n === 1 ? 'during the next Prompt' : 'for the next ' + r.n + ' Prompts';
}
function symaAddReminders() {
    symaPushUndo();
    var from = syma.prompt + syma.turn.tier;
    TYOV.symaReminders(symaEffectText()).forEach(function (r) {
        syma.reminders.push({ id: symaId(), kind: r.kind, n: r.n, text: r.text, from: from, created: syma.nights.length });
    });
    symaMark('remind');
    symaRenderAll();
    symaPersist();
}
// Is a reminder in force on the night being played now?
function symaReminderActive(r) {
    var cur = syma.nights.length; // index of tonight
    if (r.kind === 'span') return cur > r.created && cur <= r.created + r.n;
    if (r.kind === 'at') return cur === r.created + r.n;
    if (r.kind === 'zero') return !!syma.turn.zero && cur > r.created;
    return false;
}
function symaRenderReminders() {
    var box = el('symaRemind');
    if (!box) return;
    var stage = syma.turn.stage;
    var list = (syma.reminders || []).filter(symaReminderActive);
    box.hidden = !list.length || stage === 'roll' || !!syma.ended;
    box.innerHTML = list.map(function (r) {
        return '<li>' + ico('i-bell') + '<span><b>From Prompt ' + escapeHtml(r.from) + ':</b> ' + escapeHtml(r.text) + '</span>' +
            '<button class="mini" aria-label="Dismiss" onclick="symaDropReminder(\'' + r.id + '\')">×</button></li>';
    }).join('');
}
function symaDropReminder(id) {
    symaPushUndo();
    syma.reminders = syma.reminders.filter(function (r) { return r.id !== id; });
    symaRenderAll();
    symaPersist();
}
// After a night is kept: drop reminders whose last night has passed.
function symaExpireReminders(wasZero) {
    var done = syma.nights.length;
    syma.reminders = (syma.reminders || []).filter(function (r) {
        if (r.kind === 'span' || r.kind === 'at') return done < r.created + r.n + 1;
        if (r.kind === 'zero') return !(wasZero && done - 1 > r.created);
        return true;
    });
}
function symaSetCountFrom(n) {
    syma.nextRoll = { kind: 'base', from: n, note: 'count your roll from Prompt ' + n + '.' };
    symaMark('countFrom');
    symaPersist();
}

function symaSetProxy() {
    symaPushUndo();
    syma.proxy = true;
    if (syma.lasting.indexOf('You may Check the Coffin for a Relationship instead of yourself.') === -1) {
        syma.lasting.push('You may Check the Coffin for a Relationship instead of yourself.');
    }
    symaMark('proxy');
    symaRenderAll();
}
function symaKeepLasting() {
    var sp = symaSplit(symaInstruction());
    var t = (sp.rules || sp.story).replace(/\s+/g, ' ').trim();
    symaPushUndo();
    if (syma.lasting.indexOf(t) === -1) syma.lasting.push('Prompt ' + syma.prompt + syma.turn.tier + ': ' + t);
    symaMark('lasting');
    symaRenderAll();
}

// ---- The Coffin ----
function symaOpenCoffin(forRel) {
    var who = forRel || 'me';
    var alive = syma.rels.filter(function (r) { return !r.gone && !r.safe; });
    var canTrust = TYOV.symaEligibleArcs(syma.arcs, ['trust']).length > 0;
    setText('editSheetTitle', 'Check the Coffin');
    el('editSheetBody').innerHTML =
        '<div class="coffin-art" aria-hidden="true">' + ico('i-warn', 'coffin-ico') + '</div>' +
        '<label class="coffin-who">Whose story is at stake? <select id="coffinWho">' +
            '<option value="me">' + escapeHtml(syma.currentName || 'You') + ' (' + syma.skulls + ' Skulls)</option>' +
            alive.map(function (r) { return '<option value="' + r.id + '"' + (r.id === who ? ' selected' : '') + '>' + escapeHtml(r.name) + ' (' + r.skulls + ' Skulls)</option>'; }).join('') +
        '</select></label>' +
        (syma.proxy ? '<p class="section-help is-open">A lasting rule lets you Check for a Relationship instead of yourself.</p>' : '') +
        '<p class="coffin-rule">The hidden die is compared to the Skulls. Lower than the Skulls, and the Vampire ends that story.</p>' +
        '<div id="coffinResult" class="coffin-result"></div>' +
        '<div class="sheet-actions" id="coffinActs"><button onclick="symaRevealCoffin()">Open the Coffin</button>' +
            (canTrust ? '<button class="btn-strike" onclick="symaDestroyInstead()">Destroy the Vampire instead</button>' : '') +
            '<button class="btn-strike" onclick="closeEditSheet()">Not yet</button></div>';
    openEditSheetEl();
}
function symaRevealCoffin() {
    var who = val('coffinWho');
    var rel = who === 'me' ? null : symaRel(who);
    var skulls = rel ? rel.skulls : syma.skulls;
    var res = TYOV.symaCoffin(syma.coffin, skulls);
    symaPushUndo();
    var faces = syma.coffin.map(function (d, i) { return dieFace(d, syma.opts.speedrun || i > 0 ? 'd6' : 'd10'); }).join('<span class="die-op">+</span>');
    var name = rel ? rel.name : (syma.currentName || 'You');
    el('coffinResult').innerHTML = '<div class="coffin-dice">' + faces + '<span class="die-net">' + res.total + ' vs ' + skulls + ' Skulls</span></div>' +
        '<p class="coffin-verdict ' + (res.fail ? 'is-fail' : 'is-pass') + '">' + (res.fail
            ? escapeHtml(name) + (rel ? '’s story ends here. How did the Vampire do it?' : ': the Vampire ends your story.')
            : escapeHtml(name) + ' survives — this time.') + '</p>';
    // Reroll the hidden die (and the d6 if one joined it) and close the lid.
    syma.coffin = syma.coffin.map(function (d, i) { return symaRoll(syma.opts.speedrun || i > 0 ? 6 : 10); });
    if (!rel && !res.fail) syma.survived++;
    if (rel && res.fail) rel.gone = true;
    symaMark('coffin');
    cue(res.fail ? 'forget' : 'check');
    el('coffinActs').innerHTML = res.fail && !rel
        ? (syma.opts.speedrun ? '<button onclick="closeEditSheet(); symaNewVictim()">A new victim…</button>' : '<button onclick="closeEditSheet(); symaEndGame(\'The Coffin was checked and the Vampire ended your story.\', true)">The story ends</button>') +
          '<button class="btn-strike" onclick="closeEditSheet()">Write it first</button>'
        : '<button onclick="closeEditSheet()">Close the Coffin</button>';
    if (res.fail && !rel) syma.dying = true;
    symaRenderAll();
    symaPersist();
    if (!rel && !res.fail) symaCheckBecome();
}
// Rules: with an Arc ending in a Trust you may destroy the Vampire instead of
// Checking the Coffin — Change that Trust into anything, then Return to Normal.
function symaDestroyInstead() {
    closeEditSheet();
    symaPushUndo();
    syma.turn.destroy = true;
    syma.turn.stage = 'write';
    symaRenderNight();
    symaPersist();
    toast('Write how your Character destroys the Vampire — it Changes a Trust.', 'info');
}
function symaCheckBecome() {
    var need = syma.opts.becomeAfter;
    if (!need || syma.became || syma.survived < need) return;
    syma.became = true;
    symaPersist();
    showConfirm({
        title: 'You have become a vampire',
        message: 'You survived ' + syma.survived + ' Coffin checks — the condition you set. End the story here, or keep playing as what you have become?',
        confirmLabel: 'End the story', cancelLabel: 'Keep playing',
        onConfirm: function () { symaEndGame('Your Character became a vampire.'); }
    });
}
function symaNewVictim() {
    setText('editSheetTitle', 'A new victim');
    el('editSheetBody').innerHTML = '<p class="section-help is-open">Victim Speedrun: the Vampire moves on. Name the next person in its path; play continues from this Prompt.</p>' +
        '<input type="text" id="victimName" placeholder="Their name">' +
        '<textarea id="victimLife" class="autogrow" rows="3" placeholder="Who are they? (a Life Experience that begins a new Arc)"></textarea>' +
        '<div class="sheet-actions"><button onclick="symaSaveVictim()">Begin</button></div>';
    openEditSheetEl();
}
function symaSaveVictim() {
    var name = val('victimName').trim();
    var life = val('victimLife').trim();
    if (!name || !life) { toast('Name them and write who they are.', 'warn'); return; }
    symaPushUndo();
    syma.victims.push(syma.currentName || 'Unnamed');
    syma.currentName = name;
    setVal('currentName', name);
    syncNameDisplay();
    syma.skulls = 2;
    syma.dying = false;
    syma.arcs.push({ id: symaId(), exps: [{ id: symaId(), type: 'life', text: life, night: syma.nights.length }] });
    closeEditSheet();
    symaRenderAll();
    symaPersist();
}

// ---- Tell a Story: picture + word cards in place of the book's collages ----
var storyCards = [];
function symaTellStory() {
    storyCards = [0, 1, 2].map(symaStoryCard);
    symaRenderStory();
    openEditSheetEl();
}
function symaStoryCard() {
    var w = rollMeaning(meaningTable);
    return { art: VIGNETTE_KEYS[Math.floor(Math.random() * VIGNETTE_KEYS.length)], word: w.word };
}
function symaRenderStory() {
    setText('editSheetTitle', 'The Vampire Tells a Story');
    var due = (syma.reminders || []).filter(function (r) { return r.kind === 'story'; });
    el('editSheetBody').innerHTML = '<p class="section-help is-open">Three fragments. Tap one to draw another. Let them suggest the story it tells.</p>' +
        due.map(function (r) { return '<p class="story-due">' + ico('i-bell') + ' <b>From Prompt ' + escapeHtml(r.from) + ':</b> ' + escapeHtml(r.text) + '</p>'; }).join('') +
        '<div class="story-cards">' + storyCards.map(function (c, i) {
            return '<button type="button" class="story-card" onclick="symaRedrawStory(' + i + ')"><svg class="story-art" viewBox="0 0 160 56" aria-hidden="true"><use href="#art-v-' + c.art + '"/></svg>' +
                '<span class="story-word">' + escapeHtml(c.word) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="sheet-actions"><button onclick="symaUseStory()">Use these words</button><button class="btn-strike" onclick="closeEditSheet()">Done</button></div>';
}
function symaRedrawStory(i) { storyCards[i] = symaStoryCard(); symaRenderStory(); }
function symaUseStory() {
    if ((syma.reminders || []).some(function (r) { return r.kind === 'story'; })) {
        symaPushUndo();
        syma.reminders = syma.reminders.filter(function (r) { return r.kind !== 'story'; });
    }
    var ta = el('symaWriteText');
    var words = storyCards.map(function (c) { return c.word; }).join(', ');
    if (ta && syma.turn.stage === 'write') insertAtCaret(ta, words);
    else { syma.turn.story = words; toast('Story fragments: ' + words, 'info'); }
    if (syma.turn.done.indexOf('story') === -1) syma.turn.done.push('story');
    closeEditSheet();
    symaPersist();
}

// ---- Write: Change an Experience ----
function symaWriteChoices() {
    if (syma.turn.destroy) return [{ from: ['trust'], to: 'any', destroy: true }];
    if (syma.rtn || syma.rtnRolling) return [{ from: 'any', to: ['life'] }];
    var fx = TYOV.symaEffects(symaEffectText());
    if (fx.strikeReplace && syma.turn.strike) return [{ strike: true, from: fx.strikeReplace.from, to: fx.strikeReplace.to }];
    var ch = TYOV.symaParseChanges(symaInstruction());
    return ch.length ? ch : [{ from: 'any', to: 'any', noRule: true }];
}
function symaRenderWrite() {
    var choices = symaWriteChoices();
    var ci = Math.min(syma.turn.change || 0, choices.length - 1);
    var c = choices[ci];
    var free = !!syma.turn.free;
    // Which change (when an option offers two, e.g. "…or…").
    el('symaChangeChips').innerHTML = choices.length > 1 ? choices.map(function (x, i) {
        return '<button type="button" class="chip-btn' + (i === ci ? ' is-on' : '') + '" onclick="symaPickChange(' + i + ')">' + symaChangeLabel(x) + '</button>';
    }).join('') : '';
    setText('symaChangeRule', free ? 'Answer however you like — under any Arc, any type. This costs 2 Skulls.' : symaChangeLabel(c));
    var targets = c.to === 'any' || free ? TYOV.SYMA_TYPES : c.to;
    if (targets.indexOf(syma.turn.type) === -1) syma.turn.type = targets[0];
    el('symaTypeChips').innerHTML = targets.map(function (t) {
        return '<button type="button" class="type-chip-x xp-' + t + (syma.turn.type === t ? ' is-on' : '') + '" onclick="symaPickType(\'' + t + '\')" title="' + escapeHtml(SYMA_TYPE_HINT[t]) + '">' + symaTypeLabel(t) + '</button>';
    }).join('');
    setText('symaTypeHint', SYMA_TYPE_HINT[syma.turn.type] || '');
    // Where it goes.
    var arcsBox = el('symaWriteArcs');
    var eligible = c.newArc ? [] : c.strike ? [] : (free ? syma.arcs.map(function (a) { return a.id; }) : TYOV.symaEligibleArcs(syma.arcs, c.from));
    if (c.newArc) {
        syma.turn.arc = 'new';
        arcsBox.innerHTML = '<div class="arc-pick is-on is-new">' + ico('i-sparkle') + '<span>A new Arc</span></div>';
    } else if (c.strike) {
        arcsBox.innerHTML = symaStrikeTargets(c.from);
    } else {
        if (eligible.indexOf(syma.turn.arc) === -1) syma.turn.arc = eligible[0] || null;
        arcsBox.innerHTML = syma.arcs.map(function (a, i) {
            var last = a.exps[a.exps.length - 1];
            var ok = eligible.indexOf(a.id) !== -1;
            return '<button type="button" class="arc-pick' + (ok ? '' : ' is-off') + (syma.turn.arc === a.id ? ' is-on' : '') + '"' + (ok ? ' onclick="symaPickArc(\'' + a.id + '\')"' : ' disabled') + '>' +
                '<span class="arc-n">Arc ' + (i + 1) + '</span>' +
                (last ? '<span class="xp-tag xp-' + last.type + '">' + symaTypeLabel(last.type) + '</span><span class="arc-last">' + escapeHtml(last.text.slice(0, 110)) + (last.text.length > 110 ? '…' : '') + '</span>' : '') +
                '</button>';
        }).join('');
    }
    var none = !c.newArc && !c.strike && !eligible.length;
    el('symaNoFit').hidden = !(none && !free);
    el('symaFreeLink').hidden = free || !!c.newArc || !!syma.rtn || !!syma.rtnRolling || !!syma.turn.destroy;
    el('symaFreeLink').textContent = 'None of these fits — write freely (+2 Skulls)';
    var ce = symaCurrentEntry();
    el('symaBackOpt').hidden = !(ce && ce.options && ce.options.length > 1) || !!syma.turn.destroy || !!syma.rtnRolling;
    var e = symaCurrentEntry();
    el('symaWritePrompt').textContent = e ? 'Prompt ' + syma.prompt + syma.turn.tier + ': ' + (e.options && syma.turn.option != null ? symaSplit(e.options[syma.turn.option]).story : e.text.split('\n')[0]) : '';
    autoGrow(el('symaWriteText'));
}
function symaChangeLabel(c) {
    if (c.strike) return 'Strike an earlier ' + c.from.map(symaTypeLabel).join('/') + ' → ' + c.to.map(symaTypeLabel).join('/');
    if (c.newArc) return 'Begin a new Arc with ' + (c.to === 'any' ? 'any Experience' : c.to.map(symaTypeLabel).join(' or '));
    if (c.noRule) return 'Change any Experience (this option names no Change)';
    var from = c.from === 'any' ? 'any Experience' : c.from.map(symaTypeLabel).join(' or ');
    var to = c.to === 'any' ? 'any Experience' : c.to.map(symaTypeLabel).join(' or ');
    return (c.destroy ? 'Destroy the Vampire: ' : '') + 'Change ' + from + ' → ' + to;
}
function symaPickChange(i) { syma.turn.change = i; syma.turn.arc = null; symaRenderWrite(); }
function symaPickType(t) { syma.turn.type = t; symaRenderWrite(); }
function symaPickArc(id) { syma.turn.arc = id; symaRenderWrite(); }
function symaBackToRead() {
    var e = symaCurrentEntry();
    if (!e || !e.options) return;
    syma.turn.stage = 'read';
    syma.turn.option = null;
    symaRenderNight();
}
function symaFreeWrite() { syma.turn.free = true; syma.turn.arc = null; symaRenderWrite(); }
function symaStartStrike() {
    syma.turn.strike = true;
    syma.turn.stage = 'write';
    symaRenderNight();
}
function symaStrikeTargets(from) {
    var html = '';
    syma.arcs.forEach(function (a, ai) {
        a.exps.forEach(function (x) {
            if (x.struck || from.indexOf(x.type) === -1) return;
            html += '<button type="button" class="arc-pick' + (syma.turn.arc === x.id ? ' is-on' : '') + '" onclick="symaPickArc(\'' + x.id + '\')">' +
                '<span class="arc-n">Arc ' + (ai + 1) + '</span><span class="xp-tag xp-' + x.type + '">' + symaTypeLabel(x.type) + '</span>' +
                '<span class="arc-last">' + escapeHtml(x.text.slice(0, 110)) + '</span></button>';
        });
    });
    return html || '<p class="empty-note">There is no such Experience to strike.</p>';
}

function symaKeepWrite() {
    var text = val('symaWriteText').trim();
    if (!text) { toast('Write the Experience first.', 'warn'); return; }
    var choices = symaWriteChoices();
    var c = choices[Math.min(syma.turn.change || 0, choices.length - 1)];
    var type = syma.turn.type;
    symaPushUndo();
    var nightNo = syma.nights.length + 1;
    var exp = { id: symaId(), type: type, text: text, night: nightNo };
    var arcIndex;
    if (c.strike) {
        var found = null;
        syma.arcs.forEach(function (a, ai) {
            a.exps.forEach(function (x, xi) { if (x.id === syma.turn.arc) found = { a: a, ai: ai, xi: xi, x: x }; });
        });
        if (!found) { toast('Choose the Experience to strike.', 'warn'); return; }
        found.x.struck = true;
        found.a.exps.splice(found.xi + 1, 0, exp);
        arcIndex = found.ai;
        // 70a: "Add two Skulls to any Relationship mentioned in the modified Experience."
    } else if (c.newArc || syma.turn.arc === 'new') {
        syma.arcs.push({ id: symaId(), exps: [exp] });
        arcIndex = syma.arcs.length - 1;
    } else {
        var arc = syma.arcs.filter(function (a) { return a.id === syma.turn.arc; })[0];
        if (!arc) { toast('Choose the Arc it grows from.', 'warn'); return; }
        arc.exps.push(exp);
        arcIndex = syma.arcs.indexOf(arc);
    }
    if (syma.turn.free) { syma.skulls += 2; toast('Written freely: +2 Skulls.', 'warn'); }
    setVal('symaWriteText', '');
    var destroyed = !!syma.turn.destroy;
    if (destroyed) syma.destroyed = true;
    symaFinishNight({ text: text, type: type, arc: arcIndex + 1, expId: exp.id });
    cue('keep');
    if (destroyed) symaStartRtn(0, 'The Vampire is destroyed.');
}

function symaFinishNight(rec, silent) {
    if (rec || syma.prompt) {
        syma.nights.push({ prompt: syma.prompt, tier: syma.turn.tier, option: syma.turn.option,
            text: rec ? rec.text : '', type: rec ? rec.type : '', arc: rec ? rec.arc : 0,
            player: symaIsMulti() ? syma.currentName : '' });
    }
    var wasZero = !!syma.turn.zero;
    syma.turn = { stage: 'roll', tier: null, option: null, done: [], change: 0, free: false, roll: '' };
    symaExpireReminders(wasZero);
    var w = syma.opts.worm;
    if (w && syma.nights.length >= w.len && !syma.ended) {
        symaEndGame('You reached the end of the Worm.');
        return;
    }
    if (syma.dying && symaIsMulti()) {
        // One Character's story ends; the table plays on while anyone is left.
        syma.dying = false;
        symaSyncCur();
        var gone = syma.players[syma.cur];
        gone.out = true;
        if (symaNextPlayer()) toast(gone.name + '’s story ends. ' + syma.currentName + ' plays on.', 'warn');
        else { symaEndGame('The Coffin has claimed everyone at the table.', true); return; }
    } else if (syma.dying) { syma.dying = false; symaEndGame('The Coffin was checked and the Vampire ended your story.', true); return; }
    else if (symaIsMulti() && !silent) symaNextPlayer();
    symaRenderAll();
    symaPersist();
    if (!silent) { setPageScroll(0); if (typeof playDawn === 'function') playDawn(); }
}

// ---- Ending & Return to Normal ----
function symaEndGame(reason, died) {
    symaPushUndo();
    // The ending names it when your Character destroyed the Vampire.
    if (syma.destroyed && !died && !/destroy/i.test(reason)) reason = 'You destroyed the Vampire. ' + reason;
    syma.ended = { reason: reason, died: !!died };
    syma.rtn = false;
    syma.turn.stage = 'roll';
    symaRenderAll();
    symaPersist();
    announce('The game is over.');
}
function symaStartRtn(base, why) {
    symaPushUndo();
    if (base) syma.prompt = base;
    syma.rtn = true;
    syma.rtnDone = [];
    syma.turn.stage = 'roll';
    symaRenderAll();
    symaPersist();
    if (why) toast(why + ' Life goes on.', 'info');
}
function symaJumpBase(n) {
    symaPushUndo();
    syma.prompt = n;
    symaFinishNight(null);
    toast('You continue from Prompt ' + n + '.', 'info');
}
function symaRenderRtn() {
    el('symaRtnArcs').innerHTML = syma.arcs.map(function (a, i) {
        var last = a.exps[a.exps.length - 1];
        var done = (syma.rtnDone || []).indexOf(a.id) !== -1;
        return '<div class="rtn-arc' + (done ? ' is-done' : '') + '"><span class="arc-n">Arc ' + (i + 1) + '</span>' +
            (last ? '<span class="xp-tag xp-' + last.type + '">' + symaTypeLabel(last.type) + '</span><span class="arc-last">' + escapeHtml(last.text.slice(0, 120)) + '</span>' : '') +
            (done ? '<span class="rtn-ok">' + ico('i-check') + ' Life written</span>'
                : '<textarea class="autogrow rtn-text" id="rtn-' + a.id + '" rows="2" placeholder="Change it into a Life: how does life go on?"></textarea>' +
                  '<button class="btn-small" onclick="symaRtnWrite(\'' + a.id + '\')">Write this Life</button>') + '</div>';
    }).join('');
    autoGrowAll(el('symaRtnArcs'));
}
function symaRtnWrite(id) {
    var t = val('rtn-' + id).trim();
    if (!t) return;
    symaPushUndo();
    var a = syma.arcs.filter(function (x) { return x.id === id; })[0];
    a.exps.push({ id: symaId(), type: 'life', text: t, night: syma.nights.length + 1 });
    syma.rtnDone = (syma.rtnDone || []).concat(id);
    cue('keep');
    symaRenderNight();
    symaPersist();
}
function symaRtnKeepRolling() {
    // Keep rolling Prompts: each one Changes any Experience into a Life.
    syma.rtn = false;
    syma.rtnRolling = true;
    symaRenderAll();
    symaPersist();
}
function symaRenderEnded() {
    setText('symaEndReason', syma.ended ? syma.ended.reason : '');
}

// ---- You (the mortal's sheet) ----
var symaRoom = null;
function symaRenderYou() {
    if (!syma) return;
    var mono = TYOV.monogram(syma.currentName || '?');
    setText('symaSigil', mono.initials || '?');
    setText('symaYouSub', (syma.setting ? syma.setting + ' · ' : '') + syma.nights.length + (syma.nights.length === 1 ? ' night' : ' nights'));
    el('symaYouSkulls').innerHTML = symaSkullsHtml(syma.skulls);
    setText('symaCoffinLine', 'Death Die hidden in the Coffin' + (syma.coffinD6 ? ' (with a d6)' : '') + ' · survived ' + syma.survived + (syma.survived === 1 ? ' check' : ' checks') +
        (syma.opts.becomeAfter ? ' of ' + syma.opts.becomeAfter : ''));
    var alive = syma.rels.filter(function (r) { return !r.gone; }).length;
    var tiles = [
        { k: 'rels', icon: 'i-people', n: alive, label: 'Relationships' },
        { k: 'arcs', icon: 'i-journal', n: syma.arcs.length, label: 'Arcs' },
        { k: 'lasting', icon: 'i-bell', n: syma.lasting.length, label: 'Lasting rules' }
    ];
    if (syma.opts.worm) tiles.push({ k: 'worm', icon: 'i-shuffle', n: Math.min(syma.nights.length, syma.opts.worm.len) + '/' + syma.opts.worm.len, label: 'The Worm' });
    var tb = el('symaTable');
    if (tb) {
        tb.innerHTML = (symaIsMulti() ? '<h3 class="sub-head">At the table</h3><ul class="table-list">' + syma.players.map(function (p, i) {
            var sk = i === syma.cur ? syma.skulls : p.skulls;
            return '<li class="' + (i === syma.cur ? 'is-now' : '') + (p.out ? ' is-out' : '') + '"><b>' + escapeHtml(p.name || '?') + '</b>' +
                (p.out ? '<span class="table-out">story ended</span>' : symaSkullsHtml(sk, 'skulls-sm')) +
                (i === syma.cur ? '<span class="table-now">turn</span>' : '') + '</li>';
        }).join('') + '</ul>' : '') +
        '<button type="button" class="add-btn" onclick="symaAddPlayer()">' + ico('i-person-plus') + ' Add a player</button>';
    }
    el('symaTiles').innerHTML = tiles.map(function (t) {
        return '<button type="button" class="v-tile" onclick="symaOpenRoom(\'' + t.k + '\')">' + ico(t.icon, 'v-tile-ico') +
            '<span class="v-tile-n">' + t.n + '</span><span class="v-tile-label">' + t.label + '</span></button>';
    }).join('');
    symaRenderRels();
    symaRenderLasting();
    symaRenderWorm();
    var home = el('symaYouHome');
    if (home) home.hidden = !!symaRoom;
    var rooms = document.querySelectorAll('.syma-room');
    for (var i = 0; i < rooms.length; i++) rooms[i].hidden = rooms[i].getAttribute('data-room') !== symaRoom;
}
function symaOpenRoom(k) {
    if (k === 'arcs') { showTab('journal'); return; }
    symaRoom = k || null;
    symaRenderYou();
    setPageScroll(0);
}
function symaRenderRels() {
    var box = el('symaRels');
    if (!box) return;
    box.innerHTML = syma.rels.length ? syma.rels.map(function (r) {
        return '<li class="rel-card' + (r.gone ? ' is-gone' : '') + '"><button type="button" class="rel-main" onclick="symaEditRel(\'' + r.id + '\')">' +
            sigilHtml({ text: r.name, type: r.kind === 'supernatural' ? 'Immortal' : 'Mortal' }) +
            '<span class="rel-text"><b>' + escapeHtml(r.name) + '</b>' + (r.pronouns ? ' <i>' + escapeHtml(r.pronouns) + '</i>' : '') +
            '<span class="rel-desc">' + escapeHtml(r.desc) + '</span><span class="rel-kind">' + escapeHtml(r.kind) + (r.gone ? ' · gone' : '') + (r.safe ? ' · safe away' : '') + '</span></span></button>' +
            '<span class="rel-skulls">' + symaSkullsHtml(r.skulls, 'skulls-sm') +
            '<button class="mini" onclick="symaRelSkull(\'' + r.id + '\',-1)" aria-label="Remove a Skull">−</button>' +
            '<button class="mini" onclick="symaRelSkull(\'' + r.id + '\',1)" aria-label="Add a Skull"' + (r.safe ? ' disabled' : '') + '>+</button></span></li>';
    }).join('') : '<li class="t-empty">No one yet.</li>';
}
function symaRelSkull(id, n) {
    var r = symaRel(id);
    if (r && n > 0 && r.safe) { toast(r.name + ' is safe away and gains no more Skulls.', 'info'); return; }
    symaPushUndo();
    if (r) r.skulls = Math.max(0, r.skulls + n);
    symaRenderYou();
    symaPersist();
}
function symaNewRel(kind, doneKey, skulls) {
    symaEditRel(null, kind || 'mundane', doneKey, skulls);
}
// `skulls`: a new Relationship's starting Skulls (2, or what the Prompt gives them — 36a).
function symaEditRel(id, kind, doneKey, skulls) {
    var start = skulls || 2;
    var r = id ? symaRel(id) : { name: '', pronouns: '', desc: '', kind: kind || 'mundane', skulls: start, gone: false };
    setText('editSheetTitle', id ? 'Relationship' : 'New Relationship');
    el('editSheetBody').innerHTML =
        '<input type="text" id="relName" placeholder="Name" value="' + escapeHtml(r.name) + '">' +
        '<input type="text" id="relPro" placeholder="Pronouns (optional)" value="' + escapeHtml(r.pronouns) + '">' +
        '<input type="text" id="relDesc" placeholder="A sentence fragment: who are they?" value="' + escapeHtml(r.desc) + '">' +
        '<label class="rel-kind-pick">Kind <select id="relKind">' + ['mundane', 'unusual', 'supernatural'].map(function (k) {
            return '<option value="' + k + '"' + (r.kind === k ? ' selected' : '') + '>' + k.charAt(0).toUpperCase() + k.slice(1) + '</option>';
        }).join('') + '</select></label>' +
        '<p class="section-help is-open">Mundane: everyday people. Unusual: people who know the supernatural is real. Supernatural: only when a Prompt says so.</p>' +
        (id ? '' : '<p class="section-help is-open">They start with ' + start + ' Skulls.</p>') +
        '<div class="sheet-actions"><button onclick="symaSaveRel(\'' + (id || '') + '\',\'' + (doneKey || '') + '\',' + start + ')">' + (id ? 'Save' : 'Add') + '</button>' +
        (id ? '<button class="btn-strike danger-text" onclick="symaToggleGone(\'' + id + '\')">' + (r.gone ? 'Bring back' : 'Remove from play') + '</button>' : '') +
        '<button class="btn-strike" onclick="closeEditSheet()">Cancel</button></div>';
    openEditSheetEl();
}
function symaSaveRel(id, doneKey, skulls) {
    var name = val('relName').trim();
    if (!name) { toast('Give them a name.', 'warn'); return; }
    symaPushUndo();
    var data = { name: name, pronouns: val('relPro').trim(), desc: val('relDesc').trim(), kind: val('relKind') };
    if (id) Object.assign(symaRel(id), data);
    else syma.rels.push(Object.assign({ id: symaId(), skulls: skulls || 2, gone: false }, data));
    closeEditSheet();
    if (doneKey) symaMark(doneKey);
    symaRenderAll();
    symaPersist();
}
function symaToggleGone(id) {
    symaPushUndo();
    var r = symaRel(id);
    r.gone = !r.gone;
    closeEditSheet();
    cue(r.gone ? 'lose' : 'tick');
    symaRenderAll();
    symaPersist();
}
function symaRenderLasting() {
    var box = el('symaLastingList');
    if (!box) return;
    box.innerHTML = syma.lasting.length ? syma.lasting.map(function (t, i) {
        return '<li>' + escapeHtml(t) + ' <button class="mini" onclick="symaDropLasting(' + i + ')">Remove</button></li>';
    }).join('') : '<li class="t-empty">None. Some Prompts set a rule for the rest of the game.</li>';
}
function symaDropLasting(i) {
    symaPushUndo();
    var t = syma.lasting.splice(i, 1)[0];
    if (/instead of yourself/.test(t)) syma.proxy = false;
    symaRenderAll();
    symaPersist();
}
function symaAddLasting() {
    var t = val('symaLastingNew').trim();
    if (!t) return;
    symaPushUndo();
    syma.lasting.push(t);
    setVal('symaLastingNew', '');
    symaRenderAll();
    symaPersist();
}
function symaRenderWorm() {
    var box = el('symaWorm');
    if (!box) return;
    var w = syma.opts.worm;
    if (!w) {
        box.innerHTML = '<p class="empty-note">No Worm in this game.</p>' +
            '<div class="end-choices"><button onclick="symaWormNew(\'blank\')">Design a Worm</button>' +
            '<button class="btn-strike" onclick="symaWormNew(\'random\')">Roll a random Worm</button></div>';
        return;
    }
    var html = '';
    for (var i = 1; i <= w.len; i++) {
        var notes = TYOV.symaWormCell(w, i);
        var night = syma.nights[i - 1];
        var cls = 'worm-cell' + (night ? ' is-done' : '') + (i === syma.nights.length + 1 ? ' is-now' : '') +
            (w.clitellum && i >= w.clitellum.start && i <= w.clitellum.end ? ' is-clitellum' : '');
        html += '<li class="' + cls + '"><span class="worm-i">' + i + '</span><span class="worm-p">' + (night ? night.prompt + night.tier : '') + '</span>' +
            '<span class="worm-notes">' + notes.map(function (n) { return '<span class="worm-note worm-' + n.kind + '">' + escapeHtml(n.text) + '</span>'; }).join('') + '</span></li>';
    }
    box.innerHTML = '<ol class="worm-track">' + html + '</ol>' + symaWormEditorHtml(w);
    symaWormKind();
}

// ---- The Worm editor (Appendix VI: events, time, connectors, brackets, clitellum) ----
var wormEditOpen = false;
var WORM_KINDS = {
    event:     { label: 'Event',      a: 'At cell',   b: '',             note: 'What happens, e.g. “Grandma returns”', needNote: true },
    bracket:   { label: 'Scene',      a: 'From cell', b: 'to cell',      note: 'The scene, e.g. “Two years in Île Saint-Joseph”', needNote: false },
    time:      { label: 'Time jump',  a: 'At cell',   b: '',             note: 'How much time, e.g. “Years pass”', needNote: true },
    arrow:     { label: 'Arrow back', a: 'From cell', b: 'back to cell', note: 'Optional: what returns, e.g. “My car!”', needNote: false },
    clitellum: { label: 'Clitellum',  a: 'From cell', b: 'to cell',      note: 'Optional: the turning point', needNote: false }
};
function symaWormEditorHtml(w) {
    var parts = [];
    if (w.clitellum) parts.push({ k: 'clitellum', i: 0, t: 'Clitellum, cells ' + w.clitellum.start + (w.clitellum.end !== w.clitellum.start ? '–' + w.clitellum.end : '') + (w.clitellum.note ? ': ' + w.clitellum.note : '') });
    w.events.forEach(function (e, i) { parts.push({ k: 'events', i: i, t: 'Cell ' + e.at + ': ' + e.note }); });
    w.brackets.forEach(function (b, i) { parts.push({ k: 'brackets', i: i, t: 'Cells ' + b.start + '–' + b.end + ': ' + b.note }); });
    w.times.forEach(function (t, i) { parts.push({ k: 'times', i: i, t: 'Cell ' + t.at + ': ' + t.note }); });
    w.arrows.forEach(function (a, i) { parts.push({ k: 'arrows', i: i, t: 'Cell ' + a.from + ' → back to ' + a.to + (a.note ? ': ' + a.note : '') }); });
    return '<details class="worm-edit"' + (wormEditOpen ? ' open' : '') + ' ontoggle="wormEditOpen = this.open">' +
        '<summary>' + ico('i-quill') + 'Design this Worm</summary>' +
        '<p class="section-help is-open">Set its length, then place what you want the story to pass through. Notes show on the night they land on.</p>' +
        '<div class="worm-len">Length <input type="number" id="wormLen" min="10" max="60" value="' + w.len + '"> cells ' +
            '<button class="btn-small btn-strike" onclick="symaWormSetLen()">Set</button></div>' +
        '<div class="worm-add">' +
            '<select id="wormKind" onchange="symaWormKind()" aria-label="What to add">' + Object.keys(WORM_KINDS).map(function (k) {
                return '<option value="' + k + '">' + WORM_KINDS[k].label + '</option>';
            }).join('') + '</select>' +
            '<input type="number" id="wormA" min="1" max="' + w.len + '" aria-label="Cell">' +
            '<input type="number" id="wormB" min="1" max="' + w.len + '" aria-label="Second cell">' +
            '<input type="text" id="wormNote" maxlength="140">' +
            '<button onclick="symaWormAdd()">Add</button></div>' +
        '<ul class="worm-parts">' + (parts.length ? parts.map(function (p) {
            return '<li class="worm-part worm-part-' + p.k + '"><span>' + escapeHtml(p.t) + '</span>' +
                '<button class="mini" onclick="symaWormRemove(\'' + p.k + '\',' + p.i + ')">Remove</button></li>';
        }).join('') : '<li class="t-empty">Nothing placed yet.</li>') + '</ul>' +
        '<div class="end-choices"><button class="btn-strike" onclick="symaWormNew(\'random\')">Roll a random Worm</button>' +
            '<button class="btn-strike" onclick="symaWormNew(\'blank\')">Start blank</button>' +
            '<button class="btn-strike danger-text" onclick="symaWormNew(null)">Remove the Worm</button></div>' +
        '</details>';
}
function symaWormKind() {
    var k = WORM_KINDS[val('wormKind')] || WORM_KINDS.event;
    var a = el('wormA'), b = el('wormB'), n = el('wormNote');
    if (!a) return;
    a.placeholder = k.a;
    b.placeholder = k.b;
    b.hidden = !k.b;
    n.placeholder = k.note;
}
function symaWormSave(w, msg) {
    syma.opts.worm = TYOV.symaWormNormalize(w);
    wormEditOpen = true;
    symaRenderAll();
    symaPersist();
    if (msg) toast(msg, 'info');
}
function symaWormNew(kind) {
    var go = function () {
        symaPushUndo();
        if (kind === 'random') symaWormSave(TYOV.symaWorm(24), 'A new random Worm.');
        else if (kind === 'blank') symaWormSave({ len: 24 }, 'A blank Worm of 24 cells — place your events.');
        else { syma.opts.worm = null; symaRenderAll(); symaPersist(); }
    };
    if (syma.opts.worm) {
        showConfirm({ title: kind ? 'Replace this Worm?' : 'Remove the Worm?', message: 'Everything placed on it will be lost (Undo can bring it back).',
            confirmLabel: kind ? 'Replace' : 'Remove', onConfirm: go });
    } else go();
}
function symaWormSetLen() {
    var n = parseInt(val('wormLen'), 10);
    if (!(n >= 10 && n <= 60)) { toast('A Worm can be 10 to 60 cells long (the book suggests 20–40).', 'warn'); return; }
    if (n < syma.nights.length) { toast('You have already played ' + syma.nights.length + ' nights.', 'warn'); return; }
    symaPushUndo();
    var w = JSON.parse(JSON.stringify(syma.opts.worm));
    w.len = n;
    symaWormSave(w, 'The Worm is ' + n + ' cells long.');
}
function symaWormAdd() {
    var kind = val('wormKind');
    var k = WORM_KINDS[kind];
    var w = syma.opts.worm;
    var a = parseInt(val('wormA'), 10), b = parseInt(val('wormB'), 10), note = val('wormNote').trim();
    if (!(a >= 1 && a <= w.len)) { toast('Choose a cell from 1 to ' + w.len + '.', 'warn'); return; }
    if (k.b && !(b >= 1 && b <= w.len)) b = kind === 'arrow' ? 0 : a;
    if (kind === 'arrow' && (!b || b === a)) { toast('An arrow joins two different cells.', 'warn'); return; }
    if (k.needNote && !note) { toast('Write what happens there.', 'warn'); return; }
    symaPushUndo();
    var next = JSON.parse(JSON.stringify(w));
    if (kind === 'event') next.events.push({ at: a, note: note });
    if (kind === 'time') next.times.push({ at: a, note: note });
    if (kind === 'bracket') next.brackets.push({ start: a, end: b, note: note });
    if (kind === 'arrow') next.arrows.push({ from: a, to: b, note: note });
    if (kind === 'clitellum') next.clitellum = { start: a, end: b, note: note };
    symaWormSave(next);
    setVal('wormNote', '');
}
function symaWormRemove(k, i) {
    symaPushUndo();
    var w = JSON.parse(JSON.stringify(syma.opts.worm));
    if (k === 'clitellum') w.clitellum = null; else w[k].splice(i, 1);
    symaWormSave(w);
}

// ---- Chronicle: the Arcs, and the nights ----
var symaChronView = 'arcs';
var symaChronWho = null;
function symaRenderChronicle() {
    var box = el('symaChron');
    if (!box || !syma) return;
    var seg = document.querySelectorAll('#symaChronSeg button');
    for (var i = 0; i < seg.length; i++) seg[i].classList.toggle('is-on', seg[i].getAttribute('data-v') === symaChronView);
    if (symaChronView === 'arcs') {
        symaSyncCur();
        var multi = symaIsMulti();
        var who = multi ? Math.max(0, Math.min(syma.players.length - 1, symaChronWho == null ? syma.cur : symaChronWho)) : 0;
        var arcs = multi ? syma.players[who].arcs : syma.arcs;
        var mine = !multi || who === syma.cur;
        var picker = multi ? '<div class="seg chron-who">' + syma.players.map(function (p, i) {
            return '<button type="button" class="' + (i === who ? 'is-on' : '') + '" onclick="symaChronWho = ' + i + '; symaRenderChronicle()">' + escapeHtml(p.name || '?') + '</button>';
        }).join('') + '</div>' : '';
        box.innerHTML = picker + '<div class="arcs-scroll">' + arcs.map(function (a, ai) {
            return '<section class="arc-col"><h3 class="arc-h">Arc ' + (ai + 1) + '</h3><ol class="arc-list">' + a.exps.map(function (x, xi) {
                var bottom = xi === a.exps.length - 1;
                return '<li class="xp' + (x.struck ? ' is-struck' : '') + (bottom ? ' is-bottom' : '') + '"><button type="button" class="xp-btn"' + (mine ? ' onclick="symaEditExp(\'' + x.id + '\')"' : ' disabled') + '>' +
                    '<span class="xp-tag xp-' + x.type + '">' + symaTypeLabel(x.type) + '</span>' +
                    (x.night ? '<span class="xp-night">night ' + x.night + '</span>' : '<span class="xp-night">before</span>') +
                    '<span class="xp-text">' + escapeHtml(x.text) + '</span></button></li>';
            }).join('') + '</ol></section>';
        }).join('') + '</div>';
    } else {
        box.innerHTML = syma.nights.length ? '<ol class="timeline">' + syma.nights.map(function (n, i) {
            var key = TYOV.promptVignette(symaEntry(n.prompt, n.tier).text);
            return '<li class="tl-node"><details><summary><span class="tl-seal">' + n.prompt + '<i>' + n.tier + '</i></span>' +
                '<span class="tl-night">Night ' + (i + 1) + (n.player ? ' · ' + escapeHtml(n.player) : '') + (n.type ? ' · ' + symaTypeLabel(n.type) + (n.arc ? ' in Arc ' + n.arc : '') : '') +
                '<svg class="tl-art" aria-hidden="true" viewBox="0 0 160 56"><use href="#art-v-' + key + '"/></svg></span>' +
                '<span class="tl-excerpt">' + escapeHtml((n.text || '—').slice(0, 130)) + '</span></summary>' +
                '<div class="tl-full">' + escapeHtml(n.text || '') + '</div></details></li>';
        }).join('') + '</ol>' : '<div class="empty-state">' + artHtml('art-journal', 'art-empty') + '<p class="empty-note">Your nights will appear here.</p></div>';
    }
}
function symaChron(v) { symaChronView = v; symaRenderChronicle(); }
function symaFindExp(id) {
    var out = null;
    syma.arcs.forEach(function (a) { a.exps.forEach(function (x) { if (x.id === id) out = x; }); });
    return out;
}
function symaEditExp(id) {
    var x = symaFindExp(id);
    if (!x) return;
    setText('editSheetTitle', symaTypeLabel(x.type));
    el('editSheetBody').innerHTML = '<p class="section-help is-open">Experiences are what your Character believes. Later ones can prove them wrong — edit only to fix your own writing.</p>' +
        '<textarea id="expEdit" class="autogrow" rows="4">' + escapeHtml(x.text) + '</textarea>' +
        '<div class="sheet-actions"><button onclick="symaSaveExp(\'' + id + '\')">Save</button>' +
        '<button class="btn-strike" onclick="symaStrikeExp(\'' + id + '\')">' + (x.struck ? 'Un-strike' : 'Strike through') + '</button>' +
        '<button class="btn-strike" onclick="closeEditSheet()">Cancel</button></div>';
    openEditSheetEl();
    autoGrow(el('expEdit'));
}
function symaSaveExp(id) {
    symaPushUndo();
    symaFindExp(id).text = val('expEdit');
    closeEditSheet();
    symaRenderAll();
    symaPersist();
}
function symaStrikeExp(id) {
    symaPushUndo();
    var x = symaFindExp(id);
    x.struck = !x.struck;
    closeEditSheet();
    symaRenderAll();
    symaPersist();
}

// ---- Alternative Prompts (Appendix I) ----
function symaSwapPrompt() {
    var tier = syma.turn.tier;
    var group = { a: 'first', b: 'second', c: 'third' }[tier] || 'first';
    var pool = symaAlt.filter(function (a) { return a.g === group; });
    var picks = TYOV.pickSuggestions(pool, 4);
    setText('editSheetTitle', 'Choose another Prompt');
    el('editSheetBody').innerHTML = '<p class="section-help is-open">The book lets you cover any Prompt you would rather not play with an alternative from the same tier.</p>' +
        picks.map(function (a) {
            return '<button type="button" class="tp-row alt-row" onclick="symaUseAlt(' + a.n + ')"><span><b>' + a.n + '.</b> ' + escapeHtml(a.t) + '</span></button>';
        }).join('') +
        '<div class="sheet-actions"><button class="btn-strike" onclick="symaSwapPrompt()">Other ideas</button>' +
        (syma.alts[syma.prompt + tier] ? '<button class="btn-strike" onclick="symaUseAlt(0)">Back to the original</button>' : '') +
        '<button class="btn-strike" onclick="closeEditSheet()">Cancel</button></div>';
    openEditSheetEl();
}
function symaUseAlt(n) {
    symaPushUndo();
    var key = syma.prompt + syma.turn.tier;
    if (n) syma.alts[key] = n; else delete syma.alts[key];
    syma.turn.option = null;
    syma.turn.stage = 'read';
    closeEditSheet();
    symaRenderNight();
    symaPersist();
}

// ---- Keeper's tools (SYMA) ----
function symaRenderKeeper() {
    if (!syma) return;
    setChecked('symaOptSpeed', !!syma.opts.speedrun);
    setVal('symaOptBecome', syma.opts.becomeAfter || '');
    setText('symaWormState', syma.opts.worm ? 'A ' + syma.opts.worm.len + '-cell Worm is in play.' : 'No Worm.');
}
function symaGoTo() {
    var n = parseInt(val('symaGoNum'), 10);
    if (!(n >= 1 && n <= TYOV.SYMA_PROMPTS)) { toast('Choose a Prompt from 1 to 95.', 'warn'); return; }
    symaPushUndo();
    if (syma.turn.stage !== 'roll') symaFinishNight(null, true);
    symaGoPrompt(n, 'Went to Prompt ' + n);
}
function symaSetSkulls() {
    var n = parseInt(val('symaSkullSet'), 10);
    if (!(n >= 0)) return;
    symaPushUndo();
    syma.skulls = n;
    symaRenderAll();
    symaPersist();
}
function symaToggleWorm() {
    symaPushUndo();
    syma.opts.worm = syma.opts.worm ? null : TYOV.symaWormNormalize(TYOV.symaWorm(24));
    symaRenderAll();
    symaPersist();
}
function symaSetOpts() {
    syma.opts.speedrun = checked('symaOptSpeed');
    syma.opts.becomeAfter = Math.max(0, parseInt(val('symaOptBecome'), 10) || 0);
    symaPersist();
    symaRenderAll();
}
function symaKeeperRtn() { symaStartRtn(0); }

// ---- Export ----
// The keepsake book (see renderKeepsake in app.js).
function symaBook() {
    symaSyncCur();
    var multi = symaIsMulti();
    var nights = syma.nights.map(function (n, i) {
        var e = symaPrompts[n.prompt] && symaPrompts[n.prompt][n.tier];
        return {
            label: 'Night ' + (i + 1) + ' · Prompt ' + n.prompt + (n.tier || ''),
            art: e ? TYOV.promptVignette(e.text) : 'moon',
            tag: n.type ? symaTypeLabel(n.type) : '',
            who: multi && n.player ? n.player : '',
            text: n.text
        };
    });
    var sheets = multi ? syma.players : [{ name: '', arcs: syma.arcs }];
    var sections = sheets.map(function (p) {
        return { h: (p.name ? p.name + ' — ' : '') + 'Arcs', items: p.arcs.map(function (a, i) {
            return { title: 'Arc ' + (i + 1), lines: a.exps.map(function (x) {
                var t = '**' + symaTypeLabel(x.type) + ':** ' + x.text;
                return x.struck ? '~~' + x.text + '~~' : t;
            }) };
        }) };
    });
    sections.push({ h: 'Relationships', items: syma.rels.map(function (r) {
        return { title: r.name + (r.pronouns ? ' (' + r.pronouns + ')' : ''), tag: r.gone ? 'gone' : r.safe ? 'safe away' : r.kind,
            lines: r.desc ? [r.desc] : [], struck: r.gone };
    }) });
    if (syma.lasting.length) sections.push({ h: 'Lasting rules', items: syma.lasting.map(function (l) {
        return { title: '', lines: [typeof l === 'string' ? l : (l.text || '')] };
    }) });
    var end = syma.ended
        ? { art: 'art-grave', title: syma.became ? 'Something new walks the night' : 'The story ends', text: syma.ended.reason || '' }
        : { art: 'art-hero', title: 'The story goes on', text: 'The Vampire is still in this life. Nothing is finished yet.' };
    var name = syma.currentName || 'Unnamed';
    return {
        title: multi ? syma.players.map(function (p) { return p.name || '?'; }).join(' · ') : name,
        subtitle: 'A chronicle of So You’ve Met a Thousand Year Old Vampire',
        setting: syma.setting || '',
        initials: TYOV.monogram(name).initials || '?',
        span: syma.nights.length + (syma.nights.length === 1 ? ' night' : ' nights'),
        nights: nights,
        sections: sections,
        ending: end
    };
}

function symaExportMarkdown() {
    var md = '# ' + (syma.currentName || 'Unnamed') + ' — So You’ve Met a Thousand Year Old Vampire\n\n';
    if (syma.setting) md += '*' + syma.setting + '*\n\n';
    symaSyncCur();
    var sheets = symaIsMulti() ? syma.players : [{ name: '', arcs: syma.arcs }];
    sheets.forEach(function (p) {
        if (p.name) md += '# ' + p.name + (p.out ? ' (story ended)' : '') + '\n\n';
        p.arcs.forEach(function (a, i) {
            md += '## Arc ' + (i + 1) + '\n\n';
            a.exps.forEach(function (x) { md += '- **' + symaTypeLabel(x.type) + ':** ' + (x.struck ? '~~' + x.text + '~~' : x.text) + '\n'; });
            md += '\n';
        });
    });
    md += '## Relationships\n\n';
    syma.rels.forEach(function (r) { md += '- ' + r.name + (r.pronouns ? ' (' + r.pronouns + ')' : '') + ', ' + r.skulls + ' Skulls' + (r.desc ? ' — ' + r.desc : '') + (r.gone ? ' *(gone)*' : '') + (r.safe ? ' *(safe away)*' : '') + '\n'; });
    md += '\n## Nights\n\n';
    syma.nights.forEach(function (n, i) { md += (i + 1) + '. ' + (n.player ? n.player + ', ' : '') + 'Prompt ' + n.prompt + n.tier + (n.type ? ' — ' + symaTypeLabel(n.type) : '') + (n.text ? ': ' + n.text : '') + '\n'; });
    var blob = new Blob([md], { type: 'text/markdown' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (syma.currentName || 'chronicle').replace(/[^\w-]+/g, '_') + '.md';
    a.click();
}

// Header name edits flow into the SYMA chronicle.
document.addEventListener('input', function (e) {
    if (activeGame !== 'syma' || !syma) return;
    if (e.target && e.target.id === 'currentName') { syma.currentName = e.target.value; symaRenderYou(); }
    symaSaveSoon();
});

// "How to play" for this game: the Rules sheet (app.js RULES.syma).
function symaHelp() { openRules(); }

// Called by showTab: refresh what that tab shows.
function symaOnTab() { symaRenderAll(); }
