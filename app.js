/* global pickGame, activeGame:writable, symaBook, tyovAlt, tyovAltStarts, tyovAltEndings, syma:writable, symaRoom, symaRenderAll, symaOpenRoom, symaCurrentEntry, symaSaveSoon, chooseGame, symaBoot, symaUndo, symaHelp, symaSetupMode, symaSetupIndex, symaPack:writable, symaSetupRelsRaw, symaStartSetup, symaSetupRelRows, symaIdeaPacks, symaRenderMeetChoices, symaSetupGo */
// app.js
// The engine for the Thousand Year Old Vampire Companion.
//
// State model (v2): a single `state` object is the source of truth. The DOM is
// rendered FROM state; it is never read back as the source of truth. This kills
// the previous innerHTML-as-state design and the XSS/quote bugs that came with
// it. All user text is escaped via TYOV.escapeHtml before it touches innerHTML.

'use strict';

var escapeHtml = TYOV.escapeHtml;
var getTier = TYOV.getTier;
var getPromptText = TYOV.getPromptText;
var parseMarkdown = TYOV.parseMarkdown;
var rollMeaning = TYOV.rollMeaning;
// Save-state helpers live in logic.js (pure + unit-tested); alias them here.
var genId = TYOV.genId;
var defaultState = TYOV.defaultState;
var normMem = TYOV.normMem;
var normalizeState = TYOV.normalizeState;

// --- Save slots (B8) ------------------------------------------------------
// Several vampires can be kept side by side. The FIRST slot keeps the original
// 'tyov_save' key so existing chronicles load untouched; later slots are
// 'tyov_save_<id>'. `tyov_slots` is the index, `tyov_active_slot` the current
// one. SAVE_KEY/HISTORY_KEY are repointed whenever the active slot changes.
var SLOT_INDEX_KEY = 'tyov_slots';
var ACTIVE_SLOT_KEY = 'tyov_active_slot';
var DEFAULT_SLOT = 'default';
var activeSlotId = DEFAULT_SLOT;

function saveKeyFor(id) { return id === DEFAULT_SLOT ? 'tyov_save' : 'tyov_save_' + id; }
function historyKeyFor(id) {
    return id === DEFAULT_SLOT ? 'tyov_save_history' : 'tyov_save_history_' + id;
}

function readSlots() {
    try {
        var raw = JSON.parse(localStorage.getItem(SLOT_INDEX_KEY) || 'null');
        if (Array.isArray(raw) && raw.length) return raw;
    } catch (e) { /* fall through to bootstrap */ }
    return null;
}

function writeSlots(slots) {
    try { localStorage.setItem(SLOT_INDEX_KEY, JSON.stringify(slots)); } catch (e) { /* ignore */ }
}

// Build the index on first run (or for a pre-slots save) so upgrading players
// keep their chronicle as slot one.
function ensureSlotIndex() {
    var slots = readSlots();
    if (!slots) {
        slots = [{ id: DEFAULT_SLOT, name: slotNameFromSave(saveKeyFor(DEFAULT_SLOT)) }];
        writeSlots(slots);
    }
    var active = null;
    try { active = localStorage.getItem(ACTIVE_SLOT_KEY); } catch (e) { active = null; }
    var known = slots.some(function (sl) { return sl.id === active; });
    activeSlotId = known ? active : slots[0].id;
    SAVE_KEY = saveKeyFor(activeSlotId);
    HISTORY_KEY = historyKeyFor(activeSlotId);
    return slots;
}

function slotNameFromSave(key) {
    try {
        var d = JSON.parse(localStorage.getItem(key) || 'null');
        if (d && d.currentName) return d.currentName;
    } catch (e) { /* ignore */ }
    return 'Chronicle 1';
}

var SAVE_KEY = 'tyov_save';
var SAVE_VERSION = TYOV.SAVE_VERSION;

var isGameLoaded = false; // Guards autosave until load/setup completes.
var undoStack = [];        // Multi-level undo of gameplay state.

var state = defaultState();

// ==========================================
// SMALL DOM HELPERS
// ==========================================

function el(id) { return document.getElementById(id); }
function val(id) { var e = el(id); return e ? e.value : ''; }
function setVal(id, v) { var e = el(id); if (e) e.value = v || ''; }
function checked(id) { var e = el(id); return e ? e.checked : false; }
function setChecked(id, v) { var e = el(id); if (e) e.checked = !!v; }
function setText(id, t) { var e = el(id); if (e) e.innerText = t; }
function debounce(fn, ms) {
    var t;
    return function () { clearTimeout(t); t = setTimeout(fn, ms); };
}

// Lightweight non-blocking toast — the shared surface for Guided nudges.
var toastTimer;
function toast(msg, kind) {
    var box = el('toast');
    if (!box) { console.log('toast:', msg); return; }
    box.textContent = msg;
    box.className = 'toast show' + (kind ? ' toast-' + kind : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.className = 'toast'; }, 4200);
}

// In-app modal replacing blocking alert()/confirm(). Callback-based since a
// modal is async. `showConfirm` has Cancel + Confirm; `showAlert` is OK-only.
var _modalOnConfirm = null;
var _modalOnCancel = null;
var _modalOnCancel = null;
var _modalLastFocus = null;
function showConfirm(o) {
    o = o || {};
    _modalLastFocus = document.activeElement;
    setText('appModalTitle', o.title || 'Confirm');
    setText('appModalMsg', o.message || '');
    var ok = el('appModalOk'), cancel = el('appModalCancel');
    ok.textContent = o.confirmLabel || 'Confirm';
    ok.className = o.danger ? 'btn-danger' : '';
    cancel.textContent = o.cancelLabel || 'Cancel';
    cancel.style.display = o.alert ? 'none' : '';
    _modalOnConfirm = o.onConfirm || null;
    _modalOnCancel = o.onCancel || null;
    el('appModal').classList.add('show');
    ok.focus();
}
function showAlert(o) {
    o = o || {};
    showConfirm({
        title: o.title || 'Notice', message: o.message, alert: true,
        confirmLabel: o.okLabel || 'OK', onConfirm: o.onClose
    });
}
// Plain close = Cancel. `onCancel` lets a prompt offer two real choices
// rather than an action and a dead end (used by the ? help menu).
function closeAppModal() {
    el('appModal').classList.remove('show');
    var onCancel = _modalOnCancel;
    _modalOnConfirm = null;
    _modalOnCancel = null;
    if (onCancel) onCancel();
    if (_modalLastFocus && _modalLastFocus.focus) { try { _modalLastFocus.focus(); } catch (e) { /* ignore */ } }
}
function appModalConfirm() {
    var fn = _modalOnConfirm;
    closeAppModal();
    if (fn) fn();
}
function isAppModalOpen() { var m = el('appModal'); return m && m.classList.contains('show'); }

function setSaveStatus(text) {
    var s = el('saveStatus');
    if (s) s.textContent = text;
}

// Push a message to the screen-reader live region (B10).
function announce(msg) {
    var r = el('srAnnounce');
    if (r) r.textContent = msg;
}

// ==========================================
// TABS + STICKY PROMPT BANNER
// ==========================================
var TABS = ['play', 'character', 'diary', 'journal', 'settings'];

// Scroll position per tab (session only). Switching back returns you where you
// were instead of jumping to the top — on phones, scrolling to the top brings
// the browser's address bar back, which resizes the viewport and makes the
// fixed bottom tab bar slide.
var tabScroll = {};

// On phones the body is the scroll container (see styles.css), so the page
// itself never scrolls; elsewhere it's the document. Read/write through these.
function pageScroller() {
    return getComputedStyle(document.documentElement).overflowY === 'hidden'
        ? document.body
        : (document.scrollingElement || document.documentElement);
}
function getPageScroll() { return pageScroller().scrollTop; }
function setPageScroll(y) { pageScroller().scrollTop = y; }

function showTab(name) {
    if (TABS.indexOf(name) === -1) name = 'play';
    // The Diary is part of the Vampire sheet; older saves/links still say 'diary'.
    var toDiary = name === 'diary';
    if (toDiary) name = 'character';
    closeMainMenu();
    if (typeof closeTraitPicker === 'function') closeTraitPicker();
    var prev = state.activeTab;
    var switching = prev !== name;
    if (switching && prev) tabScroll[prev] = getPageScroll();
    state.activeTab = name;
    syncNudges();
    TABS.forEach(function (t) {
        var panel = el('panel-' + t), btn = el('tab-' + t);
        if (panel) panel.hidden = (t !== name);
        if (btn) {
            btn.classList.toggle('active', t === name);
            btn.setAttribute('aria-selected', t === name ? 'true' : 'false');
        }
    });
    if (name === 'journal') renderJournalTab();
    if (name === 'settings') renderSlots();
    // Textareas measure 0 while hidden, so re-fit them when their tab appears.
    autoGrowAll(el('panel-' + name));
    updatePromptBanner();
    // Same-tab calls (load, undo, re-render) leave the scroll alone.
    if (switching) setPageScroll(tabScroll[name] || 0);
    if (toDiary) openRoom('diary');
    if (activeGame === 'syma') {
        if (syma) syma.activeTab = name;
        symaRenderAll();
    } else if (name === 'character') renderPortrait();
    persist();
}

// Esc inside a Vampire room returns to the portrait (sheets/menus close first).
document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || state.activeTab !== 'character' || !vRoom) return;
    if (anySheetOpen() || document.querySelector('.modal-overlay.show, .trait-picker')) return;
    openRoom(null);
});

// Bottom-nav tap: tapping Vampire while already there goes back to the portrait.
function navTo(name) {
    if (activeGame === 'syma' && name === 'character' && state.activeTab === 'character' && symaRoom) { symaOpenRoom(null); return; }
    if (name === 'character' && state.activeTab === 'character' && vRoom) { openRoom(null); return; }
    showTab(name);
}

// Slim banner (shown on non-Play tabs) with the current prompt so you can act on
// it while editing traits/memories. Tapping it jumps to the Play tab.
function updatePromptBanner() {
    var b = el('promptBanner');
    if (!b) return;
    if (activeGame === 'syma') {
        var sp = syma && !syma.ended && syma.prompt > 0 && syma.turn && syma.turn.tier && state.activeTab !== 'play';
        if (sp) {
            setText('promptBannerLabel', 'Prompt ' + syma.prompt + syma.turn.tier);
            var e = symaCurrentEntry();
            var tx = e ? e.text : '';
            setText('promptBannerText', tx.length > 100 ? tx.slice(0, 100) + '…' : tx);
        }
        b.hidden = !sp;
        return;
    }
    var show = state.currentPrompt >= 1 && state.activeTab !== 'play';
    if (show) {
        var visits = state.promptVisits[state.currentPrompt] || 1;
        setText('promptBannerLabel', 'Prompt ' + state.currentPrompt + (visits <= 3 ? getTier(visits) : ''));
        var txt = state.display.promptText || '';
        setText('promptBannerText', txt.length > 100 ? txt.slice(0, 100) + '…' : txt);
    }
    b.hidden = !show;
}

function pad2(n) { return (n < 10 ? '0' : '') + n; }
function nowHM() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}

// ==========================================
// AUDIO CUES & THEMES
// ==========================================

function playSound(type) {
    if (checked('optMuteSound')) return;
    try {
        var sfx = el(type === 'dice' ? 'sfxDice' : 'sfxPage');
        if (sfx) {
            sfx.currentTime = 0;
            sfx.play().catch(function () { console.log('Audio prevented by browser'); });
        }
    } catch (e) { /* ignore */ }
}

function toggleTheme() {
    var isLight = document.body.classList.toggle('light-mode');
    setText('btnTheme', isLight ? 'Toggle Dark Mode' : 'Toggle Light Mode');
    syncThemeColor();
    persist();
}

// Browser/OS chrome (status bar, task switcher) follows the theme.
function syncThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', document.body.classList.contains('light-mode') ? '#e3d4b4' : '#0f0c0b');
}

function changeFontSize(delta) {
    var cur = parseInt(getComputedStyle(document.body).getPropertyValue('--base-font-size'), 10) || 16;
    var next = Math.max(12, Math.min(24, cur + delta));
    document.body.style.setProperty('--base-font-size', next + 'px');
    persist();
}

function toggleGraveyard() {
    el('traitsContainer').classList.toggle('hide-graveyard', checked('hideGraveyardToggle'));
    persist();
}

// ==========================================
// SETUP WIZARD
// ==========================================

// The wizard is a deck of cards, one question each (17 + a review card).
// Field ids (setupName, setupSkill1…) are unchanged, so finishSetup,
// surpriseMe and currentSetupTraits work on them as before. The order is the
// rulebook's: mortal, Skills, Resources, mortals, four Memories, then the
// immortal who turned you, its Mark, and the Memory of the turning.
var wizIndex = 0;
var WIZ_CHAPTERS = [['life', 'i-quill'], ['skills', 'i-skill'], ['resources', 'i-resource'],
    ['people', 'i-people'], ['memories', 'i-flame'], ['turning', 'i-moon'], ['review', 'i-check']];

function wizCards() { return document.querySelectorAll('#wizCards .wiz-card'); }
function wizFields(card) { return card ? card.querySelectorAll('input, textarea') : []; }

function wizGoto(i) {
    var cards = wizCards();
    wizIndex = Math.max(0, Math.min(cards.length - 1, i));
    var card = cards[wizIndex];
    for (var k = 0; k < cards.length; k++) cards[k].hidden = k !== wizIndex;
    var isReview = card.classList.contains('wiz-review');
    setText('wizCount', isReview ? '' : (wizIndex + 1) + ' of ' + (cards.length - 1));
    setText('wizErr', '');
    var ch = card.getAttribute('data-ch');
    var ci = WIZ_CHAPTERS.map(function (c) { return c[0]; }).indexOf(ch);
    el('wizChapters').innerHTML = WIZ_CHAPTERS.map(function (c, j) {
        return '<li class="' + (j < ci ? 'done' : j === ci ? 'now' : '') + '">' + ico(c[1]) + '</li>';
    }).join('');
    el('wizBack').style.visibility = wizIndex === 0 ? 'hidden' : 'visible';
    el('wizNext').textContent = isReview ? 'Begin' : 'Next';
    el('wizNext').classList.toggle('btn-success', isReview);
    el('wizSurprise').hidden = wizIndex !== 0;
    if (isReview) renderWizReview();
    else if (!card.querySelector('.wiz-sugs').innerHTML) wizSuggest(card);
    autoGrowAll(card);
    saveSetupDraft();
    // On touch screens the keyboard would hide the suggestion cards.
    var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    var f = wizFields(card)[0];
    if (f && fine) f.focus();
}

function wizValid(card) {
    var f = wizFields(card);
    for (var i = 0; i < f.length; i++) if (!f[i].value.trim()) return f[i];
    return null;
}

function wizNext() {
    var cards = wizCards(), card = cards[wizIndex];
    if (card.classList.contains('wiz-review')) { finishSetup(); return; }
    var miss = wizValid(card);
    if (miss) {
        setText('wizErr', miss.tagName === 'TEXTAREA' ? 'Write one sentence — or tap an idea.' : 'Fill this in — or tap an idea.');
        miss.focus();
        return;
    }
    wizGoto(wizIndex + 1);
}
function wizBack() { wizGoto(wizIndex - 1); }

// Every card must be filled before Begin; jump to the first that isn't.
function wizValidateAll() {
    var cards = wizCards();
    for (var i = 0; i < cards.length; i++) {
        if (wizValid(cards[i])) {
            wizGoto(i);
            setText('wizErr', 'This one still needs an answer.');
            return false;
        }
    }
    return true;
}

// Ideas for the current card: three tappable suggestion cards (traits) or two
// sentence starters + two titles (Memories), drawn from one setting pack.
function wizSuggest(card) {
    var box = card.querySelector('.wiz-sugs');
    var pack = activeSettingPack();
    if (!box || !pack) return;
    var sug = card.getAttribute('data-sug'), tpl = card.getAttribute('data-tpl');
    var fields = wizFields(card);
    var html = '';
    if (sug) {
        var field = fields[0];
        var used = Array.prototype.map.call(document.querySelectorAll('#wizCards input'), function (x) { return x.value.trim(); });
        var pool = sug === 'sire' ? pack.names : pack[sug];
        var picks = TYOV.pickSuggestions((pool || []).filter(function (e) {
            return used.indexOf(traitText(e)) === -1;
        }), 3).map(traitText);
        if (sug === 'sire') picks = picks.map(function (n) { return n + ', an ancient immortal'; });
        html = picks.map(function (t) {
            return '<button type="button" class="sug-card" data-text="' + escapeHtml(t) + '" onclick="wizPick(this, \'' + field.id + '\', true)">' + escapeHtml(t) + '</button>';
        }).join('');
    } else if (tpl && typeof memoryTemplates !== 'undefined') {
        var theme = fields[0], exp = fields[1];
        var traits = currentSetupTraits(tpl === 'turning');
        var starters = TYOV.pickSuggestions(memoryTemplates[tpl], 2).map(function (t) { return TYOV.fillTemplate(t, traits); });
        var titles = TYOV.pickSuggestions((memoryTemplates.themes && memoryTemplates.themes[tpl]) || [], 2);
        html = starters.map(function (t) {
            return '<button type="button" class="sug-card sug-line" data-text="' + escapeHtml(t) + '" onclick="wizPick(this, \'' + exp.id + '\')">' + escapeHtml(t) + '</button>';
        }).join('') +
        '<div class="sug-titles">' + titles.map(function (t) {
            return '<button type="button" class="chip-btn" data-text="' + escapeHtml(t) + '" onclick="wizPick(this, \'' + theme.id + '\')">' + escapeHtml(t) + '</button>';
        }).join('') + '</div>';
        if (tpl === 'combine') {
            var mine = [].concat(traits.skills, traits.resources).map(function (t) { return TYOV.traitForms(t).short; })
                .concat(traits.characters.map(function (t) { return TYOV.traitForms(t).name; }));
            html += '<details class="sug-weave"><summary>Weave in one of your traits</summary><div>' + mine.map(function (t) {
                return '<button type="button" class="weave-chip" data-text="' + escapeHtml(t) + '" onclick="wizWeave(this, \'' + exp.id + '\')">' + escapeHtml(t) + '</button>';
            }).join('') + '</div></details>';
        }
    }
    box.innerHTML = html + '<button type="button" class="link-btn sug-more" onclick="wizSuggest(this.closest(\'.wiz-card\'))">' +
        ico('i-shuffle') + ' Other ideas</button>';
}

// Tap an idea: fill the field (a single-answer card then moves on by itself).
function wizPick(btn, fieldId, advance) {
    var f = el(fieldId);
    if (!f) return;
    f.value = btn.getAttribute('data-text') || '';
    f.dispatchEvent(new Event('input', { bubbles: true }));
    autoGrow(f);
    var row = btn.parentNode.querySelectorAll('.sug-card, .chip-btn');
    for (var i = 0; i < row.length; i++) row[i].classList.toggle('is-picked', row[i] === btn);
    if (advance) setTimeout(function () { if (el(fieldId).value) wizNext(); }, 280);
}

// Insert a trait name into the Experience at the caret.
function wizWeave(btn, fieldId) {
    var f = el(fieldId);
    if (!f) return;
    var t = btn.getAttribute('data-text') || '';
    var v = f.value;
    insertAtCaret(f, (v && !/\s$/.test(v) ? ' ' : '') + t);
}

function renderWizReview() {
    function v(id) { return escapeHtml(val(id).trim()); }
    function row(icon, label, ids, at) {
        return '<button type="button" class="rv-row" onclick="wizGoto(' + at + ')">' + ico(icon) +
            '<span class="rv-label">' + label + '</span><span class="rv-vals">' +
            ids.map(function (id) { return '<span class="rv-chip">' + (v(id) || '—') + '</span>'; }).join('') + '</span></button>';
    }
    var mems = [1, 2, 3, 4, 5].map(function (n) {
        var at = n < 5 ? 9 + n : 16;
        return '<button type="button" class="rv-mem" onclick="wizGoto(' + at + ')"><b>' + (v('setupMemTheme' + n) || 'Untitled') + '</b>' +
            '<span>' + (v('setupMemExp' + n) || '…') + '</span></button>';
    }).join('');
    el('wizReview').innerHTML =
        '<button type="button" class="rv-name" onclick="wizGoto(0)"><span class="v-sigil rv-sigil">' +
            escapeHtml(TYOV.monogram(val('setupName') || '?').initials || '?') + '</span>' + (v('setupName') || 'Unnamed') + '</button>' +
        row('i-skill', 'Skills', ['setupSkill1', 'setupSkill2', 'setupSkill3'], 1) +
        row('i-resource', 'Resources', ['setupRes1', 'setupRes2', 'setupRes3'], 4) +
        row('i-people', 'Mortals', ['setupChar1', 'setupChar2', 'setupChar3'], 7) +
        row('i-moon', 'Your maker', ['setupSire'], 14) +
        row('i-mark', 'Mark', ['setupMark'], 15) +
        '<div class="rv-mems">' + ico('i-flame') + '<span class="rv-label">Memories</span></div>' + mems;
}

// Enter in a one-line field moves to the next card.
document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target.closest) return;
    var card = e.target.closest('#wizCards .wiz-card');
    if (card && e.target.tagName === 'INPUT') {
        e.preventDefault();
        var f = wizFields(card), i = Array.prototype.indexOf.call(f, e.target);
        if (i < f.length - 1) f[i + 1].focus(); else wizNext();
    }
});

// Inline sprite icon for template-literal HTML.
function ico(id, cls) {
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
}

function newMemory(theme, exp1) {
    return { id: genId(), theme: theme || '', experiences: [exp1 || ''], memState: 'normal', lost: false };
}

function finishSetup() {
    if (!wizValidateAll()) return;

    state.currentName = val('setupName');

    ['setupSkill1', 'setupSkill2', 'setupSkill3'].forEach(function (id) {
        var v = val(id);
        if (v) state.skills.push({ id: genId(), text: v, lost: false, checked: false });
    });
    ['setupRes1', 'setupRes2', 'setupRes3'].forEach(function (id) {
        var v = val(id);
        if (v) state.resources.push({ id: genId(), text: v, lost: false });
    });
    ['setupChar1', 'setupChar2', 'setupChar3'].forEach(function (id) {
        var v = val(id);
        if (v) state.characters.push({ id: genId(), text: v, type: 'Mortal', doom: 0, lost: false });
    });
    // The immortal who turned you — created last, per the rules (an enemy Immortal).
    var sire = val('setupSire');
    if (sire) state.characters.push({ id: genId(), text: sire, type: 'Immortal', doom: 0, lost: false });

    var mark = val('setupMark');
    if (mark) state.marks.push({ id: genId(), text: mark, lost: false });

    // Five Memories, each seeded with one Experience (life summary, three
    // trait-combining, and the transformation).
    state.memories.push(newMemory(val('setupMemTheme1'), val('setupMemExp1')));
    state.memories.push(newMemory(val('setupMemTheme2'), val('setupMemExp2')));
    state.memories.push(newMemory(val('setupMemTheme3'), val('setupMemExp3')));
    state.memories.push(newMemory(val('setupMemTheme4'), val('setupMemExp4')));
    state.memories.push(newMemory(val('setupMemTheme5'), val('setupMemExp5')));

    el('setupWizard').style.display = 'none';
    guardTaps();
    clearSetupDraft();
    isGameLoaded = true;
    applyState();
    persist();
}

function showWizard() {
    resetSettingPack(); // a fresh vampire gets a fresh setting
    closeOverlay('welcomeOverlay');
    el('setupWizard').style.display = 'flex';
    var sugs = document.querySelectorAll('#wizCards .wiz-sugs');
    for (var i = 0; i < sugs.length; i++) sugs[i].innerHTML = '';
    wizGoto(0);
}

// ---- Setup draft: a reload mid-creation reopens the deck with its entries ----
// Kept per save slot, outside the save itself; cleared once the game begins.
function setupDraftKey() { return SAVE_KEY + '_setup'; }
function setupOpenGame() {
    var w = el('setupWizard'), s = el('symaSetup');
    if (w && w.style.display === 'flex') return 'tyov';
    if (s && s.style.display === 'flex' && typeof symaSetupMode !== 'undefined' && symaSetupMode === 'new') return 'syma';
    return '';
}
function saveSetupDraft() {
    var game = setupOpenGame();
    if (!game) return;
    var box = el(game === 'tyov' ? 'wizCards' : 'symaCards');
    var d = { game: game, fields: {}, checks: {} };
    Array.prototype.forEach.call(box.querySelectorAll('input[id], textarea[id], select[id]'), function (f) {
        if (f.type === 'checkbox' || f.type === 'radio') d.checks[f.id] = f.checked;
        else d.fields[f.id] = f.value;
    });
    if (game === 'tyov') {
        d.card = wizIndex;
        d.pack = activePack && typeof settingPacks !== 'undefined' ? settingPacks.indexOf(activePack) : -1;
    } else {
        d.card = symaSetupIndex;
        d.pack = symaPack ? symaPack.key : '';
        var arc = document.querySelector('input[name="symaMeetArc"]:checked');
        d.meetArc = arc ? arc.value : '';
        d.rels = symaSetupRelsRaw();
    }
    try { localStorage.setItem(setupDraftKey(), JSON.stringify(d)); } catch (e) { /* ignore */ }
}
function clearSetupDraft() { try { localStorage.removeItem(setupDraftKey()); } catch (e) { /* ignore */ } }
function readSetupDraft() {
    try { return JSON.parse(localStorage.getItem(setupDraftKey()) || 'null'); } catch (e) { return null; }
}
function fillSetupFields(d) {
    Object.keys(d.fields || {}).forEach(function (id) { var f = el(id); if (f) f.value = d.fields[id]; });
    Object.keys(d.checks || {}).forEach(function (id) { var f = el(id); if (f) f.checked = !!d.checks[id]; });
}
// Reopens the deck a reload interrupted; false when there is nothing to resume.
function resumeSetupDraft() {
    var d = readSetupDraft();
    if (!d || (d.game !== 'tyov' && d.game !== 'syma')) return false;
    if (d.game === 'syma') {
        symaStartSetup();
        var rels = d.rels || [];
        symaSetupRelRows(Math.max(3, rels.length));
        var rows = document.querySelectorAll('#symaRelRows .rel-row');
        rels.forEach(function (r, i) {
            if (!rows[i]) return;
            rows[i].querySelector('.rel-name').value = r.name || '';
            rows[i].querySelector('.rel-pro').value = r.pronouns || '';
            rows[i].querySelector('.rel-desc').value = r.desc || '';
        });
        fillSetupFields(d);
        symaPack = (typeof symaIdeaPacks !== 'undefined' ? symaIdeaPacks : []).filter(function (p) { return p.key === d.pack; })[0] || null;
        symaRenderMeetChoices();
        if (d.meetArc) {
            var r = document.querySelector('input[name="symaMeetArc"][value="' + d.meetArc + '"]');
            if (r) r.checked = true;
        }
        symaSetupGo(d.card || 0);
    } else {
        showWizard();
        if (typeof settingPacks !== 'undefined' && d.pack >= 0) activePack = settingPacks[d.pack] || null;
        fillSetupFields(d);
        wizGoto(d.card || 0);
    }
    return true;
}
document.addEventListener('input', saveSetupDraft);
document.addEventListener('change', saveSetupDraft);

// ==========================================
// SAVE, LOAD, MIGRATION & UNDO
// ==========================================

// The display/sound preferences, shared by both games' saves.
function collectSettings() {
    return {
        isLightMode: document.body.classList.contains('light-mode'),
        fontSize: getComputedStyle(document.body).getPropertyValue('--base-font-size'),
        hideGraveyard: checked('hideGraveyardToggle'),
        muteSound: checked('optMuteSound'),
        haptics: checked('optHaptics'),
        compactNight: checked('optCompactNight'),
        ambient: checked('optAmbient'),
        // reverseTime is a one-shot (clears after each roll), so it is not persisted.
        multiplayer: checked('optMultiplayer')
    };
}

function persist() {
    // A "So You've Met…" chronicle saves itself (syma.js).
    if (typeof activeGame !== 'undefined' && activeGame === 'syma') { if (typeof symaSaveSoon === 'function') symaSaveSoon(); return; }
    if (!isGameLoaded) return;
    // Pull the few free-form fields that live directly in the DOM.
    state.currentName = val('currentName');
    state.boxedExp = val('boxedExpText');
    state.currentJournal = val('promptJournal');
    state.settings = collectSettings();
    try {
        var json = JSON.stringify(state);
        localStorage.setItem(SAVE_KEY, json);
        touchActiveSlot();
        pushSaveHistory(json);
        setSaveStatus('Saved ✓ ' + nowHM());
    } catch (e) {
        console.error('Save failed', e);
        setSaveStatus('Save failed!');
    }
}

// Rolling backup: keep the last few good saves so a corrupt write is recoverable.
var HISTORY_KEY = 'tyov_save_history';  // repointed per slot by ensureSlotIndex()
var HISTORY_MAX = 10;
function pushSaveHistory(json) {
    try {
        var hist = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
        if (!Array.isArray(hist)) hist = [];
        var last = hist[hist.length - 1];
        if (last && last.data === json) return; // no change, don't churn
        hist.push({ t: Date.now(), data: json });
        while (hist.length > HISTORY_MAX) hist.shift();
        localStorage.setItem(HISTORY_KEY, JSON.stringify(hist));
    } catch (e) { /* history is best-effort */ }
}
function latestHistorySave() {
    try {
        var hist = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
        if (Array.isArray(hist) && hist.length) return hist[hist.length - 1].data;
    } catch (e) { /* ignore */ }
    return null;
}

var saveGame = debounce(persist, 300);

// --- v1 (innerHTML-blob) migration -------------------------------------------

function isLegacy(d) {
    return d && (d.htmlData !== undefined || d.version === undefined);
}

function parseTraitRows(html, hasCheckbox) {
    if (!html) return [];
    var doc = new DOMParser().parseFromString('<ul>' + html + '</ul>', 'text/html');
    return Array.prototype.map.call(doc.querySelectorAll('li'), function (li) {
        var t = li.querySelector('input[type="text"]');
        var row = {
            id: genId(),
            text: t ? (t.getAttribute('value') || '') : '',
            lost: li.classList.contains('strikethrough')
        };
        if (hasCheckbox) {
            var c = li.querySelector('input[type="checkbox"]');
            row.checked = !!(c && c.hasAttribute('checked'));
        }
        return row;
    });
}

function parseCharacterRows(html) {
    if (!html) return [];
    var doc = new DOMParser().parseFromString('<ul>' + html + '</ul>', 'text/html');
    return Array.prototype.map.call(doc.querySelectorAll('li'), function (li) {
        var t = li.querySelector('input[type="text"]');
        var sel = li.querySelector('select');
        var type = 'Mortal';
        if (sel) {
            var opt = sel.querySelector('option[selected]');
            type = opt ? opt.value : 'Mortal';
        }
        var dots = li.querySelector('.doom-dots');
        var doom = dots ? (dots.textContent.match(/•/g) || []).length : 0;
        return {
            id: genId(),
            text: t ? (t.getAttribute('value') || '') : '',
            type: type === 'Immortal' ? 'Immortal' : 'Mortal',
            doom: doom,
            lost: li.classList.contains('strikethrough')
        };
    });
}

function parseMemoryRows(html) {
    if (!html) return [];
    var doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
    return Array.prototype.map.call(doc.querySelectorAll('.memory-block'), function (b) {
        var theme = b.querySelector('input[type="text"]');
        var exps = Array.prototype.map.call(b.querySelectorAll('.experience-input'), function (e) {
            return e.getAttribute('value') || '';
        });
        var memState = 'normal';
        var sel = b.querySelector('select');
        if (sel) {
            var opt = sel.querySelector('option[selected]');
            if (opt) memState = opt.value;
        } else {
            ['starred', 'hazy', 'vast', 'primal'].forEach(function (st) {
                if (b.classList.contains('mem-' + st)) memState = st;
            });
        }
        return normMem({ theme: theme ? (theme.getAttribute('value') || '') : '', experiences: exps, memState: memState });
    });
}

function migrateV1(d) {
    try { localStorage.setItem('tyov_save_v1_backup', JSON.stringify(d)); } catch (e) { /* ignore */ }
    var h = d.htmlData || {};
    return normalizeState({
        version: SAVE_VERSION,
        maxMemories: d.maxMemories || 5,
        maxDiary: d.maxDiary || 4,
        currentPrompt: d.currentPrompt || 0,
        promptVisits: d.promptVisits || {},
        futureTriggers: d.futureTriggers || [],
        namesHistory: d.namesHistory || [],
        turnCount: d.turnCount || 0,
        rollHistory: d.rollHistory || [],
        journalHistory: d.journalHistory || [],
        currentName: d.currentName || '',
        boxedExp: d.boxedExp || '',
        currentJournal: d.currentJournal || '',
        skills: parseTraitRows(h.skills, true),
        resources: parseTraitRows(h.resources, false),
        marks: parseTraitRows(h.marks, false),
        characters: parseCharacterRows(h.characters),
        memories: parseMemoryRows(h.memories),
        diary: parseMemoryRows(h.diary),
        settings: d.settings || {},
        display: {
            promptResult: h.promptResult || 'Awaiting First Roll...',
            rollDetails: h.rollDetails || '',
            promptText: h.promptDisplay || 'Your prompt narrative will appear here.'
        }
    });
}

function loadGame() {
    ensureSlotIndex(); // repoints SAVE_KEY/HISTORY_KEY at the active slot
    var saved;
    try {
        saved = localStorage.getItem(SAVE_KEY);
    } catch (e) {
        saved = null;
    }
    if (!saved) {
        // First ever run: explain the game before demanding a vampire.
        if (showWelcomeIfFirstRun()) return;
        if (resumeSetupDraft()) return;
        var pend = null;
        try { pend = localStorage.getItem(PENDING_GAME_KEY); localStorage.removeItem(PENDING_GAME_KEY); } catch (e) { pend = null; }
        if (pend === 'syma' || pend === 'tyov') pickGame(pend);
        else chooseGame();
        return;
    }

    var data;
    try {
        data = JSON.parse(saved);
    } catch (e) {
        try { localStorage.setItem('tyov_save_corrupt', saved); } catch (e2) { /* ignore */ }
        // Try to recover from the newest rolling-backup snapshot before giving up.
        var backup = latestHistorySave();
        var recovered = null;
        if (backup) { try { recovered = JSON.parse(backup); } catch (e3) { recovered = null; } }
        if (recovered) {
            showAlert({
                title: 'Chronicle recovered',
                message: 'Your saved chronicle was corrupted, but a recent automatic backup was ' +
                         'found and restored. The raw corrupt data was kept under "tyov_save_corrupt".'
            });
            data = recovered;
        } else {
            showAlert({
                title: 'Save could not be read',
                message: 'Your saved chronicle was corrupted and no automatic backup was available. ' +
                         'Starting fresh; a backup of the raw data was kept under "tyov_save_corrupt".',
                onClose: showWizard
            });
            return;
        }
    }

    // A "So You've Met a Thousand Year Old Vampire" chronicle (syma.js).
    if (data && data.game === 'syma') { symaBoot(data); return; }
    state = isLegacy(data) ? migrateV1(data) : normalizeState(data);
    applyState();
    isGameLoaded = true;
    persist(); // Re-save in current format (completes the migration).
}

// Record the current vampire's name and save time against the active slot so
// the chooser can label it without parsing every save.
function touchActiveSlot() {
    var slots = readSlots();
    if (!slots) return;
    var changed = false;
    slots.forEach(function (sl) {
        if (sl.id !== activeSlotId) return;
        var nm = state.currentName || sl.name || 'Unnamed';
        if (sl.name !== nm) { sl.name = nm; changed = true; }
        var stamp = Date.now();
        if (!sl.updated || stamp - sl.updated > 30000) { sl.updated = stamp; changed = true; }
    });
    if (changed) writeSlots(slots);
}

function renderSlots() {
    var box = el('slotList');
    if (!box) return;
    var slots = ensureSlotIndex();
    box.innerHTML = slots.map(function (sl) {
        var active = sl.id === activeSlotId;
        var when = sl.updated ? new Date(sl.updated).toLocaleDateString() : '—';
        return '<li class="slot-row' + (active ? ' slot-active' : '') + '">' +
            '<span class="slot-name">' + escapeHtml(sl.name || 'Unnamed') +
                (sl.game === 'syma' ? ' <span class="slot-badge">met a vampire</span>' : '') +
                (active ? ' <span class="slot-badge">current</span>' : '') + '</span>' +
            '<span class="slot-when">' + escapeHtml(when) + '</span>' +
            (active
                ? '<button class="btn-small" onclick="renameSlot()">Rename</button>'
                : '<button class="btn-small" onclick="switchSlot(\'' + sl.id + '\')">Play</button>') +
            (slots.length > 1
                ? '<button class="btn-small btn-strike" onclick="deleteSlot(\'' + sl.id + '\')">Delete</button>'
                : '') +
            '</li>';
    }).join('');
}

// Switching persists the current vampire first, then reloads onto the other
// slot — a reload is the simplest way to guarantee no state leaks across.
function switchSlot(id) {
    persist();
    try { localStorage.setItem(ACTIVE_SLOT_KEY, id); } catch (e) { /* ignore */ }
    location.reload();
}

// ⋯ → Switch game: jump to the most recent chronicle of the other game
// (a different save slot), or start one in a new slot.
var PENDING_GAME_KEY = 'tyov_pending_game';
var GAME_NAMES = { tyov: 'Thousand Year Old Vampire', syma: 'So You’ve Met…' };
function otherGame() { return activeGame === 'syma' ? 'tyov' : 'syma'; }
function slotGame(id) {
    try {
        var d = JSON.parse(localStorage.getItem(saveKeyFor(id)) || 'null');
        if (!d) return null;
        return d.game === 'syma' ? 'syma' : 'tyov';
    } catch (e) { return null; }
}
function syncSwitchLabel() {
    var b = el('btnSwitchGame');
    if (b) b.lastChild.textContent = 'Switch to ' + GAME_NAMES[otherGame()];
}
function switchGame() {
    var want = otherGame();
    var slots = ensureSlotIndex().filter(function (sl) {
        return sl.id !== activeSlotId && slotGame(sl.id) === want;
    });
    if (slots.length) {
        slots.sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
        switchSlot(slots[0].id);
        return;
    }
    showConfirm({
        title: 'Start ' + GAME_NAMES[want] + '?',
        message: 'You have no ' + GAME_NAMES[want] + ' chronicle yet. This one is saved; ' +
                 'a new one starts in its own slot. Switch back any time from the ⋯ menu.',
        confirmLabel: 'Start it',
        onConfirm: function () {
            persist();
            var all = ensureSlotIndex();
            var id = 's' + Date.now().toString(36);
            all.push({ id: id, name: 'New Chronicle', updated: Date.now(), game: want === 'syma' ? 'syma' : undefined });
            writeSlots(all);
            try {
                localStorage.setItem(PENDING_GAME_KEY, want);
                localStorage.setItem(ACTIVE_SLOT_KEY, id);
            } catch (e) { /* ignore */ }
            location.reload();
        }
    });
}

function newSlot() {
    showConfirm({
        title: 'Begin another vampire?',
        message: 'Your current chronicle is saved and stays available in the slot list. ' +
                 'A new slot starts at vampire creation.',
        confirmLabel: 'New Chronicle',
        onConfirm: function () {
            persist();
            var slots = ensureSlotIndex();
            var id = 's' + Date.now().toString(36);
            slots.push({ id: id, name: 'New Chronicle', updated: Date.now() });
            writeSlots(slots);
            try { localStorage.setItem(ACTIVE_SLOT_KEY, id); } catch (e) { /* ignore */ }
            location.reload();
        }
    });
}

function renameSlot() {
    // The slot label tracks the vampire's current name, so renaming means
    // editing that name — send the player there rather than keeping two names.
    showTab('play');
    editName(true);
    toast('Rename your vampire in the name field — the slot follows it.', 'info');
}

function deleteSlot(id) {
    var slots = ensureSlotIndex();
    var slot = slots.filter(function (sl) { return sl.id === id; })[0];
    if (!slot || slots.length < 2) return;
    showConfirm({
        title: 'Delete “' + (slot.name || 'Unnamed') + '”?',
        message: 'That chronicle is permanently deleted. This cannot be undone.',
        confirmLabel: 'Delete',
        danger: true,
        onConfirm: function () {
            try {
                localStorage.removeItem(saveKeyFor(id));
                localStorage.removeItem(historyKeyFor(id));
            } catch (e) { /* ignore */ }
            var rest = slots.filter(function (sl) { return sl.id !== id; });
            writeSlots(rest);
            if (id === activeSlotId) {
                try { localStorage.setItem(ACTIVE_SLOT_KEY, rest[0].id); } catch (e2) { /* ignore */ }
                location.reload();
                return;
            }
            renderSlots();
            toast('Chronicle deleted.', 'info');
        }
    });
}

function resetGame() {
    showConfirm({
        title: 'Wipe this chronicle?',
        message: 'This permanently deletes your saved vampire. This cannot be undone.',
        confirmLabel: 'Wipe Data',
        danger: true,
        onConfirm: function () {
            localStorage.removeItem(SAVE_KEY);
            location.reload();
        }
    });
}

// Multi-level undo now snapshots the FULL gameplay + traits + memories state,
// so it also covers add/lose/delete of Skills, Resources, Characters, Marks and
// Memories — not just rolls. Call pushUndo() BEFORE any structural mutation.
// (Free-form text typing does not snapshot; it is saved by the debounced
// autosave and would flood the stack.)
function pushUndo() {
    undoStack.push(JSON.stringify({ state: state, journal: val('promptJournal') }));
    if (undoStack.length > 50) undoStack.shift();
    var b = el('btnUndo');
    if (b) b.disabled = false;
}
// Back-compat alias for the roll/jump/step callers.
var saveStateForUndo = pushUndo;

function undoLastRoll() {
    if (activeGame === 'syma') { symaUndo(); return; }
    if (!undoStack.length) return;
    var snap = JSON.parse(undoStack.pop());
    state = normalizeState(snap.state);
    applyState();
    setVal('promptJournal', snap.journal || '');
    autoGrow(el('promptJournal'));
    var b = el('btnUndo');
    if (b) b.disabled = undoStack.length === 0;
    persist();
}

function addToHistoryLog(text) {
    state.turnCount++;
    state.rollHistory.push('[Turn ' + state.turnCount + '] ' + text);
    renderRollLog();
}

// ==========================================
// IMPORT & EXPORT
// ==========================================

function exportSaveData() {
    state.rollsSinceBackup = 0; // Reset the backup reminder — you just backed up.
    persist();
    dismissBackupNudge();
    var blob = new Blob([localStorage.getItem(SAVE_KEY) || '{}'], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Vampire_Save.json';
    a.click();
}

function importSaveData(e) {
    var f = e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function (event) {
        var parsed;
        try {
            parsed = JSON.parse(event.target.result);
            if (!parsed || typeof parsed !== 'object') throw new Error('Not a JSON object');
        } catch (err) {
            showAlert({ title: 'Import failed', message: 'The file is not valid JSON.\n\n' + err.message });
            return;
        }
        try {
            var migrated = isLegacy(parsed) ? migrateV1(parsed) : normalizeState(parsed);
            localStorage.setItem(SAVE_KEY, JSON.stringify(migrated));
            location.reload();
        } catch (err) {
            showAlert({ title: 'Import failed', message: 'The file is not a valid Vampire Chronicle save.\n\n' + err.message });
        }
    };
    r.readAsText(f);
}

// Render the accumulated chronicle into the Journal tab (was the preview modal).
// The Journal tab is laid out as a book page: Prompt rubrics, a drop cap on
// each entry, and ornamental rules between sections. (Text content is the
// same as before; only the markup/presentation changed.)
function artHtml(id, cls) {
    return '<svg class="art ' + cls + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
}

// The small Prompt drawing for a kept night (same picture its card showed).
function vignetteFor(num, tier) {
    if (typeof promptDB === 'undefined' || !promptDB[num]) return '';
    var visits = { a: 1, b: 2, c: 3 }[tier] || 1;
    var key = TYOV.promptVignette(TYOV.getPromptText(promptDB, num, visits));
    return '<svg class="tl-art" aria-hidden="true" viewBox="0 0 160 56"><use href="#art-v-' + key + '"/></svg>';
}

// The Chronicle is a timeline: one wax seal per night (Prompt + tier) on a
// gold thread, each showing its first lines; tap to read the whole entry.
// Tonight's Prompt sits at the end as an open seal until it is kept.
function renderJournalTab() {
    var box = el('journalTabContent');
    if (!box) return;
    var name = state.currentName || 'Unnamed Vampire';
    var hasAnything = state.journalHistory.length || val('boxedExpText').trim() ||
        state.memories.some(function (m) { return m.theme && !m.lost; });
    if (!hasAnything) {
        box.innerHTML = '<div class="empty-state">' + artHtml('art-journal', 'art-empty') +
            '<p class="empty-note">Your chronicle will appear here as you answer prompts.</p></div>';
        return;
    }
    var html = '<p class="chronicle-title">The Chronicle of ' + escapeHtml(name) + '</p>';
    var boxed = val('boxedExpText');
    if (boxed.trim()) html += '<blockquote class="chronicle-boxed">' + parseMarkdown(boxed) + '</blockquote>';
    html += '<ol class="timeline">';
    state.journalHistory.forEach(function (entry, i) {
        var tag = String(entry.prompt), m = tag.match(/^(\d+)([a-c]?)/);
        var num = m ? m[1] : tag, tier = m ? m[2] : '';
        var plain = String(entry.text || '').replace(/\s+/g, ' ').trim();
        var short = plain.length > 130 ? plain.slice(0, 130).replace(/\s\S*$/, '') + '…' : plain;
        html += '<li class="tl-node"><details>' +
            '<summary><span class="tl-seal" aria-label="Prompt ' + escapeHtml(tag) + '">' + escapeHtml(num) +
                (tier ? '<i>' + escapeHtml(tier) + '</i>' : '') + '</span>' +
                '<span class="tl-night">Night ' + (i + 1) + (entry.alt ? ' · ' + escapeHtml(entry.alt) : '') + vignetteFor(num, tier) + '</span>' +
                '<span class="tl-excerpt">' + escapeHtml(short) + '</span></summary>' +
            '<div class="tl-full">' + parseMarkdown(entry.text) + '</div></details></li>';
    });
    if (state.currentPrompt > 0 && !state.gameOver && state.turn && state.turn.stage !== 'roll') {
        html += '<li class="tl-node is-tonight"><button type="button" class="tl-tonight" onclick="showTab(\'play\')">' +
            '<span class="tl-seal">' + state.currentPrompt + '</span><span class="tl-night">Tonight</span>' +
            '<span class="tl-excerpt">Still being written…</span></button></li>';
    } else if (state.gameOver) {
        html += '<li class="tl-node is-end"><span class="tl-seal">' + ico('i-skull') + '</span><span class="tl-night">The end</span></li>';
    }
    html += '</ol>';
    var mems = state.memories.filter(function (m) { return m.theme && !m.lost; }).length;
    var diary = state.diary.filter(function (m) { return m.theme && !m.lost; }).length;
    if (mems) html += '<details class="chron-more"><summary>' + ico('i-flame') + 'Memories <span>' + mems + '</span></summary>' + renderMemoriesPreview(state.memories, false) + '</details>';
    if (diary) html += '<details class="chron-more"><summary>' + ico('i-diary') + 'Diary <span>' + diary + '</span></summary>' + renderMemoriesPreview(state.diary, true) + '</details>';
    box.innerHTML = html;
}

function renderMemoriesPreview(list, faded) {
    var out = '';
    list.forEach(function (m) {
        if (!m.theme || m.lost) return;
        out += '<div class="chronicle-memory' + (faded ? ' is-faded' : '') + '"><b><span class="theme-label">Theme:</span> ' +
               escapeHtml(m.theme) + '</b><ul>';
        m.experiences.forEach(function (x) {
            if (x.trim() !== '') out += '<li>' + parseMarkdown(x) + '</li>';
        });
        out += '</ul></div>';
    });
    return out;
}

// Journal "Export ▾" menu (Text / Markdown / Print).
function toggleExportMenu(btn) {
    var pop = btn.parentNode.querySelector('.export-pop');
    var opening = pop.hidden;
    pop.hidden = !opening;
    btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
    if (opening) { var f = pop.querySelector('button'); if (f) f.focus(); }
}
function closeExportMenu() {
    var pop = document.querySelector('.export-pop');
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    var b = document.querySelector('.export-toggle');
    if (b) b.setAttribute('aria-expanded', 'false');
}
document.addEventListener('click', function (e) {
    if (e.target.closest && !e.target.closest('.export-menu')) closeExportMenu();
});

function exportJournal() {
    var txt = 'CHRONICLE OF ' + (state.currentName || 'Unnamed Vampire') +
              '\n=======================================\n\n';

    var boxed = val('boxedExpText');
    if (boxed) txt += '--- BOXED EXPERIENCE ---\n' + boxed + '\n\n';

    if (state.journalHistory.length > 0) {
        txt += '--- NARRATIVE JOURNAL ---\n';
        state.journalHistory.forEach(function (entry) {
            txt += '[Prompt ' + entry.prompt + (entry.alt ? ' — ' + entry.alt : '') + ']\n' + entry.text + '\n\n';
        });
    }

    txt += '--- ACTIVE MEMORIES ---\n' + journalMemoriesText(state.memories);
    txt += '--- DIARY / STORAGE ---\n' + journalMemoriesText(state.diary);

    downloadFile(txt, 'Chronicle.txt', 'text/plain');
}

// B9: the same chronicle as Markdown, for pasting into a notes app or repo.
function exportJournalMarkdown() {
    var name = state.currentName || 'Unnamed Vampire';
    var md = '# Chronicle of ' + name + '\n\n';

    var boxed = val('boxedExpText');
    if (boxed.trim()) {
        md += '> **The Boxed Experience**\n>\n' +
              boxed.split('\n').map(function (l) { return '> ' + l; }).join('\n') + '\n\n';
    }

    if (state.journalHistory.length) {
        md += '## Narrative Journal\n\n';
        state.journalHistory.forEach(function (e) {
            md += '### Prompt ' + e.prompt + (e.alt ? ' (' + e.alt + ')' : '') + '\n\n' + e.text + '\n\n';
        });
    }

    md += memoriesMarkdown('Active Memories', state.memories);
    md += memoriesMarkdown('Diary', state.diary);
    md += traitsMarkdown();

    downloadFile(md, 'Chronicle.md', 'text/markdown');
    toast('Markdown chronicle exported.', 'info');
}

function memoriesMarkdown(heading, list) {
    var kept = list.filter(function (m) { return !m.lost; });
    if (!kept.length) return '';
    var out = '## ' + heading + '\n\n';
    kept.forEach(function (m) {
        out += '### ' + (m.theme || 'Untitled Memory') +
            (m.memState !== 'normal' ? ' *(' + m.memState + ')*' : '') + '\n\n';
        m.experiences.forEach(function (x) {
            if (x.trim()) out += '- ' + x.trim() + '\n';
        });
        out += '\n';
    });
    return out;
}

function traitsMarkdown() {
    function group(label, list, fmt) {
        if (!list.length) return '';
        return '### ' + label + '\n\n' + list.map(function (e) {
            return '- ' + (e.lost ? '~~' + (fmt ? fmt(e) : e.text) + '~~' : (fmt ? fmt(e) : e.text));
        }).join('\n') + '\n\n';
    }
    var out = '## Traits\n\n';
    out += group('Skills', state.skills, function (s2) {
        return (s2.checked ? '[x] ' : '[ ] ') + s2.text;
    });
    out += group('Resources', state.resources);
    out += group('Characters', state.characters, function (c) {
        return c.text + ' — ' + c.type + (c.doom ? ' (' + new Array(c.doom + 1).join('•') + ')' : '');
    });
    out += group('Marks', state.marks);
    return out;
}

function downloadFile(text, filename, mime) {
    var blob = new Blob([text], { type: mime });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
}

// B9: print / save-as-PDF the rendered chronicle. The print stylesheet hides
// every control and shows only #journalTabContent.
function printChronicle() {
    showTab('journal');
    renderJournalTab();
    // Closed <details> never print their content: open every entry first.
    var d = document.querySelectorAll('#journalTabContent details');
    for (var i = 0; i < d.length; i++) d[i].open = true;
    setTimeout(function () { window.print(); }, 60);
}

// ==========================================
// THE KEEPSAKE — the chronicle as a finished book (both games)
// ==========================================
// A book model: { title, subtitle, setting, initials, span, nights[{ label,
// art, text, who, tag }], sections[{ h, items[{ title, tag, lines[], struck }] }],
// ending{ art, title, text } }. Each game builds one (tyovBook / symaBook);
// renderKeepsake draws it as pages; printKeepsake prints only the book.
function tyovBook() {
    var name = state.currentName || 'Unnamed Vampire';
    var nights = state.journalHistory.map(function (e, i) {
        var m = /^(\d+)([abc]?)/.exec(String(e.prompt || '')) || [];
        var num = parseInt(m[1], 10), tier = m[2] || 'a';
        var key = 'moon';
        if (num && typeof promptDB !== 'undefined' && promptDB[num]) {
            key = TYOV.promptVignette(TYOV.getPromptText(promptDB, num, { a: 1, b: 2, c: 3 }[tier] || 1));
        }
        return { label: 'Night ' + (i + 1) + ' · Prompt ' + e.prompt + (e.alt ? ' (' + e.alt + ')' : ''), art: key, text: e.text };
    });
    var mems = function (list, label) {
        return list.filter(function (m) { return m.theme || m.experiences.some(function (x) { return x.trim(); }); }).map(function (m) {
            return { title: m.theme || 'Untitled Memory', tag: label || (m.memState !== 'normal' ? m.memState : ''),
                lines: m.experiences.filter(function (x) { return x.trim(); }), struck: m.lost };
        });
    };
    var traits = function (list, fmt) {
        return list.filter(function (e) { return e.text; }).map(function (e) {
            return { title: e.text, tag: fmt ? fmt(e) : '', lines: [], struck: e.lost };
        });
    };
    var sections = [
        { h: 'Memories', items: mems(state.memories) },
        { h: 'The Diary', items: mems(state.diary, 'diary') },
        { h: 'Characters', items: traits(state.characters, function (c) { return c.lost ? 'dead' : c.type.toLowerCase(); }) },
        { h: 'Skills', items: traits(state.skills, function (x) { return x.checked ? 'checked' : ''; }) },
        { h: 'Resources', items: traits(state.resources) },
        { h: 'Marks', items: traits(state.marks) }
    ];
    var boxed = val('boxedExpText').trim();
    if (boxed) sections.unshift({ h: 'The Boxed Experience', items: [{ title: '', lines: [boxed] }] });
    return {
        title: name,
        subtitle: 'A chronicle of Thousand Year Old Vampire',
        setting: state.namesHistory.length ? 'Also called ' + state.namesHistory.join(', ') : '',
        initials: TYOV.monogram(name).initials || '?',
        span: state.journalHistory.length + (state.journalHistory.length === 1 ? ' night' : ' nights') +
            (state.currentPrompt ? ' · last at Prompt ' + state.currentPrompt : ''),
        nights: nights,
        sections: sections,
        ending: state.gameOver && (state.rewrittenEnding || '').trim() && heldArtifact()
            ? { art: 'art-hero', title: 'The ending, rewritten', text: state.rewrittenEnding.trim() + '\n*Rewritten with ' + (heldArtifact().text || 'the artifact') + ', as Prompt 10b allows.*' }
            : state.gameOver
            ? { art: 'art-grave', title: 'The game is over', text: state.display.promptText || '' }
            : { art: 'art-hero', title: 'The night goes on', text: 'This chronicle is not finished. The vampire is still out there.' }
    };
}

function renderKeepsake(b) {
    function lines(arr) { return arr.map(function (x) { return '<p>' + parseMarkdown(x) + '</p>'; }).join(''); }
    var toc = ['Cover'];
    var html = '<section class="ks-page ks-cover">' +
        '<div class="ks-seal" aria-hidden="true">' + escapeHtml(b.initials) + '</div>' +
        '<h1 class="ks-title">' + escapeHtml(b.title) + '</h1>' +
        '<p class="ks-sub">' + escapeHtml(b.subtitle) + '</p>' +
        (b.setting ? '<p class="ks-setting">' + escapeHtml(b.setting) + '</p>' : '') +
        '<p class="ks-span">' + escapeHtml(b.span) + '</p>' +
        artHtml('art-hero', 'ks-cover-art') + '</section>';
    if (b.nights.length) {
        toc.push('The nights');
        html += '<section class="ks-page ks-nights"><h2 class="ks-h">The nights</h2>' + b.nights.map(function (n) {
            return '<article class="ks-night">' +
                '<svg class="ks-art" aria-hidden="true" viewBox="0 0 160 56"><use href="#art-v-' + escapeHtml(n.art || 'moon') + '"/></svg>' +
                '<h3 class="ks-label">' + escapeHtml(n.label) + (n.tag ? ' <span class="ks-tag">' + escapeHtml(n.tag) + '</span>' : '') + '</h3>' +
                (n.who ? '<p class="ks-who">' + escapeHtml(n.who) + '</p>' : '') +
                '<div class="ks-text">' + (n.text ? lines(String(n.text).split(/\n+/)) : '<p class="ks-muted">(nothing written)</p>') + '</div></article>';
        }).join('<p class="ks-orn" aria-hidden="true">❦</p>') + '</section>';
    }
    b.sections.forEach(function (sec) {
        if (!sec.items.length) return;
        toc.push(sec.h);
        html += '<section class="ks-page ks-sec"><h2 class="ks-h">' + escapeHtml(sec.h) + '</h2><ul class="ks-items">' + sec.items.map(function (it) {
            return '<li class="' + (it.struck ? 'is-struck' : '') + '">' +
                (it.title ? '<span class="ks-item-t">' + escapeHtml(it.title) + '</span>' : '') +
                (it.tag ? ' <span class="ks-tag">' + escapeHtml(it.tag) + '</span>' : '') +
                (it.lines && it.lines.length ? '<div class="ks-text">' + lines(it.lines) + '</div>' : '') + '</li>';
        }).join('') + '</ul></section>';
    });
    if (b.guide) {
        toc.push('How this game is played');
        html += '<section class="ks-page ks-guide"><h2 class="ks-h">How this game is played</h2>' +
            '<div class="ks-text">' + lines(b.guide) + '</div></section>';
    }
    toc.push('The end');
    html += '<section class="ks-page ks-end">' + artHtml(b.ending.art, 'ks-end-art') +
        '<h2 class="ks-h">' + escapeHtml(b.ending.title) + '</h2>' +
        (b.ending.text ? '<div class="ks-text">' + lines(String(b.ending.text).split(/\n+/)) + '</div>' : '') +
        '<p class="ks-orn" aria-hidden="true">❦</p></section>';
    // contents after the cover
    var contents = '<section class="ks-page ks-toc"><h2 class="ks-h">Contents</h2><ol>' +
        toc.slice(1).map(function (t) { return '<li>' + escapeHtml(t) + '</li>'; }).join('') + '</ol></section>';
    var i = html.indexOf('</section>') + '</section>'.length;
    return html.slice(0, i) + contents + html.slice(i);
}

// 10b: "If you still have it when you achieve any game-ending result, you may
// rewrite the ending as you like."
function heldArtifact() {
    return state.resources.filter(function (r) { return r.loseFirst && !r.lost; })[0] || null;
}
function openRewriteEnding() {
    var art = heldArtifact();
    if (!art || !state.gameOver) return;
    editCtx = null;
    setText('editSheetTitle', 'Rewrite the ending');
    el('editSheetBody').innerHTML =
        '<p class="section-help is-open">You still hold <b>' + escapeHtml(art.text || 'the artifact') + '</b>. Prompt 10b lets you rewrite the ending as you like. It replaces the last page of your book.</p>' +
        '<textarea id="rewriteEndText" class="autogrow page-textarea" rows="6" placeholder="How does it really end?" ' +
            'oninput="state.rewrittenEnding = this.value; autoGrow(this)">' + escapeHtml(state.rewrittenEnding || '') + '</textarea>' +
        '<div class="sheet-actions"><button onclick="closeEditSheet(); renderNight(); persist()">Done</button></div>';
    openEditSheetEl();
    var ta = el('rewriteEndText');
    if (ta) { autoGrow(ta); ta.focus(); }
}

// The optional "How this game is played" page — a short summary in the app's
// own words, for whoever reads the book later. A per-device preference.
var KS_GUIDE = {
    tyov: [
        'This book was written by playing *Thousand Year Old Vampire* by Tim Hutchings, a game for one person played by writing.',
        'The player made a vampire: a few Skills, Resources and people, and five Memories of a mortal life. Then, night after night, dice chose one of eighty numbered Prompts. Each Prompt asked a question about the vampire’s long unlife and told the player what to gain or lose.',
        'Every answer became an Experience, kept inside a Memory. A vampire can only hold five Memories. To make room it moves them into a Diary, or forgets them forever. Over the centuries people die, things are lost, and the past wears away.',
        'The chronicle ends when a Prompt says the game is over. What is left in this book is what the vampire still remembers, and what the player wrote down along the way.'
    ],
    syma: [
        'This book was written by playing *So You’ve Met a Thousand Year Old Vampire* by Tim Hutchings, a game played by writing.',
        'The player is a mortal whose ordinary life is interrupted by a Vampire. Dice chose numbered Prompts, and for each one the player picked one of two paths and wrote an Experience.',
        'Experiences are kept in Arcs. Each new one changes the last Experience of an Arc into something else: a Life, a Trust, a Secret, a Strength or a Betrayal. Experiences are what the mortal believes, not always what is true.',
        'Danger is counted in Skulls. A hidden die waits in the Coffin; when the story asks, it is revealed, and if it is lower than the Skulls, the Vampire ends that story.'
    ]
};
function keepsakeGuideOn() {
    try { return localStorage.getItem('tyov_ks_guide') === '1'; } catch (e) { return false; }
}
function setKeepsakeGuide(on) {
    try { localStorage.setItem('tyov_ks_guide', on ? '1' : '0'); } catch (e) { /* private mode */ }
    var k = el('keepsake'), top = k.scrollTop;
    openKeepsake();
    k.scrollTop = top;
}

function openKeepsake() {
    var book = activeGame === 'syma' ? symaBook() : tyovBook();
    var guideOn = keepsakeGuideOn();
    if (guideOn) book.guide = KS_GUIDE[activeGame === 'syma' ? 'syma' : 'tyov'];
    var cb = el('ksGuide');
    if (cb) cb.checked = guideOn;
    el('ksBook').innerHTML = renderKeepsake(book);
    var k = el('keepsake');
    if (k.hidden) {
        k.hidden = false;
        k.scrollTop = 0;
        var c = k.querySelector('.ks-bar button');
        if (c) c.focus({ preventScroll: true });
    }
    document.body.classList.add('keepsake-open');
}
function closeKeepsake() {
    el('keepsake').hidden = true;
    document.body.classList.remove('keepsake-open');
}
function printKeepsake() {
    document.body.classList.add('ks-printing');
    setTimeout(function () { window.print(); }, 60);
}
window.addEventListener('afterprint', function () { document.body.classList.remove('ks-printing'); });
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !el('keepsake').hidden) closeKeepsake();
});

function journalMemoriesText(list) {
    var out = '';
    list.forEach(function (m) {
        if (m.lost) return;
        out += '[' + m.theme + ']\n';
        m.experiences.forEach(function (x) {
            if (x.trim() !== '') out += '- ' + x + '\n';
        });
        out += '\n';
    });
    return out;
}

// ==========================================
// GAMEPLAY MECHANICS (DICE & PROMPTS)
// ==========================================

function archiveJournal() {
    var ta = el('promptJournal');
    var jText = ta.value.trim();
    if (jText !== '' && state.currentPrompt !== 0) {
        var visits = state.promptVisits[state.currentPrompt] || 1;
        var al = altLabel(state.currentPrompt, visits);
        state.journalHistory.push(al ? { prompt: state.currentPrompt + getTier(visits), text: jText, alt: al } : { prompt: state.currentPrompt + getTier(visits), text: jText });
        ta.value = '';
        autoGrow(ta); // shrink back after the entry is archived
        state.currentJournal = '';
    }
}

// Adopt New Name. If the player already typed the new name over the old one
// (the field opens with it selected), the old name goes to the history and
// the new one stays; otherwise the current name is archived and the field
// cleared so the new one can be typed.
var nameAtEdit = '';
function changeName() {
    var input = el('currentName');
    var v = input.value.trim();
    if (nameAtEdit && v && v !== nameAtEdit) {
        pushUndo();
        state.namesHistory.push(nameAtEdit);
        nameAtEdit = v;
        state.currentName = input.value;
        renderNameHistory();
        persist();
        editName(false);
        toast('Your old name, ' + state.namesHistory[state.namesHistory.length - 1] + ', is kept in your past names.');
        return;
    }
    if (v !== '') {
        pushUndo();
        state.namesHistory.push(input.value);
        renderNameHistory();
        input.value = '';
        state.currentName = '';
        nameAtEdit = '';
        syncNameDisplay();
        persist();
        input.focus(); // stay in edit mode so the new name can be typed
    }
}

// The name is shown as the page title; the input + Adopt New Name live in a
// row revealed by the quill. The input stays in the DOM (persist reads it).
function syncNameDisplay() {
    var input = el('currentName');
    var text = el('nameDisplayText');
    if (!input || !text) return;
    var v = input.value.trim();
    text.textContent = v || input.getAttribute('placeholder') || '';
    text.classList.toggle('is-empty', !v);
    renderPortraitSigil();
}

function editName(open) {
    var row = el('nameEditRow');
    var disp = el('nameDisplay');
    if (!row || !disp) return;
    row.hidden = !open;
    disp.hidden = !!open;
    if (open) {
        var input = el('currentName');
        nameAtEdit = input.value.trim();
        input.focus();
        input.select();
    } else {
        syncNameDisplay();
        disp.focus();
    }
}

// Enter / Esc close the editor. preventDefault matters: focus moves back to
// the name button during keydown, and Enter's default activation would
// otherwise "click" it and reopen the editor immediately.
function nameKeydown(e) {
    if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        editName(false);
    }
}

// Leaving the edit row (focus moves outside it) closes it again.
document.addEventListener('focusout', function (e) {
    var row = el('nameEditRow');
    if (!row || row.hidden || !row.contains(e.target)) return;
    setTimeout(function () {
        if (!row.hidden && !row.contains(document.activeElement)) editName(false);
    }, 0);
});

function calculateMove() {
    return TYOV.rollDice({ reverse: checked('optReverseTime') || !!reverseMarkHeld(), multi: checked('optMultiplayer'), add: !!state.nextRollAdd });
}

// B11: brief dice-roll animation. Flashes random faces, then settles on the
// actual d10/d6 and the net movement. Purely cosmetic; state updates happen
// immediately in rollAndMove regardless.
// SVG dice. The d10 is drawn as the kite face of a pentagonal
// trapezohedron with its number; the d6 as a bone cube face with pips.
var D6_PIPS = {
    1: [[24, 24]],
    2: [[15, 15], [33, 33]],
    3: [[15, 15], [24, 24], [33, 33]],
    4: [[15, 15], [33, 15], [15, 33], [33, 33]],
    5: [[15, 15], [33, 15], [24, 24], [15, 33], [33, 33]],
    6: [[15, 14], [33, 14], [15, 24], [33, 24], [15, 34], [33, 34]]
};
function dieFace(val, cls) {
    if (cls === 'd6') {
        var pips = (D6_PIPS[val] || []).map(function (p) {
            return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.6"/>';
        }).join('');
        return '<svg class="die die-d6" viewBox="0 0 48 48" role="img" aria-label="d6: ' + val + '">' +
            '<rect class="die-body" x="4" y="4" width="40" height="40" rx="8"/>' +
            '<g class="die-pips">' + pips + '</g></svg>';
    }
    return '<svg class="die die-d10" viewBox="0 0 48 48" role="img" aria-label="d10: ' + val + '">' +
        '<path class="die-body" d="M24 2.5 45 20 24 45.5 3 20Z"/>' +
        '<path class="die-facet" d="M3 20 24 28.5 45 20M24 28.5V45.5"/>' +
        '<text x="24" y="22.5" text-anchor="middle" dominant-baseline="middle">' + val + '</text></svg>';
}
function d10Faces(a, b, multi) {
    return multi
        ? dieFace(a, 'd10') + '<span class="die-op">+</span>' + dieFace(b, 'd10')
        : dieFace(a, 'd10');
}
function animateDice(m) {
    var box = el('diceAnim');
    if (!box) return;
    clearInterval(box._t);
    var op = '<span class="die-op">−</span>';
    function faces(a, a2, b) {
        var tens = d10Faces(a, a2, m.multi);
        var six = dieFace(b, 'd6');
        // Rev. Time reads d6 − d10, so show the dice in that order.
        return m.reverse ? six + op + tens : tens + op + six;
    }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ticks = reduce ? 99 : 0;
    box.classList.toggle('rolling', !reduce);
    box._t = setInterval(function () {
        ticks++;
        if (ticks <= 8) {
            box.innerHTML = faces(1 + Math.floor(Math.random() * 10), 1 + Math.floor(Math.random() * 10),
                1 + Math.floor(Math.random() * 6));
        } else {
            clearInterval(box._t);
            box.classList.remove('rolling');
            box.innerHTML = faces(m.d10_1, m.d10_2, m.d6) +
                '<span class="die-net">= ' + (m.diff >= 0 ? '+' : '') + m.diff + '</span>';
        }
    }, reduce ? 0 : 55);
}

// The number seal on the Prompt card: the Prompt number with its a/b/c tier.
function renderPromptSeal() {
    var seal = el('promptSeal');
    if (!seal) return;
    var p = state.currentPrompt;
    var visits = state.promptVisits[p] || 0;
    // A small line-art picture of what tonight's Prompt is about.
    var vig = el('promptVignette');
    if (vig) {
        vig.toggleAttribute('hidden', p < 1);
        var use = vig.querySelector('use');
        if (use && p >= 1) use.setAttribute('href', '#art-v-' + TYOV.promptVignette(state.display.promptText));
    }
    if (p < 1) {
        seal.className = 'prompt-seal is-empty';
        seal.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-die"/></svg>';
        return;
    }
    seal.className = 'prompt-seal' + (state.gameOver ? ' is-ended' : '');
    seal.innerHTML = '<span class="seal-num">' + p + '</span>' +
        (visits >= 1 && visits <= 3 ? '<span class="seal-tier">' + getTier(visits) + '</span>' : '');
}

// 1–80 progress track: visited Prompts as ticks (taller for repeat visits),
// the current one as a gold bead, and the end zone (72–80, where every Prompt
// ends the game) shaded.
function renderProgressTrack() {
    var box = el('progressTrack');
    if (!box) return;
    var cur = state.currentPrompt;
    if (cur < 1) { box.innerHTML = ''; box.hidden = true; return; }
    box.hidden = false;
    function pos(n) { return ((n - 1) / 79 * 100).toFixed(2) + '%'; }
    var marks = TYOV.trackMarks(state.promptVisits, cur);
    var ticks = marks.map(function (m) {
        return '<span class="pt-tick v' + Math.min(m.visits, 3) + (m.current ? ' is-current' : '') +
            '" style="left:' + pos(m.n) + '"></span>';
    }).join('');
    box.innerHTML =
        '<div class="pt-rail"><span class="pt-end" style="left:' + pos(72) + '"></span>' + ticks +
            '<span class="pt-bead" style="left:' + pos(cur) + '"></span></div>' +
        '<div class="pt-labels"><span>1</span><span>80</span></div>';
    box.setAttribute('aria-label', 'Prompt ' + cur + ' of 80. ' + marks.length + ' Prompts visited.');
}

// Memory-slot candles (Play side column + Character tab).
function candleSvg(kind) {
    var flame = kind === 'lit'
        ? '<g class="flame"><path class="flame-outer" d="M10 1.5C13 6 14.2 8.6 14.2 10.6a4.2 4.2 0 0 1-8.4 0C5.8 8.6 7 6 10 1.5Z"/>' +
          '<path class="flame-inner" d="M10 6.5c1.4 2 2 3.2 2 4.2a2 2 0 0 1-4 0c0-1 .6-2.2 2-4.2Z"/></g>'
        : '';
    var body = kind === 'lost' ? '' :
        '<line class="wick" x1="10" y1="12.5" x2="10" y2="16"/>' +
        '<path class="wax" d="M5.5 16h9v20h-9z"/><path class="drip" d="M8 16v4.5a1.2 1.2 0 0 0 2.4 0V16"/>';
    return '<svg class="candle candle-' + kind + '" viewBox="0 0 20 44" aria-hidden="true">' + flame + body +
        '<path class="dish" d="M2 37.5h16l-1.6 3.5H3.6Z"/></svg>';
}
function renderCandles() {
    var states = TYOV.candleStates(state.memories, state.maxMemories, 5);
    var lit = states.filter(function (x) { return x === 'lit'; }).length;
    var label = lit + ' of ' + state.maxMemories + ' Memory slots in use';
    ['candlesPlay', 'candlesChar'].forEach(function (id) {
        var box = el(id);
        if (!box) return;
        box.innerHTML = states.map(candleSvg).join('');
        box.setAttribute('aria-label', label);
        box.title = label;
    });
    var c = el('playMemCount');
    if (c) c.textContent = lit + '/' + state.maxMemories;
}

// The text for a Prompt visit: an Appendix One swap if one applies, else the book's.
var ALT_LISTS = null;
function altLists() {
    if (!ALT_LISTS && typeof tyovAlt !== 'undefined') ALT_LISTS = { alt: tyovAlt, starts: tyovAltStarts, endings: tyovAltEndings };
    return ALT_LISTS;
}
function promptTextFor(num, visits) {
    var t = TYOV.altText((state.alts || {})[num], visits, altLists());
    return t || getPromptText(promptDB, num, visits);
}
// Tonight's Prompt's steps/flags: Appendix One swaps go through TYOV.ALT_FIXES.
function altKey() {
    var p = state.currentPrompt, v = state.promptVisits[p] || 1, pick = (state.alts || {})[p];
    if (!pick || !TYOV.altText(pick, v, altLists())) return '';
    return pick.kind === 'alt' ? pick.id + getTier(v) : pick.kind + pick.id;
}
// Alt. ending E: "You live for another 1,000 years" — the game goes on.
function seasonEnding() { return altKey() === 'endE'; }
function curActions() { return TYOV.altActions(state.display.promptText, altKey()); }
function curFlags() { return TYOV.altFlags(state.display.promptText, altKey()); }
// Alt. 77a: time runs backwards while the chosen Mark is held.
function reverseMarkHeld() {
    if (!state.reverseMark) return null;
    return state.marks.filter(function (m) { return m.id === state.reverseMark && !m.lost; })[0] || null;
}
// Alt. 55c: "on your next roll, add the D6 instead of subtracting it".
function setNextRollAdd() {
    pushUndo();
    state.nextRollAdd = true;
    renderNight();
    persist();
    toast('Your next roll adds the d6.');
}
// The roll beat names any lasting dice rule.
function renderRollRule() {
    var r = el('rollRule');
    if (!r) return;
    var held = reverseMarkHeld(), bits = [];
    if ((state.season || 1) > 1 && state.currentPrompt === 0) bits.push('Season ' + state.season + ': you begin again at Prompt 0. Prompts already used stay used.');
    if (state.nextRollAdd) bits.push('Next roll: d10 + d6.');
    else if (held) bits.push('While you bear “' + (held.text || 'that Mark') + '”, time runs backwards: d6 − d10. Replayed events swap losing and creating a Resource.');
    r.textContent = bits.join(' ');
    r.hidden = !bits.length || !!state.gameOver;
}
// Alt. 134a: "keep it forever and do not count it toward your Memory limits" —
// the Boxed Experience is the app's place for such an Experience.
function keepForever() {
    var text = val('promptJournal').trim();
    if (!text) return;
    pushUndo();
    var box = el('boxedExpText');
    if (box) { box.value = (box.value.trim() ? box.value.trim() + '\n\n' : '') + text; autoGrow(box); }
    cue('keep');
    finishNight();
}
function altLabel(num, visits) {
    var pick = (state.alts || {})[num];
    if (!pick || !TYOV.altText(pick, visits, altLists())) return '';
    return pick.kind === 'start' ? 'Alt. start ' + pick.id : pick.kind === 'end' ? 'Alt. ending ' + pick.id : 'Alt. ' + pick.id.replace('-2', '′') + getTier(visits);
}

// Appendix One: swap tonight's Prompt for an alternative ("use one of these
// in place of that number"). Offered on the Read beat.
function openAltPicker() {
    var p = state.currentPrompt, v = state.promptVisits[p] || 1;
    var lists = altLists();
    if (!lists || p < 1) return;
    var used = Object.keys(state.alts || {}).filter(function (k) { return +k !== p && state.alts[k].kind === 'alt'; })
        .map(function (k) { return state.alts[k].id; });
    var all = TYOV.altChoices(p, v, lists, used);
    var picks = p >= 72 ? all : TYOV.pickSuggestions(all, 4);
    setText('editSheetTitle', p >= 72 ? 'Choose another ending' : 'Choose an alternative Prompt');
    editCtx = null;
    el('editSheetBody').innerHTML = '<p class="section-help is-open">' + (p >= 72
            ? 'Appendix One offers other endings. The game still ends.'
            : 'Appendix One: use one of these in place of Prompt ' + p + '. Its later entries follow your next visits here.') + '</p>' +
        picks.map(function (c) {
            var lab = c.kind === 'start' ? 'Start ' + c.id : c.kind === 'end' ? 'Ending ' + c.id : 'Alt. ' + c.id.replace('-2', '′');
            return '<button type="button" class="tp-row alt-row" onclick="useAlt(\'' + c.kind + '\',\'' + c.id + '\')"><span><b>' + escapeHtml(lab) + '.</b> ' + escapeHtml(c.t) + '</span></button>';
        }).join('') +
        '<div class="sheet-actions">' + (p < 72 ? '<button class="btn-strike" onclick="openAltPicker()">Other ideas</button>' : '') +
        ((state.alts || {})[p] ? '<button class="btn-strike" onclick="useAlt(null)">Back to the book’s Prompt</button>' : '') +
        '<button class="btn-strike" onclick="closeEditSheet()">Cancel</button></div>';
    openEditSheetEl();
}
function useAlt(kind, id) {
    var p = state.currentPrompt, v = state.promptVisits[p] || 1;
    pushUndo();
    state.alts = state.alts || {};
    if (kind) {
        state.alts[p] = { kind: kind, id: String(id) };
        if (kind !== 'alt') state.alts[p].visit = v;
    } else delete state.alts[p];
    closeEditSheet();
    updatePromptDisplay(p, v);
    state.display.promptResult = 'Proceed to Prompt ' + p + getTier(v) + (altLabel(p, v) ? ' (' + altLabel(p, v) + ')' : '');
    applyDisplay();
    state.turn = { stage: 'reveal', done: [] };
    updatePromptMeta();
    if (p >= 72) checkGameOver();
    renderNight();
    persist();
    announce(state.display.promptText);
}

function updatePromptDisplay(promptNum, visits) {
    state.display.promptText = promptTextFor(promptNum, visits);
    el('promptTextDisplay').innerText = state.display.promptText;
    turnPage();
}

// Brief page-turn on the Prompt card when a new Prompt arrives (CSS animation;
// suppressed under prefers-reduced-motion).
function turnPage() {
    var card = el('promptCard');
    if (!card) return;
    card.classList.remove('turning');
    void card.offsetWidth; // restart the animation
    card.classList.add('turning');
}

// Show/hide a small note element under the prompt.
function toggleNote(id, show) { var e = el(id); if (e) e.style.display = show ? 'block' : 'none'; }

// Update the tier/visit badge (B6) and the auto-advance (A9) / optional-end
// (A10) notes from the current position.
function updatePromptMeta() {
    var p = state.currentPrompt;
    var visits = state.promptVisits[p] || 0;
    var badge = el('tierBadge');
    if (badge) {
        if (p >= 1 && visits >= 1) {
            badge.textContent = visits > 3
                ? 'Prompt ' + p + ' — all entries (a, b, c) answered'
                : 'Entry ' + p + getTier(visits) + ' · visit ' + visits +
                  (visits === 1 ? ' (first)' : visits === 2 ? ' (second)' : ' (third)');
        } else {
            badge.textContent = '';
        }
    }
    toggleNote('advanceNote', p >= 1 && visits > 3 && !state.gameOver);
    toggleNote('endNote', p === 69 && visits === 3 && !state.gameOver);
    updateTierExplain();
    renderPromptSeal();
    renderProgressTrack();
    updatePromptSuggestions();
    updatePromptBanner();
    renderNight();
}

function checkGameOver() {
    var ending = state.currentPrompt >= 72 && state.currentPrompt <= 80 && !seasonEnding();
    // Ending E swapped in on a game-over Prompt: the story is not over.
    if (!ending && seasonEnding() && state.gameOver) {
        state.gameOver = false;
        state.display.promptResult = state.display.promptResult.replace(' [GAME OVER]', '');
        setText('promptResult', state.display.promptResult);
    }
    if (ending && !state.gameOver) {
        // Same reason as declareGameOver: nothing will archive it later.
        archiveJournal();
    }
    if (ending) state.gameOver = true;
    var roll = el('btnRoll');
    if (roll) roll.disabled = !!state.gameOver;
    if (state.gameOver && state.display.promptResult.indexOf('[GAME OVER]') === -1) {
        state.display.promptResult += ' [GAME OVER]';
        setText('promptResult', state.display.promptResult);
    }
    // gameOver may have just flipped after the meta/coach pass ran.
    renderPromptSeal();
    updatePromptSuggestions();
    checkSurvivalState();
    showAgeNudgeIfDue();
    renderNight();
}

// Roll counters that drive the old-age (A12) and backup (B12) nudges.
function tickRollCounters() {
    state.rollsSinceOldAge = (state.rollsSinceOldAge || 0) + 1;
    state.rollsSinceBackup = (state.rollsSinceBackup || 0) + 1;
    showAgeNudgeIfDue();
    showBackupNudgeIfDue();
}

function showAgeNudgeIfDue() {
    var activeMortals = state.characters.filter(function (c) { return c.type === 'Mortal' && !c.lost && !c.unaging; }).length;
    toggleNote('ageNudge', (state.rollsSinceOldAge || 0) >= 5 && activeMortals > 0 && !state.gameOver);
}
function dismissAgeNudge() {
    state.rollsSinceOldAge = 0;
    toggleNote('ageNudge', false);
    persist();
}
function showBackupNudgeIfDue() {
    toggleNote('backupNudge', (state.rollsSinceBackup || 0) >= 20);
}
function dismissBackupNudge() {
    toggleNote('backupNudge', false);
}

function rollAndMove() {
    if (state.gameOver) return;
    pushUndo();
    archiveJournal();
    playSound('dice');
    cue('roll');

    // The first roll counts from Prompt 1; a later season starts at Prompt 0 (ending E).
    if (state.currentPrompt === 0 && (state.season || 1) < 2) state.currentPrompt = 1;

    if (state.nextPrompt) { goToPendingPrompt(); return; }
    var m = calculateMove();
    animateDice(m);
    setChecked('optReverseTime', false); // Rev. Time is a one-shot; clear it now (A4).
    state.nextRollAdd = false;           // so is alt. 55c's "add the D6"
    var landed = Math.max(1, state.currentPrompt + m.diff);
    state.currentPrompt = TYOV.nextOpenPrompt(promptDB, landed, state.promptVisits);
    state.promptVisits[state.currentPrompt] = (state.promptVisits[state.currentPrompt] || 0) + 1;

    var visits = state.promptVisits[state.currentPrompt];
    var tier = getTier(visits);
    var d10Str = m.multi ? (m.d10_1 + ' + ' + m.d10_2) : ('' + m.d10_1);
    var detail = 'Rolled ' + (m.add ? ('d10(' + d10Str + ') + d6(' + m.d6 + ')') : m.reverse
        ? ('d6(' + m.d6 + ') - d10(' + d10Str + ')')
        : ('d10(' + d10Str + ') - d6(' + m.d6 + ')')) + '. Moved by ' + m.diff + '.' +
        (landed !== state.currentPrompt ? ' Prompt ' + landed + ' was used up, so on to Prompt ' + state.currentPrompt + '.' : '');

    state.display.rollDetails = detail;
    state.display.promptResult = 'Proceed to Prompt ' + state.currentPrompt + tier;

    updatePromptDisplay(state.currentPrompt, visits);
    addToHistoryLog('Prompt ' + state.currentPrompt + tier + ' (' + detail + ')');
    announce('Moved ' + m.diff + '. Prompt ' + state.currentPrompt + tier + '. ' + state.display.promptText);

    tickRollCounters();
    applyDisplay();
    state.turn = { stage: 'reveal', done: [] }; // a new Prompt: read it next
    updatePromptMeta();
    checkTriggers();
    checkGameOver();
    persist();
}

// A Prompt said where the next move goes (48c → Prompt 10): no dice.
function goToPendingPrompt() {
    var target = TYOV.nextOpenPrompt(promptDB, state.nextPrompt, state.promptVisits);
    state.nextPrompt = 0;
    state.currentPrompt = target;
    state.promptVisits[target] = (state.promptVisits[target] || 0) + 1;
    var visits = state.promptVisits[target], tier = getTier(visits);
    state.display.rollDetails = 'Returned to Prompt ' + target + ' (no roll).';
    state.display.promptResult = 'Proceed to Prompt ' + target + tier;
    updatePromptDisplay(target, visits);
    addToHistoryLog('Returned to Prompt ' + target + tier);
    announce('Prompt ' + target + tier + '. ' + state.display.promptText);
    tickRollCounters();
    applyDisplay();
    state.turn = { stage: 'reveal', done: [] };
    updatePromptMeta();
    checkTriggers();
    checkGameOver();
    persist();
}

function jumpToPrompt() {
    var target = parseInt(val('jumpPromptNum'), 10);
    if (!(target >= 1 && target <= 80)) {
        toast('Enter a prompt number between 1 and 80.', 'warn');
        return;
    }
    pushUndo();
    archiveJournal();
    playSound('page');
    state.currentPrompt = target;
    state.promptVisits[target] = (state.promptVisits[target] || 0) + 1;
    var visits = state.promptVisits[target];
    var tier = getTier(visits);

    state.display.rollDetails = 'Manually jumped to Prompt ' + target + '.';
    state.display.promptResult = 'Proceed to Prompt ' + target + tier;
    updatePromptDisplay(target, visits);
    addToHistoryLog('Jumped to Prompt ' + target + tier);
    announce('Jumped to Prompt ' + target + tier + '. ' + state.display.promptText);

    applyDisplay();
    state.turn = { stage: 'reveal', done: [] }; // a new Prompt: read it next
    updatePromptMeta();
    checkTriggers();
    checkGameOver();
    persist();
    setVal('jumpPromptNum', '');
}

// Manual back-one-Prompt navigation (formerly "Accursed Strings"; that named
// Resource is an Appendix I mechanic, out of scope for the 1–80 app — A5).
function stepBackOnePrompt() {
    if (state.currentPrompt <= 1) return;
    pushUndo();
    archiveJournal();
    state.currentPrompt -= 1;
    var visits = state.promptVisits[state.currentPrompt] || 1;
    state.display.promptResult = 'Stepped back to Prompt ' + state.currentPrompt;
    updatePromptDisplay(state.currentPrompt, visits);
    addToHistoryLog('Stepped back to Prompt ' + state.currentPrompt);
    announce('Stepped back to Prompt ' + state.currentPrompt + '. ' + state.display.promptText);
    applyDisplay();
    state.turn = { stage: 'reveal', done: [] }; // a new Prompt: read it next
    updatePromptMeta();
    checkTriggers();
    persist();
}

// A9: after all three tiers are answered, offer to move to the next Prompt.
function advanceToNextPrompt() {
    if (state.currentPrompt >= 80) return;
    pushUndo();
    archiveJournal();
    playSound('page');
    state.currentPrompt += 1;
    state.promptVisits[state.currentPrompt] = (state.promptVisits[state.currentPrompt] || 0) + 1;
    var visits = state.promptVisits[state.currentPrompt];
    var tier = getTier(visits);
    state.display.rollDetails = 'Advanced to the next Prompt.';
    state.display.promptResult = 'Proceed to Prompt ' + state.currentPrompt + tier;
    updatePromptDisplay(state.currentPrompt, visits);
    addToHistoryLog('Advanced to Prompt ' + state.currentPrompt + tier);
    announce('Advanced to Prompt ' + state.currentPrompt + tier + '. ' + state.display.promptText);
    applyDisplay();
    state.turn = { stage: 'reveal', done: [] }; // a new Prompt: read it next
    updatePromptMeta();
    checkTriggers();
    checkGameOver();
    persist();
}

// ==========================================
// GUIDED PROMPT ACTIONS (A2 / A3)
// ==========================================

function uncheckedSkillCount() {
    return state.skills.filter(function (s) { return !s.lost && !s.checked; }).length;
}
function activeResourceCount() {
    return state.resources.filter(function (r) { return !r.lost; }).length;
}

// --- Guided prompt-action pickers (hovering popovers) -------------------
// Clicking "Check a Skill" / "Lose a Resource" opens a small popover anchored
// to the button, listing the relevant traits. Each row toggles that trait's
// state live: check/un-check a Skill, lose/restore a Resource. Which picker
// opens follows the rules substitution ladder (TYOV.resolveTraitAction): if you
// can't check a Skill you're steered to lose a Resource instead (and vice
// versa); if neither is possible you're offered "the game is over".

var openTraitPicker = null; // the currently-open popover element, or null

// When the ladder swaps the picker (no Skill to check → lose a Resource, or
// the reverse), a pick there completes the step that was asked for.
var ladderFor = null; // { kind: picker kind opened instead, step: step it stands for }
function promptCheckSkill() {
    ladderFor = null;
    var res = TYOV.resolveTraitAction('check', uncheckedSkillCount(), activeResourceCount());
    if (res.result === 'check' || !TYOV.ladderApplies('check', state.display.promptText)) {
        showTraitPicker('skills', el('btnCheckSkill'));
    } else if (res.result === 'substitute-lose') {
        toast(res.message, 'warn');
        showTraitPicker('resources', el('btnLoseResource'));
        ladderFor = { kind: 'resources', step: 'check' }; // after: opening closes any old picker
    } else {
        offerGameOver(res.message);
    }
}

function promptLoseResource() {
    ladderFor = null;
    var res = TYOV.resolveTraitAction('lose', uncheckedSkillCount(), activeResourceCount());
    if (res.result === 'lose' || !TYOV.ladderApplies('lose', state.display.promptText)) {
        showTraitPicker('resources', el('btnLoseResource'));
    } else if (res.result === 'substitute-check') {
        toast(res.message, 'warn');
        showTraitPicker('skills', el('btnCheckSkill'));
        ladderFor = { kind: 'skills', step: 'lose' }; // after: opening closes any old picker
    } else {
        offerGameOver(res.message);
    }
}

// "Kill a Character" — opens the picker of ALL Characters (kill or revive).
// Most kill prompts say "kill a Character" (5a, 17c, 19b, 35b, 36b…), which can
// include Immortals such as your sire; a couple (1a, 34b) specify a mortal, so
// the picker tags each row Mortal/Immortal and lists mortals first. A "+ New
// mortal Character" action covers the rules' "create a mortal if none are
// available". Unlike Skills/Resources this isn't part of the substitution ladder.
function promptKillCharacter() {
    showTraitPicker('characters', el('btnKillCharacter'));
}

function closeTraitPicker() {
    if (openTraitPicker && openTraitPicker.parentNode) {
        openTraitPicker.parentNode.removeChild(openTraitPicker);
    }
    openTraitPicker = null;
    ladderFor = null;
}

// kind: 'skills' (check/un-check) | 'resources' (lose/restore)
function showTraitPicker(kind, anchorBtn) {
    var toggleClosed = openTraitPicker && openTraitPicker.getAttribute('data-kind') === kind;
    closeTraitPicker();
    if (toggleClosed) return; // clicking the same button again closes it

    // Pickers open as a centred sheet over everything (never anchored inside a
    // collapsed section), so they work from step cards and menus alike.
    var container = document.body;
    var pop = document.createElement('div');
    pop.className = 'trait-picker';
    pop.setAttribute('data-kind', kind);
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', kind === 'skills' ? 'Check a Skill'
        : kind === 'characters' ? 'Kill a Character'
        : kind === 'memories' ? 'File as an Experience'
        : kind === 'memoryops' ? 'Memory actions'
        : kind === 'loseskills' ? 'Lose a Skill'
        : kind === 'losemarks' ? 'Lose a Mark'
        : kind === 'toimmortal' ? 'A mortal becomes immortal'
        : kind === 'unaging' ? 'A mortal stops aging'
        : kind === 'reversemark' ? 'Time runs backwards'
        : kind === 'chartores' ? 'A Character becomes a Resource'
        : kind === 'editmem' ? 'Rewrite a Memory'
        : kind === 'edittrait' ? 'Rewrite a trait' : 'Lose a Resource');
    pop.innerHTML = kind === 'memories' ? memoryPickerHTML()
        : kind === 'memoryops' ? memoryOpsHTML()
        : traitPickerHTML(kind);
    container.appendChild(pop);
    positionTraitPicker(pop, anchorBtn);
    openTraitPicker = pop;
    var first = pop.querySelector('.tp-row') || pop.querySelector('.tp-close');
    if (first) first.focus({ preventScroll: true });
    // A picker opened low on the page (e.g. under the journal) can run past the
    // bottom of the screen — bring all of it into view.
    // (centred & fixed — nothing to scroll into view)
}

function traitPickerHTML(kind) {
    var title, hint, body;
    if (kind === 'skills') {
        title = 'Check a Skill';
        hint = 'Tap to check — or un-check — a Skill.';
        // A Skill in the graveyard (lost) can't be checked, so omit it.
        var skills = state.skills.filter(function (s) { return !s.lost; });
        body = skills.length
            ? skills.map(function (s) { return traitPickerRow('skills', s.id, s.text, s.checked, '✓'); }).join('')
            : '<p class="tp-empty">No Skills.</p>';
    } else if (kind === 'characters') {
        title = 'Kill a Character';
        hint = 'Tap to kill — or revive — a Character.';
        // All Characters (incl. already-killed, so they can be revived), mortals
        // listed first, each tagged with its type. Some prompts kill any
        // Character (Immortals included), others specify a mortal.
        var chars = state.characters.slice().sort(function (a, b) {
            if (a.type === b.type) return 0;
            return a.type === 'Mortal' ? -1 : 1;
        });
        body = (chars.length
            ? chars.map(function (c) { return traitPickerRow('characters', c.id, c.text, c.lost, '✗', c.type); }).join('')
            : '<p class="tp-empty">No Characters yet.</p>') +
            '<button type="button" class="tp-row tp-create" onclick="createMortalFromPicker()">' +
                '<span class="tp-box">+</span><span class="tp-name">New mortal Character…</span></button>';
    } else if (kind === 'loseskills' || kind === 'losemarks') {
        var isSkill = kind === 'loseskills';
        title = isSkill ? 'Lose a Skill' : 'Lose a Mark';
        hint = 'Tap to lose — or restore — a ' + (isSkill ? 'Skill' : 'Mark') + '.';
        var items = state[isSkill ? 'skills' : 'marks'];
        // "Lose an unchecked Skill" (e.g. 66a): checked Skills can't be chosen;
        // lost ones stay listed so a mistaken pick can be restored.
        var onlyUnchecked = isSkill && /\blose an unchecked Skill\b/i.test(state.display.promptText || '');
        if (onlyUnchecked) {
            hint = 'Only an unchecked Skill can be lost. Tap to lose — or restore — one.';
            items = items.filter(function (x) { return !x.checked || x.lost; });
        }
        body = !items.length && onlyUnchecked
            ? '<p class="tp-empty">No unchecked Skills — there is nothing to lose. Mark the step done to go on.</p>'
            : items.length
            ? items.map(function (x) {
                return traitPickerRow(kind, x.id, x.text, x.lost, '✗', isSkill && x.checked ? 'checked' : '');
            }).join('')
            : '<p class="tp-empty">No ' + (isSkill ? 'Skills' : 'Marks') + '.</p>';
    } else if (kind === 'toimmortal' || kind === 'chartores') {
        var toImm = kind === 'toimmortal';
        title = toImm ? 'A mortal becomes immortal' : 'A Character becomes a Resource';
        hint = toImm ? 'Tap the mortal who is changed.' : 'Tap the Character: they are struck out and become a Resource of the same name.';
        var cands = state.characters.filter(function (c) { return !c.lost && (!toImm || c.type === 'Mortal'); });
        body = cands.length
            ? cands.map(function (c) { return traitPickerRow(kind, c.id, c.text, false, '', c.type); }).join('')
            : '<p class="tp-empty">No ' + (toImm ? 'living mortals' : 'living Characters') + '.</p>' +
              // 26a with nobody to change: still let the step be done.
              (toImm ? '<button type="button" class="tp-row tp-create" onclick="createImmortalFromPicker()">' +
                  '<span class="tp-box">+</span><span class="tp-name">New immortal Character</span></button>' : '');
    } else if (kind === 'reversemark') {
        title = 'Time runs backwards';
        hint = 'Tap the Mark. Until it is lost, every roll is d6 − d10.';
        var mk = state.marks.filter(function (m) { return !m.lost; });
        body = mk.length
            ? mk.map(function (m) { return traitPickerRow(kind, m.id, m.text, m.id === state.reverseMark, '\u21ba'); }).join('')
            : '<p class="tp-empty">No Marks yet — take the Mark first.</p>';
    } else if (kind === 'unaging') {
        title = 'A mortal stops aging';
        hint = 'Tap the mortal who no longer ages. They stay mortal but never die of old age.';
        var mort = state.characters.filter(function (c) { return !c.lost && c.type === 'Mortal'; });
        body = mort.length
            ? mort.map(function (c) { return traitPickerRow(kind, c.id, c.text, c.unaging, '\u221e'); }).join('')
            : '<p class="tp-empty">No living mortals.</p>';
    } else if (kind === 'editmem') {
        title = 'Rewrite a Memory';
        hint = 'Tap a Memory to open it and change its words.';
        var refs = allMemoryRefs();
        body = refs.length
            ? refs.map(function (r) {
                return traitPickerRow(kind, r.list + ':' + r.m.id, r.m.theme || firstExperienceOf(r.m) || 'Untitled Memory', false, '', r.list === 'diary' ? 'diary' : (r.m.lost ? 'forgotten' : ''));
            }).join('')
            : '<p class="tp-empty">No Memories yet.</p>';
    } else if (kind === 'edittrait') {
        title = 'Rewrite a trait';
        hint = 'Tap a trait to open it and change it.';
        var groups = [['skills', 'Skill'], ['resources', 'Resource'], ['characters', 'Character'], ['marks', 'Mark']];
        body = groups.map(function (g) {
            return state[g[0]].filter(function (x) { return !x.lost; }).map(function (x) {
                return traitPickerRow(kind, g[0] + ':' + x.id, x.text, false, '', g[1]);
            }).join('');
        }).join('') || '<p class="tp-empty">No traits.</p>';
    } else {
        title = 'Lose a Resource';
        hint = 'Tap to lose — or restore — a Resource.';
        // All Resources (incl. the Diary) — lost ones stay listed for restore.
        // 10b: a Resource marked "lose first" heads the list (rule: it goes
        // first when an immortal Character takes your Resources).
        var res = state.resources.slice().sort(function (a, b) { return (b.loseFirst && !b.lost ? 1 : 0) - (a.loseFirst && !a.lost ? 1 : 0); });
        if (res.some(function (r) { return r.loseFirst && !r.lost; })) hint += ' If an immortal Character takes them, lose the one marked “first” before any other.';
        body = res.length
            ? res.map(function (r) { return traitPickerRow('resources', r.id, r.text, r.lost, '✗', r.loseFirst ? 'first' : ''); }).join('')
            : '<p class="tp-empty">No Resources.</p>';
    }
    return '<div class="tp-head"><strong>' + title + '</strong>' +
        '<button type="button" class="tp-close" aria-label="Close" onclick="closeTraitPicker()">×</button></div>' +
        '<div class="tp-rows" role="menu">' + body + '</div>' +
        '<p class="tp-hint">' + hint + '</p>';
}

function traitPickerRow(kind, id, text, on, glyph, tag) {
    var fallback = (kind === 'skills' || kind === 'loseskills') ? 'Unnamed Skill'
        : kind === 'characters' ? 'Unnamed Character'
        : kind === 'losemarks' ? 'Unnamed Mark' : 'Unnamed Resource';
    var name = escapeHtml(text || fallback);
    // A lost Resource / killed Character is struck out; a checked Skill is not
    // (it's marked by the ✓ box + accent border — checked ≠ lost).
    var strike = on && kind !== 'skills';
    var tagHtml = tag ? '<span class="tp-tag">' + escapeHtml(tag) + '</span>' : '';
    var typeAttr = tag ? ' data-type="' + escapeHtml(tag) + '"' : '';
    return '<button type="button" class="tp-row' + (on ? ' tp-on' : '') + '" data-id="' + id + '"' + typeAttr +
        ' role="menuitemcheckbox" aria-checked="' + (on ? 'true' : 'false') + '"' +
        ' onclick="pickTrait(\'' + kind + '\',\'' + id + '\')">' +
        '<span class="tp-box">' + (on ? glyph : '') + '</span>' +
        '<span class="tp-name' + (strike ? ' strikethrough' : '') + '">' + name + '</span>' + tagHtml + '</button>';
}

function pickTrait(kind, id) {
    var on;
    if (kind === 'editmem' || kind === 'edittrait') {
        var parts = id.split(':');
        closeTraitPicker();
        autoMarkStep(kind);
        if (kind === 'editmem') openMemorySheet(parts[0], parts[1]);
        else openTraitSheet(parts[0], parts[1]);
        return;
    }
    if (kind === 'reversemark') {
        pushUndo();
        state.reverseMark = state.reverseMark === id ? '' : id;
        closeTraitPicker();
        autoMarkStep(kind);
        renderNight();
        persist();
        return;
    }
    if (kind === 'unaging') {
        var u = findEntity('characters', id);
        if (!u) return;
        closeTraitPicker();
        setUnaging(id, !u.unaging);
        autoMarkStep(kind);
        return;
    }
    if (kind === 'toimmortal' || kind === 'chartores') {
        var c = findEntity('characters', id);
        if (!c) return;
        closeTraitPicker();
        if (kind === 'toimmortal') {
            setCharacterType(id, 'Immortal'); // pushUndo + render + persist
            announce('"' + (c.text || 'Unnamed') + '" is now immortal.');
        } else {
            pushUndo();
            c.lost = true;
            state.resources.push({ id: genId(), text: c.text || '', lost: false });
            renderCharacters();
            renderResources();
            checkSurvivalState();
            cue('lose');
            persist();
            announce('"' + (c.text || 'Unnamed') + '" is now a Resource.');
        }
        autoMarkStep(kind);
        return;
    }
    if (kind === 'skills') {
        var s = findEntity('skills', id);
        if (!s) return;
        setSkillChecked(id, !s.checked); // pushUndo + renderSkills + persist
        on = s.checked;
        announce((on ? 'Checked' : 'Un-checked') + ' Skill "' + (s.text || 'Unnamed') + '".');
    } else {
        // Resources, Characters, and lost Skills/Marks all toggle .lost via
        // toggleLoseEntity.
        var list = kind === 'characters' ? 'characters'
            : kind === 'loseskills' ? 'skills'
            : kind === 'losemarks' ? 'marks' : 'resources';
        toggleLoseEntity(list, id); // pushUndo + render + survival + persist (Diary-aware)
        var e = findEntity(list, id);
        if (!e) return;
        on = e.lost;
        if (kind === 'characters') {
            announce((on ? 'Killed' : 'Revived') + ' Character "' + (e.text || 'Unnamed') + '".');
        } else if (kind === 'loseskills' || kind === 'losemarks') {
            announce((on ? 'Lost' : 'Restored') + (kind === 'loseskills' ? ' Skill "' : ' Mark "') + (e.text || 'Unnamed') + '".');
        } else {
            announce((on ? 'Lost' : 'Restored') + ' Resource "' + (e.text || 'Unnamed') + '".');
        }
    }
    autoMarkStep(kind);
    // Update just this row in place. (Rebuilding innerHTML here would detach the
    // clicked node before the document outside-click handler runs, which would
    // then wrongly close the popover.)
    if (openTraitPicker && openTraitPicker.getAttribute('data-kind') === kind) {
        var row = openTraitPicker.querySelector('.tp-row[data-id="' + id + '"]');
        if (row) {
            row.classList.toggle('tp-on', on);
            row.setAttribute('aria-checked', on ? 'true' : 'false');
            var box = row.querySelector('.tp-box');
            if (box) box.textContent = on ? (kind === 'skills' ? '✓' : '✗') : '';
            var nm = row.querySelector('.tp-name');
            if (nm) nm.classList.toggle('strikethrough', on && kind !== 'skills');
        }
    }
}

// "+ New mortal Character" in the Kill-a-Mortal picker. Appends a fresh mortal
// and inserts a killable row in place (no innerHTML rebuild — that would detach
// the clicked create button and let the outside-click handler close the popover).
// The "mortal becomes immortal" step when no mortal is left to change.
function createImmortalFromPicker() {
    closeTraitPicker();
    addCharacter('', 'Immortal'); // pushUndo + renderCharacters + persist
    var created = state.characters[state.characters.length - 1];
    autoMarkStep('toimmortal');
    openTraitSheet('characters', created.id);
}

function createMortalFromPicker() {
    addCharacter('', 'Mortal'); // pushUndo + renderCharacters + persist
    var created = state.characters[state.characters.length - 1];
    announce('Created a new mortal Character. Name it in the Character tab.');
    toast('New mortal Character added — name it in the Character tab.', 'info');
    if (openTraitPicker && openTraitPicker.getAttribute('data-kind') === 'characters') {
        var rows = openTraitPicker.querySelector('.tp-rows');
        var createBtn = rows.querySelector('.tp-create');
        var empty = rows.querySelector('.tp-empty');
        if (empty) rows.removeChild(empty);
        var tmp = document.createElement('div');
        tmp.innerHTML = traitPickerRow('characters', created.id, created.text, created.lost, '✗', 'Mortal');
        var newRow = tmp.firstChild;
        // Keep mortals-first order: insert before the first Immortal (or the
        // create action if there are none).
        var firstImmortal = rows.querySelector('.tp-row[data-type="Immortal"]');
        rows.insertBefore(newRow, firstImmortal || createBtn);
        newRow.focus();
    }
}

function positionTraitPicker(pop) {
    pop.classList.add('tp-centered');
}

function offerGameOver(msg) {
    showConfirm({
        title: 'The game is over?',
        message: msg + '\n\nEnd the chronicle now?',
        confirmLabel: 'End the Game',
        cancelLabel: 'Not yet',
        danger: true,
        onConfirm: function () { declareGameOver(msg); }
    });
}

function declareGameOver(reason) {
    pushUndo();
    // The roll button is disabled once the game is over, and archiveJournal()
    // normally runs on the next roll — so archive the pending entry NOW or the
    // final, most important entry of the chronicle would be lost.
    archiveJournal();
    state.gameOver = true;
    // Mid-night: the Prompt still gets its final answer.
    if (state.currentPrompt > 0 && state.turn && state.turn.stage !== 'roll') state.turn.stage = 'write';
    addToHistoryLog('GAME OVER — ' + reason);
    applyDisplay();
    checkGameOver();
    updatePromptMeta();
    toast('The game is over. ' + reason, 'warn');
    announce('The game is over. ' + reason);
    persist();
}

// ==========================================
// TRIGGERS
// ==========================================

function addTrigger() {
    var num = parseInt(val('triggerPromptNum'), 10);
    var desc = val('triggerDesc');
    if (!num || !desc) return;
    state.futureTriggers.push({ prompt: num, text: desc });
    renderTriggers();
    setVal('triggerPromptNum', '');
    setVal('triggerDesc', '');
    persist();
}

function removeTrigger(index) {
    state.futureTriggers.splice(index, 1);
    renderTriggers();
    persist();
}

function renderTriggers() {
    el('triggersList').innerHTML = state.futureTriggers.map(function (t, index) {
        return '<div class="trigger-item"><span><b>Prompt ' + escapeHtml(String(t.prompt)) + ':</b> ' +
               escapeHtml(t.text) + '</span> <button class="btn-small btn-strike" aria-label="Remove trigger" ' +
               'onclick="removeTrigger(' + index + ')">X</button></div>';
    }).join('');
}

function checkTriggers() {
    var alertBox = el('triggerAlert');
    var alertText = el('triggerAlertText');
    var found = state.futureTriggers.filter(function (t) { return t.prompt === state.currentPrompt; });
    if (found.length > 0) {
        alertBox.style.display = 'block';
        alertText.innerText = found.map(function (t) { return t.text; }).join(' | ');
    } else {
        alertBox.style.display = 'none';
    }
}

// ==========================================
// TRAITS MANAGEMENT
// ==========================================

function findEntity(list, id) {
    return state[list].filter(function (e) { return e.id === id; })[0];
}

function renderList(list) {
    if (list === 'skills') renderSkills();
    else if (list === 'resources') renderResources();
    else if (list === 'characters') renderCharacters();
    else if (list === 'marks') renderMarks();
}

// Text edits update state only — no re-render, so input focus is preserved.
// The global 'input' listener handles the (debounced) save.
function setEntityText(list, id, value) {
    var e = findEntity(list, id);
    if (e) e.text = value;
}

function toggleLoseEntity(list, id) {
    var e = findEntity(list, id);
    if (!e) return;
    pushUndo();
    e.lost = !e.lost;
    // The Diary is a Resource: losing/restoring it strikes/unstrikes the
    // Memories it holds (A6 — rules p.100).
    if (list === 'resources' && e.isDiary) {
        state.diary.forEach(function (m) { m.lost = e.lost; markForgotten(m); });
        renderMemoryList('diary');
        updateDiaryCount();
    }
    renderList(list);
    checkSurvivalState();
    if (list === 'characters') showAgeNudgeIfDue(); // no living mortals → no old-age nudge
    cue(e.lost ? 'lose' : 'tick');
    persist();
}

function setSkillChecked(id, isChecked) {
    var e = findEntity('skills', id);
    if (e) { pushUndo(); e.checked = isChecked; renderSkills(); checkSurvivalState(); cue(isChecked ? 'check' : 'tick'); persist(); }
}

function setCharacterType(id, type) {
    var e = findEntity('characters', id);
    if (e) { pushUndo(); e.type = type === 'Immortal' ? 'Immortal' : 'Mortal'; renderCharacters(); showAgeNudgeIfDue(); persist(); }
}

function setUnaging(id, on) {
    var e = findEntity('characters', id);
    if (e) { pushUndo(); e.unaging = !!on; renderCharacters(); showAgeNudgeIfDue(); persist(); }
}
function setLoseFirst(id, on) {
    var e = findEntity('resources', id);
    if (e) { pushUndo(); e.loseFirst = !!on; renderResources(); persist(); }
}

function addDoom(id) {
    var e = findEntity('characters', id);
    if (e) { pushUndo(); e.doom++; renderCharacters(); persist(); }
}

function addSkill(v) {
    pushUndo();
    state.skills.push({ id: genId(), text: v || '', lost: false, checked: false });
    renderSkills();
    checkSurvivalState();
    persist();
}

function addResource(v) {
    pushUndo();
    state.resources.push({ id: genId(), text: v || '', lost: false });
    renderResources();
    checkSurvivalState();
    persist();
}

function addCharacter(v, type) {
    pushUndo();
    state.characters.push({
        id: genId(), text: v || '', type: type === 'Immortal' ? 'Immortal' : 'Mortal', doom: 0, lost: false
    });
    renderCharacters();
    persist();
}

function addMark(v) {
    pushUndo();
    state.marks.push({ id: genId(), text: v || '', lost: false });
    renderMarks();
    persist();
}

function killAllMortals() {
    showConfirm({
        title: 'Pass a century?',
        message: 'Every living mortal Character will be struck out (they have died of old age).' +
            (state.characters.some(function (c) { return c.unaging && c.type === 'Mortal' && !c.lost; })
                ? ' Un-aging mortals are spared — they never die of old age.' : ''),
        confirmLabel: 'Pass a Century',
        onConfirm: function () {
            pushUndo();
            state.characters.forEach(function (c) {
                if (c.type === 'Mortal' && !c.lost && !c.unaging) c.lost = true;
            });
            state.rollsSinceOldAge = 0;
            toggleNote('ageNudge', false);
            renderCharacters();
            checkSurvivalState();
            cue('lose');
            persist();
        }
    });
}

// Rules: a checked Skill can't be checked again, so only unchecked, unlost
// Skills count as available (same as resolveTraitAction's ladder).
function checkSurvivalState() {
    var activeSkills = state.skills.filter(function (s) { return !s.lost && !s.checked; }).length;
    var activeRes = state.resources.filter(function (r) { return !r.lost; }).length;
    el('gameWarning').style.display = (activeSkills === 0 && activeRes === 0 && !state.gameOver) ? 'block' : 'none';
}

// Between-night nudges (old age, backup) only show on the Night tab at the
// roll, so they never pile up over a Prompt or the character sheet.
function syncNudges() {
    var stage = state.turn ? state.turn.stage : 'roll';
    var calm = state.activeTab === 'play' && (stage === 'roll' || state.currentPrompt < 1);
    document.body.classList.toggle('nudges-quiet', !calm);
}

// Monogram wax seal for a Character: red wax for mortals (hue nudged per
// person), black wax with a gold rim for immortals.
function sigilHtml(c) {
    var mono = TYOV.monogram(c.text);
    var hueShift = (mono.hue % 36) - 18; // keep mortals in the red family
    return '<span class="sigil sigil-' + (c.type === 'Immortal' ? 'immortal' : 'mortal') +
        '" style="--wax-shift:' + hueShift + 'deg" aria-hidden="true">' + escapeHtml(mono.initials) + '</span>';
}

// ==========================================
// MEMORIES & DIARY
// ==========================================

function memList(name) { return name === 'diary' ? state.diary : state.memories; }
function findMem(name, id) {
    return memList(name).filter(function (m) { return m.id === id; })[0];
}

function setMemoryTheme(name, id, value) {
    var m = findMem(name, id);
    if (m) m.theme = value;
}

function setExperience(name, id, index, value) {
    var m = findMem(name, id);
    if (m) m.experiences[index] = value;
}

// The Diary is a Resource: keep exactly one "Diary" Resource present while it
// holds ≥1 Memory, and remove it when empty (A6 — rules p.100).
function ensureDiaryResource() {
    var existing = state.resources.filter(function (r) { return r.isDiary; })[0];
    if (state.diary.length > 0 && !existing) {
        state.resources.push({ id: genId(), text: 'Diary (holds stored Memories)', lost: false, isDiary: true });
        renderResources();
    } else if (state.diary.length === 0 && existing) {
        state.resources = state.resources.filter(function (r) { return !r.isDiary; });
        renderResources();
    }
}

function addMemoryBlock(containerId) {
    var name = containerId === 'diaryContainer' ? 'diary' : 'memories';
    // Forced forgetting is the heart of the game, so don't dead-end on a toast:
    // offer the two legal ways out (Diary or forget) right here. Starred
    // Memories don't occupy a slot, so count actives, not the raw array.
    if (name === 'memories' && activeMemoryCount() >= state.maxMemories) {
        offerMemorySlotRelief();
        return;
    }
    if (name === 'diary' && state.diary.length >= state.maxDiary) {
        toast('Diary limit reached (' + state.maxDiary + ' Memories).', 'warn');
        return;
    }
    pushUndo();
    var fresh = newMemory();
    memList(name).push(fresh);
    if (name === 'diary') ensureDiaryResource();
    renderMemoryList(name);
    updateMemoryCount();
    updateDiaryCount();
    persist();
    openMemorySheet(name, fresh.id);
}

function memExpCap(m) { return m.memState === 'vast' ? 5 : 3; }

function changeMemoryState(name, id, memState) {
    var m = findMem(name, id);
    if (!m || m.memState === memState) return;
    pushUndo();
    m.memState = memState;
    // Leaving Vast drops any Experiences beyond the normal three (rules).
    if (memState !== 'vast' && m.experiences.length > 3) {
        m.experiences = m.experiences.slice(0, 3);
    }
    if (m.experiences.length === 0) m.experiences.push('');
    renderMemoryList(name);
    updateMemoryCount();
    persist();
}

// B7: add/remove Experience rows (up to 3, or 5 when Vast).
function addExperience(name, id) {
    var m = findMem(name, id);
    if (!m || m.experiences.length >= memExpCap(m)) return;
    pushUndo();
    m.experiences.push('');
    renderMemoryList(name);
    var last = el('exp-' + id + '-' + (m.experiences.length - 1));
    if (last) last.focus();
    persist();
}

function removeExperience(name, id, index) {
    var m = findMem(name, id);
    if (!m) return;
    pushUndo();
    m.experiences.splice(index, 1);
    if (m.experiences.length === 0) m.experiences.push('');
    renderMemoryList(name);
    persist();
}

function migrateToDiary(id) {
    if (state.diary.length >= state.maxDiary) {
        toast('Your Diary is full (' + state.maxDiary + ' Memories). Delete a Diary entry first.', 'warn');
        return;
    }
    var i = state.memories.map(function (m) { return m.id; }).indexOf(id);
    if (i < 0) return;
    pushUndo();
    playSound('page');
    state.diary.push(state.memories.splice(i, 1)[0]);
    ensureDiaryResource();
    renderMemoryList('memories');
    renderMemoryList('diary');
    updateMemoryCount();
    updateDiaryCount();
    persist();
}

function deleteMemory(name, id) {
    if (editCtx && editCtx.type === 'memory' && editCtx.id === id) closeEditSheet();
    pushUndo();
    var arr = memList(name);
    var i = arr.map(function (m) { return m.id; }).indexOf(id);
    if (i >= 0) arr.splice(i, 1);
    if (name === 'diary') ensureDiaryResource();
    renderMemoryList(name);
    updateMemoryCount();
    updateDiaryCount();
    persist();
}

// Grow a textarea to fit its content so a whole Experience paragraph is visible
// without inner scrolling. Called on input and after every Memory re-render.
function autoGrow(ta) {
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 'px';
}

function autoGrowAll(container) {
    var root = container || document;
    var list = root.querySelectorAll('textarea.autogrow');
    for (var i = 0; i < list.length; i++) autoGrow(list[i]);
}

function memoryBlockHtml(m, name) {
    var inDiary = name === 'diary';
    var cap = memExpCap(m);
    var exps = '';
    for (var i = 0; i < m.experiences.length; i++) {
        // Memories in the Diary are frozen — no new/edited Experiences (A6).
        var delBtn = (!inDiary && m.experiences.length > 1)
            ? '<button class="btn-small btn-strike exp-del" aria-label="Remove experience ' + (i + 1) +
              '" onclick="removeExperience(\'' + name + '\',\'' + m.id + '\',' + i + ')">×</button>'
            : '';
        // A textarea (not a single-line input): an Experience is a whole
        // sentence or short paragraph, and autoGrow keeps the full text visible.
        exps += '<div class="exp-row">' +
            '<textarea id="exp-' + m.id + '-' + i + '" class="experience-input autogrow" rows="2" aria-label="Experience ' + (i + 1) +
            '" placeholder="- Experience ' + (i + 1) + '"' +
            // Diary Memories can't gain Experiences, but their text stays
            // editable: Prompts such as 39a/39b alter Diary entries directly.
            ' oninput="setExperience(\'' + name + '\',\'' + m.id + '\',' + i + ', this.value); autoGrow(this)"' +
            '>' + escapeHtml(m.experiences[i] || '') + '</textarea>' +
            delBtn + '</div>';
    }
    var addExpBtn = (!inDiary && m.experiences.length < cap)
        ? '<button class="btn-small exp-add" onclick="addExperience(\'' + name + '\',\'' + m.id + '\')">+ Experience</button>'
        : '';
    // Meaning-table inspiration (Character-tab Memories only; the Diary is frozen).
    var expIds = m.experiences.map(function (x, i) { return 'exp-' + m.id + '-' + i; }).join(',');
    var sparkBtn = inDiary ? ''
        : '<button type="button" class="btn-small spark-btn" onclick="sparkInto(\'spark-' + m.id +
          '\',\'' + expIds + '\')">' + ico('i-die') + 'Spark</button>';
    var sparkDiv = inDiary ? '' : '<div class="meaning-spark" id="spark-' + m.id + '"></div>';
    var states = [['normal', 'Normal'], ['starred', ico('i-star') + 'Starred'], ['hazy', ico('i-mist') + 'Hazy'],
                  ['vast', ico('i-vast') + 'Vast'], ['primal', ico('i-paw') + 'Primal']];
    var chips = states.map(function (st) {
        var on = m.memState === st[0];
        return '<button type="button" role="radio" aria-checked="' + on + '" class="seal-chip seal-' + st[0] +
            (on ? ' is-on' : '') + '" onclick="changeMemoryState(\'' + name + '\',\'' + m.id + '\',\'' + st[0] + '\')">' +
            st[1] + '</button>';
    }).join('');
    // Writing-constraint reminders for the states that impose them (A11).
    var hint = '';
    if (m.memState === 'hazy') hint = '<div class="mem-hint">' + ico('i-mist') + 'Hazy: only verbs &amp; adjectives may be written here.</div>';
    else if (m.memState === 'primal') hint = '<div class="mem-hint">' + ico('i-paw') + 'Primal: write only the “how I felt” clause, not “what happened”.</div>';
    else if (m.memState === 'vast') hint = '<div class="mem-hint">' + ico('i-vast') + 'Vast: holds up to five Experiences.</div>';
    else if (m.memState === 'starred') hint = '<div class="mem-hint">' + ico('i-star') + 'Starred: fixed forever and does not count toward your Memory limit.</div>';
    if (inDiary) hint += '<div class="mem-hint">' + ico('i-diary') + 'In the Diary: no new Experiences. Change its words only when a Prompt tells you to.</div>';
    var migrateBtn = name === 'memories'
        ? '<button type="button" role="menuitem" class="mem-menu-item" onclick="closeMemMenus(); migrateToDiary(\'' + m.id + '\')">Move to Diary</button>'
        : '';
    var cls = 'memory-block' + (m.memState !== 'normal' ? ' mem-' + m.memState : '') + (m.lost ? ' strikethrough' : '');
    return '<div class="' + cls + '" id="' + m.id + '" data-stamp="LOST">' +
        '<input type="text" aria-label="Memory theme" placeholder="Memory Theme" value="' + escapeHtml(m.theme) +
            '" oninput="setMemoryTheme(\'' + name + '\',\'' + m.id + '\', this.value)">' +
        '<div class="exp-container">' + exps + '</div>' + addExpBtn + sparkBtn + hint + sparkDiv +
        '<div class="mem-controls">' +
            '<div class="seal-chips" role="radiogroup" aria-label="Memory state">' + chips + '</div>' +
            '<div class="mem-menu">' +
                '<button type="button" class="icon-btn mem-menu-btn" aria-haspopup="menu" aria-expanded="false" ' +
                    'aria-label="More actions for this Memory" title="More actions" onclick="toggleMemMenu(this)">⋯</button>' +
                '<div class="mem-menu-pop" role="menu" hidden>' + migrateBtn +
                    '<button type="button" role="menuitem" class="mem-menu-item is-danger" onclick="closeMemMenus(); deleteMemory(\'' + name + '\',\'' + m.id + '\')">Delete</button>' +
                '</div>' +
            '</div>' +
        '</div></div>';
}

// Overflow (⋯) menu on each Memory card: Move to Diary / Delete.
function toggleMemMenu(btn) {
    var pop = btn.parentNode.querySelector('.mem-menu-pop');
    var opening = pop.hidden;
    closeMemMenus();
    if (!opening) return;
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    var first = pop.querySelector('button');
    if (first) first.focus();
}
function closeMemMenus() {
    var pops = document.querySelectorAll('.mem-menu-pop');
    for (var i = 0; i < pops.length; i++) {
        pops[i].hidden = true;
        var b = pops[i].parentNode.querySelector('.mem-menu-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
    }
}
document.addEventListener('click', function (e) {
    if (e.target.closest && !e.target.closest('.mem-menu')) closeMemMenus();
});

function updateMemoryCount() {
    // Starred Memories don't take a slot; struck-out (lost) ones don't count.
    var count = state.memories.filter(function (m) {
        return m.memState !== 'starred' && !m.lost;
    }).length;
    setText('memoryCount', count + ' of ' + state.maxMemories + ' held');
    renderCandles();
    renderPortrait();
}

function updateDiaryCount() {
    var count = state.diary.filter(function (m) { return !m.lost; }).length;
    setText('diaryCount', count + ' of ' + state.maxDiary + ' kept');
    renderPortrait();
}

// At the Memory cap: name the choice and take the player straight to it.
function offerMemorySlotRelief() {
    var canDiary = state.diary.length < state.maxDiary;
    showConfirm({
        title: 'Your Memories are full',
        message: 'You hold ' + activeMemoryCount() + ' of ' + state.maxMemories +
            ' Memories. To take on a new one you must first let an old one go — ' +
            (canDiary
                ? 'move a Memory to your Diary to keep it safely out of mind, or strike one out to forget it forever.'
                : 'your Diary is full too, so a Memory must be struck out and forgotten.'),
        confirmLabel: canDiary ? 'Open my Memories' : 'Open my Memories',
        cancelLabel: 'Not yet',
        onConfirm: function () {
            showTab('character');
            var first = el('memoriesContainer');
            if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
            toast(canDiary
                ? 'Use “Move to Diary” to store a Memory, or Delete to forget it.'
                : 'Delete a Memory to forget it and free a slot.', 'info');
        }
    });
}

function loseMemorySlot() {
    showConfirm({
        title: 'Lose a memory slot?',
        message: 'This permanently reduces your maximum Memories. (You can Undo this.)',
        confirmLabel: 'Lose a Slot',
        onConfirm: function () {
            pushUndo();
            state.maxMemories = Math.max(1, state.maxMemories - 1);
            updateMemoryCount();
            toast('You have lost a memory slot. Max is now ' + state.maxMemories + '.', 'warn');
            persist();
        }
    });
}

// 52a: "Create an additional Memory slot".
function gainMemorySlot(n) {
    n = n || 1;
    pushUndo();
    state.maxMemories = state.maxMemories + n;
    updateMemoryCount();
    cue('gain');
    toast((n > 1 ? n + ' new Memory slots' : 'A new Memory slot') + '. Max is now ' + state.maxMemories + '.', 'info');
    persist();
}

// 48c: "You may abandon this Earth … leave behind all Characters, Marks, and
// Resources except a Silver Sword and return to Prompt 10."
function abandonEarth() {
    showConfirm({
        title: 'Abandon this Earth?',
        message: 'Every Character, Mark and Resource is left behind (losing the Diary strikes its Memories). You keep only a Silver Sword, and your next move takes you to Prompt 10 instead of a roll.',
        confirmLabel: 'Go where none may follow',
        danger: true,
        onConfirm: function () {
            pushUndo();
            ['characters', 'marks', 'resources'].forEach(function (k) {
                state[k].forEach(function (x) { x.lost = true; });
            });
            state.diary.forEach(function (m) { m.lost = true; markForgotten(m); });
            state.resources.push({ id: genId(), text: 'A Silver Sword', lost: false });
            state.nextPrompt = 10;
            ['characters', 'marks', 'resources'].forEach(renderList);
            renderMemoryList('diary');
            updateDiaryCount();
            checkSurvivalState();
            markStep('dreamland', true);
            cue('lose');
            persist();
        }
    });
}

// ==========================================
// RENDER / APPLY FULL STATE
// ==========================================

function renderNameHistory() {
    // Only worth a line once there is something to show.
    setText('nameHistory', state.namesHistory.length ? 'Once called ' + state.namesHistory.join(' · ') : '');
}

function renderRollLog() {
    var entries = state.rollHistory.slice().reverse().map(function (s) {
        return '<div>' + escapeHtml(s) + '</div>';
    }).join('');
    el('rollHistoryLog').innerHTML = '<b>History:</b><br>' + entries;
}

function applyDisplay() {
    setText('promptResult', state.display.promptResult);
    setText('rollResultDetails', state.display.rollDetails);
    el('promptTextDisplay').innerText = state.display.promptText;
}

function renderAll() {
    renderSkills();
    renderResources();
    renderCharacters();
    renderMarks();
    renderMemoryList('memories');
    renderMemoryList('diary');
    renderTriggers();
    renderRollLog();
    renderPlayRecap();
    renderNameHistory();
    updateMemoryCount();
    updateDiaryCount();
}

// Apply saved display/sound preferences (both games).
function applySettingsObj(st) {
    if (st.isLightMode) {
        document.body.classList.add('light-mode');
        setText('btnTheme', 'Toggle Dark Mode');
    }
    syncThemeColor();
    if (st.fontSize) document.body.style.setProperty('--base-font-size', st.fontSize);
    setChecked('hideGraveyardToggle', !!st.hideGraveyard);
    if (st.hideGraveyard) el('traitsContainer').classList.add('hide-graveyard');
    setChecked('optMuteSound', !!st.muteSound);
    setChecked('optHaptics', st.haptics !== false); // on unless turned off
    var hl = el('hapticsLabel');
    if (hl) hl.hidden = !('vibrate' in navigator);
    setChecked('optCompactNight', !!st.compactNight);
    setChecked('optAmbient', !!st.ambient);
    syncAmbient();
    setChecked('optReverseTime', false); // one-shot, never restored
    setChecked('optMultiplayer', !!st.multiplayer);
}

function applyState() {
    setVal('currentName', state.currentName);
    syncNameDisplay();
    setVal('boxedExpText', state.boxedExp);
    setVal('promptJournal', state.currentJournal);
    autoGrowAll(); // fit the free-form boxes to whatever was just loaded in

    applySettingsObj(state.settings || {});

    renderAll();
    applyDisplay();
    updatePromptMeta();
    checkSurvivalState();
    checkTriggers();
    checkGameOver();
    showAgeNudgeIfDue();
    showBackupNudgeIfDue();
    showTab(state.activeTab || 'play');
}

// ==========================================
// BOOT
// ==========================================

// ==========================================
// MEANING ORACLE (floating d100 idea generator)
// ==========================================
// A floating button opens a panel that rolls a d100 three times against the
// meaningTable (data.js) and offers to insert the three words into whichever
// text field you last had focused. Not a rule — just an idea spark.

var oracleResults = [];   // [{ roll, word } x3]
var lastActiveField = null; // the text input/textarea focused before the oracle

// Track the last-focused text field so we can insert back into it after the
// oracle button steals focus. Only plain text inputs and textareas qualify.
function isInsertableField(elm) {
    if (!elm || elm.readOnly || elm.disabled) return false;
    if (elm.tagName === 'TEXTAREA') return true;
    return elm.tagName === 'INPUT' && (elm.type === 'text' || elm.type === 'search');
}

function toggleOracle() {
    var p = el('oraclePanel');
    if (!p) return;
    var opening = !p.classList.contains('show');
    p.classList.toggle('show', opening);
    var b = el('btnOracle');
    if (b) b.setAttribute('aria-expanded', opening ? 'true' : 'false');
    if (opening) {
        if (!oracleResults.length) rerollOracle();
        setOracleHint('');
    }
}

function rerollOracle() {
    oracleResults = [
        rollMeaning(meaningTable), rollMeaning(meaningTable), rollMeaning(meaningTable)
    ];
    renderOracle();
    setOracleHint('');
}

function renderOracle() {
    var box = el('oracleWords');
    if (!box) return;
    box.innerHTML = oracleResults.map(function (r) {
        return '<div class="oracle-word"><span class="oracle-roll">' + r.roll + '</span>' +
               '<span class="oracle-term">' + escapeHtml(r.word) + '</span></div>';
    }).join('');
}

function setOracleHint(msg) {
    var h = el('oracleHint');
    if (h) h.textContent = msg || '';
}

// Insert text at the caret of a field (or replacing its selection), then fire an
// 'input' event so autosave and per-field state handlers pick up the change.
function insertAtCaret(field, text) {
    var start = field.selectionStart;
    var end = field.selectionEnd;
    if (typeof start === 'number' && typeof end === 'number') {
        var v = field.value;
        field.value = v.slice(0, start) + text + v.slice(end);
        var pos = start + text.length;
        field.setSelectionRange(pos, pos);
    } else {
        field.value += text;
    }
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.focus();
}

function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
    }
    fallbackCopy(text);
}
function fallbackCopy(text) {
    try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
    } catch (e) { /* clipboard is best-effort */ }
}

function insertOracle() {
    if (!oracleResults.length) return;
    var words = oracleResults.map(function (r) { return r.word; });
    var f = lastActiveField;
    if (f && f.isConnected && isInsertableField(f)) {
        // "Each on its own line" for textareas; single-line inputs can't hold
        // newlines, so fall back to a comma separator there.
        var sep = f.tagName === 'TEXTAREA' ? '\n' : ', ';
        insertAtCaret(f, words.join(sep));
        setOracleHint('Inserted into your text field.');
    } else {
        copyToClipboard(words.join('\n'));
        setOracleHint('No active text field — copied to the clipboard.');
    }
}

// Inline "spark" — roll the meaning table 3× and show the words as inspiration
// (NOT inserted) beside a Memory/Experience field. Used in the setup wizard and
// on Character-tab Memory blocks.
// `fieldIds` (optional, comma-separated) makes each word tappable: tapping
// inserts it into the first empty listed field (else the last-focused one).
function sparkInto(id, fieldIds) {
    var target = el(id);
    if (!target) return;
    var words = [rollMeaning(meaningTable), rollMeaning(meaningTable), rollMeaning(meaningTable)];
    var chips = words.map(function (r) {
        var body = '<span class="spark-roll">' + r.roll + '</span>' + escapeHtml(r.word);
        if (!fieldIds) return '<span class="spark-word">' + body + '</span>';
        return chipHtml(r.word, fieldIds, body);
    }).join(' ');
    target.innerHTML = chipRowHtml('Spark:', chips, id);
}

// --- Onboarding & help ---------------------------------------------------
// Most players arrive without ever having read the rulebook, so the app has to
// teach the game itself: a first-run explainer, a permanent glossary, and a
// coach line that says what to do next at every point in the loop.
var WELCOME_SEEN_KEY = 'tyov_welcome_seen';

// Tap guard: a quick double tap on a button that opens or closes a screen
// would land its second tap on whatever appears underneath (the game chooser,
// the nav bar). Swallow clicks for a moment after any such switch.
// Only a tap near the one that switched the screen counts as the stray half
// of a double tap; a quick, deliberate tap elsewhere goes through.
var tapGuardUntil = 0, tapGuardX = 0, tapGuardY = 0, lastTapX = -999, lastTapY = -999;
function guardTaps(ms) { tapGuardUntil = Date.now() + (ms || 700); tapGuardX = lastTapX; tapGuardY = lastTapY; }
document.addEventListener('click', function (ev) {
    if (ev.detail === 0) return; // a keyboard press (Enter / Space) is never a ghost tap
    if (Date.now() < tapGuardUntil && Math.abs(ev.clientX - tapGuardX) < 40 && Math.abs(ev.clientY - tapGuardY) < 40) {
        ev.preventDefault(); ev.stopPropagation();
        return;
    }
    lastTapX = ev.clientX; lastTapY = ev.clientY;
}, true);

function openOverlay(id) {
    var o = el(id);
    if (!o) return;
    guardTaps();
    o.classList.add('show');
    var panel = o.querySelector('.modal-content');
    if (panel) panel.scrollTop = 0; // always start at the title, not mid-text
    var f = focusablesIn(o);
    if (f.length) f[f.length - 1].focus();
}
function closeOverlay(id) {
    var o = el(id);
    if (o && o.classList.contains('show')) guardTaps();
    if (o) o.classList.remove('show');
}
function isOverlayOpen(id) {
    var o = el(id);
    return !!(o && o.classList.contains('show'));
}

function welcomeAlreadySeen() {
    try { return localStorage.getItem(WELCOME_SEEN_KEY) === '1'; } catch (e) { return false; }
}

function showWelcomeIfFirstRun() {
    if (welcomeAlreadySeen()) return false;
    openOverlay('welcomeOverlay');
    syncWelcomeDots();
    return true;
}

function dismissWelcome() {
    try { localStorage.setItem(WELCOME_SEEN_KEY, '1'); } catch (e) { /* ignore */ }
    closeOverlay('welcomeOverlay');
    // First run goes on to choosing a game, then creation.
    if (!isGameLoaded || (activeGame !== 'syma' && !state.currentName)) chooseGame();
}

function openWelcome() {
    if (activeGame === 'syma') { symaHelp(); return; }
    openOverlay('welcomeOverlay');
    var t = el('welcomeTrack');
    if (t) t.scrollLeft = 0;
    welcomeGoal = null;
    syncWelcomeDots();
}

function openGlossary() {
    if (activeGame === 'syma') { symaHelp(); return; }
    closeOverlay('welcomeOverlay');
    openOverlay('glossaryOverlay');
}
// Coming back from the glossary before the game has started returns you to the
// explainer, so a first-timer is never dropped into an empty screen.
function closeGlossary() {
    closeOverlay('glossaryOverlay');
    if (!welcomeAlreadySeen()) openOverlay('welcomeOverlay');
}

// ⋯ → Rules: the whole game in the app's own words (not the book's text),
// one collapsible section per topic. Static markup only — no user text.
var RULES = {
    tyov: [
        ['The idea',
         '<p>You write the life of a vampire across centuries. There is no opponent and no winning: the dice choose Prompts, you answer them, and your vampire slowly changes and forgets.</p>'],
        ['Making your vampire',
         '<p>Before the first roll you create, in this order:</p><ul>' +
         '<li>a <b>name</b>, and who they were in mortal life;</li>' +
         '<li>three <b>Skills</b> (things they can do) and three <b>Resources</b> (things they have: objects, places, money, servants);</li>' +
         '<li>three <b>mortal Characters</b> from that life;</li>' +
         '<li>a first <b>Memory</b> of the mortal life, then three more, each tying traits together;</li>' +
         '<li>the <b>Immortal</b> who turned them (a Character), the <b>Mark</b> the turning left, and a fifth Memory of becoming a vampire.</li></ul>'],
        ['A turn',
         '<p><b>Roll</b> a d10 and a d6 and subtract the d6. Move that many Prompts forward; a negative result moves back, zero stays where you are. Your first roll counts from Prompt 1.</p>' +
         '<p>Each Prompt has up to three entries. The first visit reads entry <b>a</b>, the second <b>b</b>, the third <b>c</b>. If you land on a Prompt with no entry left, move on to the next one that has.</p>' +
         '<p><b>Answer</b> it in writing, <b>do</b> what it asks (check a Skill, lose a Resource, meet a Character…), then turn the answer into an <b>Experience</b>.</p>'],
        ['Experiences and Memories',
         '<p>An <b>Experience</b> is one sentence: what happened and why it matters to the vampire.</p>' +
         '<p>Experiences are kept in <b>Memories</b>. A Memory holds up to three Experiences that belong together. Your vampire can hold <b>five</b> Memories. Each new Experience goes into a Memory it fits, or starts a new one.</p>' +
         '<p>With five Memories and no room, one must go: <b>forget</b> it (strike it out for good) or move it to the Diary. Forgotten Memories are gone; the vampire cannot recall them.</p>' +
         '<p>Some Prompts change a Memory: make it Hazy, Vast, Primal or Starred, rewrite it, or take a slot away. See “What the words mean”.</p>'],
        ['The Diary',
         '<p>A Diary is a Resource that holds up to <b>four</b> Memories outside your head. A Memory in the Diary gets no new Experiences. If you lose the Diary, every Memory in it is lost too.</p>'],
        ['Skills and Resources',
         '<p>When told to <b>check</b> a Skill, check one that isn’t checked yet and use it in your answer. A checked Skill can’t be checked again.</p>' +
         '<p>When told to <b>lose</b> a Resource, strike one out and say how it went.</p>' +
         '<p>If you must check a Skill but have none unchecked, lose a Resource instead. If you must lose a Resource but have none, check a Skill instead. If you can do neither, the game is over.</p>'],
        ['Characters',
         '<p>Characters are the people in the story, <b>mortal</b> or <b>immortal</b>. Mortals age and die: when the story moves on by a lifetime, strike out the mortals who could not have lived that long. When a Prompt kills a Character, strike them out.</p>'],
        ['Marks',
         '<p>A Mark is a visible sign of what the vampire is: a feature, a habit, a wound that never heals. Say how they hide it. Marks are kept unless a Prompt takes one.</p>'],
        ['The end',
         '<p>Prompts 72–80 each end the game: answer the last one and keep its Experience. The game also ends when you can neither check a Skill nor lose a Resource. Then read your Chronicle, or open it as a book.</p>'],
        ['Optional rules in this app',
         '<p><b>Alternative Prompts</b> (the Read step’s “Choose an alternative Prompt”): use a contributed Prompt from the book’s appendix instead.</p>' +
         '<p><b>Keeper’s tools</b> hold the rarer rules: Reverse time, group play, going back one Prompt, jumping to a Prompt, reminders for future Prompts, and Pass a Century.</p>']
    ],
    syma: [
        ['The idea',
         '<p>You are a mortal whose life is interrupted by a Vampire. You don’t know what it is yet. You write how that meeting changes you, and whether you survive it.</p>'],
        ['Making your mortal',
         '<p>Write four <b>Life</b> Experiences, each starting its own <b>Arc</b>: who you are and the life you would have had; someone close to you; your hopes and labours; what you were doing just before.</p>' +
         '<p>Then <b>meet the Vampire</b>: Change one of those Lives into a Secret or a Trust. Name at least three <b>Relationships</b>. You start with two Skulls, and a hidden d10 lies in the Coffin.</p>'],
        ['A night',
         '<p><b>Roll</b> a d10 and subtract a d6 to move through the 95 Prompts. <b>Read</b> the entry and choose one of its two options. <b>Do</b> what it asks: Skulls, the Coffin, new people. Then <b>write</b> an Experience.</p>'],
        ['Arcs and Changes',
         '<p>Each new Experience is written under the <i>bottom</i> Experience of an Arc and Changes it into another type: <b>Life</b>, <b>Trust</b>, <b>Secret</b>, <b>Strength</b> or <b>Betrayal</b>. The option tells you which Change to make.</p>' +
         '<p>If no Arc fits, write freely anywhere and take two Skulls.</p>' +
         '<p>Experiences aren’t truth: they are what you believe. A Betrayal can rewrite what you thought you knew.</p>'],
        ['Skulls and the Coffin',
         '<p>Skulls are danger. When a Prompt says <b>Check the Coffin</b>, choose whose story is at stake, reveal the die and compare it with that person’s Skulls. Lower than the Skulls, and the Vampire ends that story. Then the die is rolled again, hidden.</p>' +
         '<p>If an Arc ends in a Trust, you may destroy the Vampire instead.</p>'],
        ['Relationships',
         '<p>Relationships are the people around you, each with their own Skulls. A failed Coffin check on one removes them from the story.</p>'],
        ['Tell a Story',
         '<p>Some Prompts ask the Vampire to tell a story. Draw three cards of pictures and words and tell it from them.</p>'],
        ['Return to Normal and the end',
         '<p>Some endings Return you to Normal: write one more Life under an Arc, then stop, or keep playing as everything Changes back into Life.</p>' +
         '<p>The game ends when a Prompt says so, when the Coffin claims you, or when you choose to stop.</p>'],
        ['Optional rules',
         '<p>An especially bloody start (count from Prompt 1), the Worm (a shape for the story), becoming a vampire after surviving enough checks, Victim Speedrun, and playing with others on one device. Set them up at the end of setup or in Keeper’s tools.</p>']
    ]
};

function openRules() {
    var game = activeGame === 'syma' ? 'syma' : 'tyov';
    editCtx = null;
    setText('editSheetTitle', 'Rules');
    el('editSheetBody').innerHTML = '<div class="rules">' +
        RULES[game].map(function (s, i) {
            return '<details class="chron-more rules-sec"' + (i === 0 ? ' open' : '') + '>' +
                '<summary>' + s[0] + '</summary>' + s[1] + '</details>';
        }).join('') + '</div>' +
        '<div class="sheet-actions"><button onclick="closeEditSheet()">Close</button></div>';
    openEditSheetEl();
}

// The ? button: pick between the two, rather than guessing which is wanted.
function openHelpMenu() {
    showConfirm({
        title: 'Need a hand?',
        message: 'Read how the game works from the start, or look up what a ' +
                 'particular word means.',
        confirmLabel: 'How to play',
        cancelLabel: 'What the words mean',
        onConfirm: openWelcome,
        onCancel: function () { openOverlay('glossaryOverlay'); }
    });
}

// A single line under the Roll button telling the player what to do NOW.
// It is the main defence against "I rolled — and then what?".
function updateCoachLine() {
    var box = el('coachLine');
    if (!box) return;
    var stage = state.turn ? state.turn.stage : 'roll';
    var msg;
    if (state.gameOver && stage === 'write') msg = 'The last night. Write how it ends.';
    else if (state.gameOver && stage === 'remember') msg = 'Keep the ending as a final Experience.';
    else if (state.gameOver && stage === 'reveal') msg = 'The final Prompt.';
    else if (state.gameOver) msg = 'Your vampire\u2019s story is over.';
    else if (state.currentPrompt === 0) msg = 'Your vampire is made. Roll to begin the first night.';
    else if (isCompact() && stage !== 'roll') msg = 'Do what the Prompt asks, answer it, then choose a Memory.';
    else if (stage === 'roll') msg = 'Dawn. Roll when you are ready for the next night.';
    else if (stage === 'reveal') msg = 'Read tonight\u2019s Prompt.';
    else if (stage === 'obey') msg = 'Tap each card to do what the Prompt asks.';
    else if (stage === 'gain') msg = 'Name each new thing from what you wrote.';
    else if (stage === 'write') msg = val('promptJournal').trim() ? 'Done? Keep it as a Memory.' : 'Answer in a sentence or two. There are no wrong answers.';
    else msg = 'Choose where this Experience lives.';
    box.textContent = msg;
}

// Plain-English gloss of the a/b/c tier badge.
function updateTierExplain() {
    var box = el('tierExplain');
    if (!box) return;
    var p = state.currentPrompt;
    var visits = state.promptVisits[p] || 0;
    if (p < 1 || visits < 1) { box.textContent = ''; return; }
    box.textContent = visits === 1
        ? ''
        : visits === 2 ? 'You have been here before, so this is a new question on the same Prompt.'
        : visits === 3 ? 'Your third and last question for this Prompt.'
        : 'You have used up all three questions here. Roll again, or move on.';
}

// --- Lose a Skill / Lose a Mark (shown when a Prompt asks for it) ----------
function promptLoseSkill() { showTraitPicker('loseskills', el('btnLoseSkill')); }
function promptLoseMark() { showTraitPicker('losemarks', el('btnLoseMark')); }

// --- Prompt-aware suggestions ----------------------------------------------
// Links the Prompt to the controls that carry out its bookkeeping, on every
// tab: TYOV.promptActions reads the current Prompt's text, and each control
// tagged data-suggest="<action>" gets a gold "the Prompt asks for this" ring.
// Rare actions (lose a Skill / a Mark, strike out all mortals) have buttons in
// #promptExtras that only appear when the current Prompt calls for them.
// Guided, never automatic: nothing changes until the player taps.
function updatePromptSuggestions() {
    var active = (state.currentPrompt >= 1 && !state.gameOver)
        ? curActions() : [];
    var nodes = document.querySelectorAll('[data-suggest]');
    for (var i = 0; i < nodes.length; i++) {
        var on = active.indexOf(nodes[i].getAttribute('data-suggest')) !== -1;
        nodes[i].classList.toggle('is-suggested', on);
        if (on) nodes[i].setAttribute('aria-describedby', 'suggestNote');
        else if (nodes[i].getAttribute('aria-describedby') === 'suggestNote') nodes[i].removeAttribute('aria-describedby');
    }
}

// --- Memory operations (Play tab) ----------------------------------------
// 28 Prompt entries manipulate Memories: "strike out a Memory" / "lose a
// Memory" (15), "lose a Memory slot permanently" (4), and "create a Skill
// based on a Memory" / "convert a Memory to a Skill" (9). One picker serves
// all three, switching between two modes.
var memoryOpsMode = 'forget'; // 'forget' | 'skill'

function promptMemoryOps() {
    memoryOpsMode = 'forget';
    showTraitPicker('memoryops', el('btnMemoryOps'));
}

function setMemoryOpsMode(mode) {
    memoryOpsMode = mode;
    if (!openTraitPicker) return;
    openTraitPicker.innerHTML = memoryOpsHTML();
    var f = openTraitPicker.querySelector('.tp-row');
    if (f) f.focus();
}

// Every Memory the player holds, Diary included — "lose a Memory" doesn't
// exempt stored ones.
function allMemoryRefs() {
    return state.memories.map(function (m) { return { m: m, list: 'memories' }; })
        .concat(state.diary.map(function (m) { return { m: m, list: 'diary' }; }));
}

function memoryOpsHTML() {
    var skillMode = memoryOpsMode === 'skill';
    var refs = allMemoryRefs();
    var rows = refs.map(function (r) {
        var label = r.m.theme || firstExperienceOf(r.m) || 'Untitled Memory';
        var on = !skillMode && r.m.lost;
        var tag = r.list === 'diary' ? 'diary' : (r.m.memState !== 'normal' ? r.m.memState : '');
        return '<button type="button" class="tp-row' + (on ? ' tp-on' : '') + '" data-id="' + r.m.id + '"' +
            ' role="menuitemcheckbox" aria-checked="' + (on ? 'true' : 'false') + '"' +
            ' onclick="pickMemoryOp(\'' + r.list + '\',\'' + r.m.id + '\')">' +
            '<span class="tp-box">' + (skillMode ? '+' : (on ? '\u2717' : '')) + '</span>' +
            '<span class="tp-name' + (on ? ' strikethrough' : '') + '">' + escapeHtml(label) + '</span>' +
            (tag ? '<span class="tp-tag">' + escapeHtml(tag) + '</span>' : '') + '</button>';
    }).join('');
    var body = rows || '<p class="tp-empty">No Memories yet.</p>';
    // Rules: "Convert a Memory to a Skill" also strikes the Memory out, while
    // "create a Skill based on a Memory" keeps it. Pre-tick from the Prompt.
    var convert = /\bconvert(?:ing)? (?:a|an) (?:old )?memory\b/i.test(state.display.promptText || '');
    var footer = skillMode
        ? '<label class="tp-row tp-check"><input type="checkbox" id="memConvert"' + (convert ? ' checked' : '') + '>' +
          '<span class="tp-name">Also strike out that Memory (convert it)</span></label>' +
          '<button type="button" class="tp-row tp-create" onclick="setMemoryOpsMode(\'forget\')">' +
          '<span class="tp-box">\u2190</span><span class="tp-name">Back to forgetting</span></button>'
        : '<button type="button" class="tp-row tp-create" onclick="setMemoryOpsMode(\'skill\')">' +
          '<span class="tp-box">+</span><span class="tp-name">Make a Skill from a Memory…</span></button>' +
          '<button type="button" class="tp-row tp-create" onclick="loseMemorySlotFromPicker()">' +
          '<span class="tp-box">\u2212</span><span class="tp-name">Lose a Memory slot permanently</span></button>';
    return '<div class="tp-head"><strong>' + (skillMode ? 'Skill from a Memory' : 'Forget a Memory') + '</strong>' +
        '<button type="button" class="tp-close" aria-label="Close" onclick="closeTraitPicker()">\u00d7</button></div>' +
        '<div class="tp-rows" role="menu">' + body + footer + '</div>' +
        '<p class="tp-hint">' + (skillMode
            ? 'Tap a Memory to base a new Skill on it.'
            : 'Tap to strike out — or restore — a Memory.') + '</p>';
}

function firstExperienceOf(m) {
    var e = (m.experiences || []).filter(function (x) { return x.trim(); })[0] || '';
    return e.length > 40 ? e.slice(0, 40) + '…' : e;
}

function pickMemoryOp(list, id) {
    var m = findEntity(list, id);
    if (!m) return;
    autoMarkStep('memoryops');
    if (memoryOpsMode === 'skill') {
        var conv = el('memConvert');
        var strike = !!(conv && conv.checked);
        pushUndo();
        var base = m.theme || firstExperienceOf(m) || '';
        if (strike) {
            m.lost = true;
            markForgotten(m);
            renderMemoryList(list);
            updateMemoryCount();
            updateDiaryCount();
        }
        // Inline rather than addSkill(), which would push a second undo step and
        // split the convert (strike + new Skill) across two undos.
        state.skills.push({ id: genId(), text: base, lost: false, checked: false });
        renderSkills();
        checkSurvivalState();
        persist();
        closeTraitPicker();
        showTab('play');
        toast((strike ? 'Memory converted into a Skill' : 'Skill created from “' + (base || 'a Memory') + '”') +
            ' — reword it below.', 'info');
        announce('Skill created from a Memory.');
        focusNewTrait('skills', state.skills[state.skills.length - 1]);
        return;
    }
    pushUndo();
    m.lost = !m.lost;
    markForgotten(m);
    renderMemoryList(list);
    updateMemoryCount();
    updateDiaryCount();
    persist();
    announce((m.lost ? 'Struck out' : 'Restored') + ' Memory.');
    var row = openTraitPicker && openTraitPicker.querySelector('.tp-row[data-id="' + id + '"]');
    if (row) {
        row.classList.toggle('tp-on', m.lost);
        row.setAttribute('aria-checked', m.lost ? 'true' : 'false');
        var box = row.querySelector('.tp-box');
        if (box) box.textContent = m.lost ? '\u2717' : '';
        var nm = row.querySelector('.tp-name');
        if (nm) nm.classList.toggle('strikethrough', m.lost);
    }
}

function loseMemorySlotFromPicker() {
    closeTraitPicker();
    loseMemorySlot();
}

// --- Entry actions (Play tab) --------------------------------------------
// The prompt journal normally archives itself on the next roll. These give the
// player explicit control, which also covers the two cases a roll never
// reaches: the end of the game, and filing an answer as a real Memory.

function saveEntryNow() {
    var ta = el('promptJournal');
    if (!ta || !ta.value.trim()) { toast('Nothing written yet.', 'warn'); return; }
    if (state.currentPrompt === 0) { toast('Roll the dice first.', 'warn'); return; }
    pushUndo();
    archiveJournal();
    renderJournalTab();
    persist();
    toast('Entry saved to your Chronicle.', 'info');
    announce('Entry saved to the chronicle.');
}

// "File as an Experience" — the core TYOV loop the app was missing: the answer
// you just wrote becomes an Experience inside one of your Memories. Opens the
// same popover the guided actions use, listing Memories with a free slot plus
// a "new Memory" row (offered only when you are under the Memory cap).
function fileExperience() {
    var ta = el('promptJournal');
    if (!ta || !ta.value.trim()) { toast('Write your answer first.', 'warn'); return; }
    showTraitPicker('memories', el('btnFileExperience'));
}

function memoryPickerHTML() {
    var rows = state.memories.map(function (m) {
        var cap = memExpCap(m);
        var full = m.experiences.filter(function (x) { return x.trim(); }).length >= cap;
        var label = (m.theme || 'Untitled Memory');
        var tag = full ? 'full' : (m.experiences.filter(function (x) { return x.trim(); }).length + '/' + cap);
        return '<button type="button" class="tp-row' + (full ? ' tp-disabled' : '') +
            '" data-id="' + m.id + '"' + (full ? ' disabled' : '') +
            ' onclick="pickMemoryForExperience(\'' + m.id + '\')">' +
            '<span class="tp-box">' + (full ? '' : '+') + '</span>' +
            '<span class="tp-name">' + escapeHtml(label) + '</span>' +
            '<span class="tp-tag">' + tag + '</span></button>';
    }).join('');
    var atCap = activeMemoryCount() >= state.maxMemories;
    var create = atCap
        ? '<p class="tp-empty">Memory limit reached (' + state.maxMemories + '). ' +
          'Free a slot to start a new Memory:</p>' +
          '<button type="button" class="tp-row tp-create" onclick="closeTraitPicker(); showTab(\'character\');">' +
          '<span class="tp-box">→</span><span class="tp-name">Open Memories to move or forget one</span></button>'
        : '<button type="button" class="tp-row tp-create" onclick="createMemoryWithExperience()">' +
          '<span class="tp-box">+</span><span class="tp-name">New Memory from this entry…</span></button>';
    return '<div class="tp-head"><strong>File as an Experience</strong>' +
        '<button type="button" class="tp-close" aria-label="Close" onclick="closeTraitPicker()">×</button></div>' +
        '<div class="tp-rows" role="menu">' + (rows || '') + create + '</div>' +
        '<p class="tp-hint">The text stays in your Chronicle entry too.</p>';
}

function pickMemoryForExperience(id) {
    var ta = el('promptJournal');
    var text = ta ? ta.value.trim() : '';
    var m = findEntity('memories', id);
    if (!m || !text) return;
    pushUndo();
    // Reuse a trailing blank row if there is one, else append.
    var idx = -1;
    for (var i = 0; i < m.experiences.length; i++) {
        if (!m.experiences[i].trim()) { idx = i; break; }
    }
    if (idx === -1) m.experiences.push(text); else m.experiences[idx] = text;
    closeTraitPicker();
    renderMemoryList('memories');
    updateMemoryCount();
    persist();
    toast('Filed into “' + (m.theme || 'Untitled Memory') + '”.', 'info');
    announce('Experience filed into ' + (m.theme || 'a Memory') + '.');
}

function createMemoryWithExperience() {
    var ta = el('promptJournal');
    var text = ta ? ta.value.trim() : '';
    if (!text) return;
    pushUndo();
    state.memories.push(newMemory('', text));
    closeTraitPicker();
    renderMemoryList('memories');
    updateMemoryCount();
    persist();
    toast('New Memory created — give it a Theme in the Character tab.', 'info');
    announce('New Memory created from this entry.');
}

// Memories that occupy a slot (starred ones are free, struck-out ones are gone).
function activeMemoryCount() {
    return state.memories.filter(function (m) {
        return m.memState !== 'starred' && !m.lost;
    }).length;
}

// --- Quick-create traits from the Play tab -------------------------------
// 120 of the 222 prompt entries say "create/gain a Skill / Resource /
// Character / Mark". Doing that used to mean leaving the Prompt for the
// Character tab; these add the trait in place and focus it for naming.
function quickCreate(list) {
    cue('gain');
    // addSkill/addResource/addCharacter/addMark each push their own undo step.
    if (list === 'skills') addSkill('');
    else if (list === 'resources') {
        addResource('');
        // 10b: "You must lose this item first if you lose Resources in an
        // encounter with an immortal Character."
        if (/\bmust lose this item first\b/i.test(state.display.promptText || '')) { state.resources[state.resources.length - 1].loseFirst = true; persist(); }
    }
    else if (list === 'characters') {
        // "Create a new immortal Character" → start it as an Immortal.
        var immortal = /\bcreate\b[^.]{0,25}\bimmortal\b/i.test(state.display.promptText || '');
        addCharacter('', immortal ? 'Immortal' : 'Mortal');
    }
    else if (list === 'marks') addMark('');
    else return;
    var added = state[list][state[list].length - 1];
    var labels = { skills: 'Skill', resources: 'Resource', characters: 'Character', marks: 'Mark' };
    announce('New ' + labels[list] + ' created.');
    focusNewTrait(list, added);
}

// Reveal the Play-tab recap and focus the new (blank) trait so it can be named
// without leaving the Prompt.
function focusNewTrait(list, entity) {
    if (!entity) return;
    openTraitSheet(list, entity.id); // name it right away, without leaving the night
}

// --- Play-tab trait recap -------------------------------------------------
// Editable one-line list of the traits you need while answering a Prompt, so
// the Character tab is only needed for bigger surgery.
function renderPlayRecap() {
    var box = el('playTraitRecap');
    if (!box) return;
    // Never rebuild while one of its own inputs has focus — that would drop the
    // caret mid-word (same rule as the trait lists: text edits don't re-render).
    var a = document.activeElement;
    if (a && a.classList && a.classList.contains('recap-input') && box.contains(a)) return;
    box.innerHTML =
        recapGroup('Skills', 'skills') +
        recapGroup('Resources', 'resources') +
        recapGroup('Characters', 'characters') +
        recapGroup('Marks', 'marks');
}

function recapGroup(label, list) {
    var items = state[list].filter(function (e) { return !e.lost; });
    if (!items.length) return '<div class="recap-row"><b>' + label + ':</b> <i>none</i></div>';
    var cells = items.map(function (e) {
        var checkedCls = (list === 'skills' && e.checked) ? ' checked-skill' : '';
        return '<input type="text" id="recap-' + e.id + '" class="recap-input' + checkedCls +
            '" aria-label="' + label + '" value="' + escapeHtml(e.text) +
            '" oninput="setEntityText(\'' + list + '\',\'' + e.id + '\', this.value); syncTraitLists(\'' + list + '\')">';
    }).join('');
    return '<div class="recap-row"><b>' + label + ':</b> <span class="recap-items">' + cells + '</span></div>';
}

// The Character tab shows the same traits. Mirror the edit into its matching
// input directly rather than re-rendering, so neither field loses focus.
function syncTraitLists(list) {
    renderListCardsOnly(list); // cards are read-only, so re-rendering can't steal focus
}

// --- Setting packs -------------------------------------------------------
// Suggestions are grouped into coherent settings (Medieval Europe, the Norse
// Coast, …) so a rolled vampire doesn't mix a Yoruba sire with an English
// thatcher. The first helper used in a wizard session LOCKS a pack, and every
// later chip draws from it, so hand-built vampires stay coherent too.
var activePack = null;

function activeSettingPack() {
    if (typeof settingPacks === 'undefined' || !settingPacks.length) return null;
    if (!activePack) {
        activePack = settingPacks[Math.floor(Math.random() * settingPacks.length)];
    }
    return activePack;
}

function resetSettingPack() { activePack = null; }

// Pool entries are either tagged objects ({ text, short, name }) or plain
// strings; the wizard fields always want the display text.
function traitText(entry) {
    if (!entry) return '';
    return typeof entry === 'object' ? (entry.text || '') : String(entry);
}

// Wizard fields hold plain text, so a trait taken from a pool loses its grammar
// metadata on the way back out. Look the text up in the active pack to recover
// the tagged entry (and its hand-authored `short`/`name` forms); anything the
// player typed themselves falls through as a plain string, which
// TYOV.traitForms handles heuristically.
function packEntryFor(text, kind) {
    var pack = activePack;
    if (!pack || !kind || !pack[kind]) return text;
    var t = String(text).trim();
    for (var i = 0; i < pack[kind].length; i++) {
        var e = pack[kind][i];
        if (traitText(e).trim() === t) return e;
    }
    return text;
}

// The traits the player has entered so far in the wizard, for template
// substitution. Falls back to saved state once the game is under way.
// The traits the player has entered so far, for template substitution. The
// sire is kept OUT of `characters` — it belongs only to the turning Memory,
// never to the mortal-life ones — and is exposed as its own `sire` list.
function currentSetupTraits(includeSire) {
    function vals(ids, kind) {
        return ids.map(function (i) { return val(i); })
            .filter(function (v) { return v.trim(); })
            .map(function (v) { return packEntryFor(v, kind); });
    }
    var t = {
        skills: vals(['setupSkill1', 'setupSkill2', 'setupSkill3'], 'skills'),
        resources: vals(['setupRes1', 'setupRes2', 'setupRes3'], 'resources'),
        characters: vals(['setupChar1', 'setupChar2', 'setupChar3'], 'characters'),
        sire: includeSire ? vals(['setupSire'], 'characters') : []
    };
    if (!t.skills.length && state.skills) {
        t.skills = state.skills.map(function (s) { return s.text; });
        t.resources = state.resources.map(function (r) { return r.text; });
        t.characters = state.characters.filter(function (c) { return c.type !== 'Immortal'; })
            .map(function (c) { return c.text; });
        if (includeSire) {
            t.sire = state.characters.filter(function (c) { return c.type === 'Immortal'; })
                .map(function (c) { return c.text; });
        }
    }
    return t;
}

function chipHtml(text, fieldIds, labelHtml) {
    return '<button type="button" class="spark-word spark-tap" onclick="applySuggestion(this, \'' +
        escapeHtml(fieldIds) + '\')" data-text="' + escapeHtml(text) + '">' +
        (labelHtml || escapeHtml(text)) + '</button>';
}

// Chip rows carry a ✕ so a suggestion set can be dismissed once it's served its
// purpose (tapping 🎲 again simply re-rolls the row in place).
function chipRowHtml(label, chips, containerId) {
    return '<span class="spark-label">' + label + '</span> ' + chips +
        '<button type="button" class="spark-dismiss" aria-label="Dismiss suggestions" onclick="dismissChips(\'' +
        containerId + '\')">×</button>';
}

function dismissChips(containerId) {
    var c = el(containerId);
    if (c) c.innerHTML = '';
}

// "Surprise me" — roll a whole vampire from ONE setting pack, then jump to the
// last step so the player reviews (and edits) before Begin. Only fills blanks,
// so a partly-written wizard keeps what you already wrote.
//
// Coherence rules baked in here:
//   - every trait comes from the same pack (no era/culture mixing)
//   - the sire is drawn from the pack too, and never appears in the four
//     mortal-life Memories — only in the turning Memory
//   - the three combining Memories use DISTINCT templates and spread across
//     the traits instead of naming the same resource three times
//   - Memory themes are drawn from the theme group for that step
function surpriseMe() {
    guardTaps(); // the review card slides in under the finger
    var pack = activeSettingPack();
    if (!pack || typeof memoryTemplates === 'undefined') return;

    function fill(id, text) {
        var f = el(id);
        if (f && !f.value.trim() && text) {
            f.value = text;
            f.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }
    function fillSet(ids, pool) {
        var picks = TYOV.pickSuggestions(pool, ids.length);
        ids.forEach(function (id, i) { fill(id, traitText(picks[i])); });
    }

    fill('setupName', traitText(TYOV.pickSuggestions(pack.names, 1)[0]));
    fillSet(['setupSkill1', 'setupSkill2', 'setupSkill3'], pack.skills);
    fillSet(['setupRes1', 'setupRes2', 'setupRes3'], pack.resources);
    fillSet(['setupChar1', 'setupChar2', 'setupChar3'], pack.characters);
    // Draw the sire from the same pack, and make sure it isn't the player's
    // own mortal name.
    var sireName = TYOV.pickSuggestions(pack.names, 2)
        .map(traitText)
        .filter(function (n) { return n !== val('setupName'); })[0];
    fill('setupSire', sireName + ', an ancient immortal');
    fill('setupMark', traitText(TYOV.pickSuggestions(pack.marks, 1)[0]));

    // Memories are written after the traits exist, so the templates name them.
    var mortalTraits = currentSetupTraits(false);
    var turningTraits = currentSetupTraits(true);
    var lifeTheme = TYOV.pickSuggestions(memoryTemplates.themes.life, 1)[0];
    var comboThemes = TYOV.pickSuggestions(memoryTemplates.themes.combine, 3);
    var turnTheme = TYOV.pickSuggestions(memoryTemplates.themes.turning, 1)[0];
    var combos = TYOV.pickSuggestions(memoryTemplates.combine, 3);

    fill('setupMemTheme1', lifeTheme);
    fill('setupMemTheme2', comboThemes[0]);
    fill('setupMemTheme3', comboThemes[1]);
    fill('setupMemTheme4', comboThemes[2]);
    fill('setupMemTheme5', turnTheme);

    // `first` makes fillTemplate take the head of each list, so rotating the
    // lists below is what actually spreads the Memories across the traits.
    var first = function () { return 0; };
    fill('setupMemExp1', TYOV.fillTemplate(
        TYOV.pickSuggestions(memoryTemplates.life, 1)[0], mortalTraits, first));
    // Rotate the trait lists between the combining Memories so each one leans
    // on different Skills/Resources/Characters.
    [combos[0], combos[1], combos[2]].forEach(function (tpl, i) {
        fill('setupMemExp' + (i + 2),
            TYOV.fillTemplate(tpl, rotateTraits(mortalTraits, i + 1), first));
    });
    fill('setupMemExp5', TYOV.fillTemplate(
        TYOV.pickSuggestions(memoryTemplates.turning, 1)[0],
        rotateTraits(turningTraits, 1), first));

    wizGoto(wizCards().length - 1);
    toast('Rolled a vampire from ' + pack.label + ' — review and edit, then Begin.', 'info');
}

// Rotate each trait list by `n` so successive Memories draw different traits
// from the same small pools.
function rotateTraits(traits, n) {
    function rot(list) {
        if (!list || list.length < 2) return list || [];
        var k = n % list.length;
        return list.slice(k).concat(list.slice(0, k));
    }
    return {
        skills: rot(traits.skills),
        resources: rot(traits.resources),
        characters: rot(traits.characters),
        sire: traits.sire
    };
}

// Insert a tapped suggestion into the first empty field of the step (falling
// back to the last-focused one, then the last field), then fire `input` so the
// wizard's autosave/validation see it.
function applySuggestion(btn, fieldIds) {
    var text = btn.getAttribute('data-text') || '';
    var ids = fieldIds.split(',');
    var fields = ids.map(function (i) { return el(i.trim()); }).filter(Boolean);
    if (!fields.length) return;
    var target = null;
    for (var i = 0; i < fields.length; i++) {
        if (!fields[i].value.trim()) { target = fields[i]; break; }
    }
    if (!target && lastActiveField && fields.indexOf(lastActiveField) !== -1) target = lastActiveField;
    if (!target) target = fields[fields.length - 1];
    if (target.tagName === 'TEXTAREA' && target.value.trim()) {
        insertAtCaret(target, text);
    } else {
        target.value = text;
        target.dispatchEvent(new Event('input', { bubbles: true }));
        target.focus();
    }
}

// ==========================================
// SERVICE WORKER + "TAP TO UPDATE" FLOW
// ==========================================
// When a new build is deployed, the browser installs the updated worker in the
// background; we surface a clickable toast and only swap in the new version when
// the user taps "Update now" (posts SKIP_WAITING; the controllerchange reload
// then loads the fresh code).

var waitingWorker = null;

function showUpdateToast(worker) {
    waitingWorker = worker;
    var b = el('updateToast');
    if (b) b.classList.add('show');
}

function applyUpdate() {
    var b = el('updateToast');
    if (b) b.classList.remove('show');
    if (waitingWorker) {
        waitingWorker.postMessage('SKIP_WAITING'); // triggers controllerchange → reload
    } else {
        window.location.reload();
    }
}

function dismissUpdate() {
    var b = el('updateToast');
    if (b) b.classList.remove('show');
}

function initServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('./sw.js').then(function (reg) {
        // A new worker was already waiting when we loaded (updated while away).
        if (reg.waiting && navigator.serviceWorker.controller) showUpdateToast(reg.waiting);
        reg.addEventListener('updatefound', function () {
            var nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', function () {
                // 'installed' + an existing controller = an update (not first install).
                if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                    showUpdateToast(nw);
                }
            });
        });
    }).catch(function () { /* SW registration is best-effort */ });

    // Reload only when an existing worker is replaced (an update). On the very
    // first visit clients.claim() also fires controllerchange; reloading then
    // threw away whatever the newcomer had started.
    var hadController = !!navigator.serviceWorker.controller;
    var refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadController) { hadController = true; return; }
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
    });
}

document.addEventListener('input', saveGame);
document.addEventListener('change', saveGame);

// Remember the last text field focused (outside the oracle panel) so the
// Meaning Oracle can insert back into it after its button takes focus.
document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (isInsertableField(t) && !(t.closest && t.closest('#oraclePanel'))) {
        lastActiveField = t;
    }
});

// Close the guided trait picker when clicking anywhere outside it (except its
// own trigger buttons, whose own handlers toggle it).
document.addEventListener('click', function (e) {
    if (!openTraitPicker) return;
    var t = e.target;
    // A row that re-rendered the popover (e.g. switching Memory-ops modes) is
    // already detached by the time this runs — that is not an outside click.
    if (!t.isConnected) return;
    if (openTraitPicker.contains(t)) return;
    if (t.closest && t.closest('[data-opens-picker]')) return;
    closeTraitPicker();
});

// --- Modal a11y: focus trap + Esc (B10) ---
function focusablesIn(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), ' +
        'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (x) { return x.offsetParent !== null; });
}
// The currently-open overlay whose focus should be trapped, or null.
// Arrow keys inside a tab bar (← →) or a menu (↑ ↓), plus Home / End — the keyboard pattern those
// roles promise. Tab still moves through every control as before.
document.addEventListener('keydown', function (e) {
    var grp = e.target && e.target.closest && e.target.closest('[role=tablist], [role=menu]');
    if (!grp) return;
    var isMenu = grp.getAttribute('role') === 'menu';
    var keys = isMenu ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1 };
    if (!(e.key in keys) && e.key !== 'Home' && e.key !== 'End') return;
    var items = Array.prototype.filter.call(grp.querySelectorAll(isMenu ? '[role^=menuitem]' : '[role=tab]'),
        function (b) { return !b.disabled && !b.hidden && b.getClientRects().length; });
    if (!items.length) return;
    var i = items.indexOf(e.target.closest(isMenu ? '[role^=menuitem]' : '[role=tab]'));
    var next = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (i + keys[e.key] + items.length) % items.length;
    e.preventDefault();
    items[next].focus();
});

function openModalEl() {
    var am = el('appModal'); if (am && am.classList.contains('show')) return am;
    if (isOverlayOpen('glossaryOverlay')) return el('glossaryOverlay');
    var es = el('editSheet'); if (es && !es.hidden) return es;
    var ks = el('keeperSheet'); if (ks && !ks.hidden) return ks;
    if (isOverlayOpen('welcomeOverlay')) return el('welcomeOverlay');
    var sw = el('setupWizard'); if (sw && sw.style.display === 'flex') return sw;
    return null;
}

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        // Esc dismisses dismissable overlays (not the required setup wizard).
        if (openTraitPicker) { closeTraitPicker(); return; }
        var mm = el('mainMenu');
        if (mm && !mm.hidden) { closeMainMenu(); return; }
        if (document.querySelector('.mem-menu-pop:not([hidden])')) { closeMemMenus(); return; }
        if (openTraitPicker) { closeTraitPicker(); return; }
        if (el('editSheet') && !el('editSheet').hidden) { closeEditSheet(); return; }
        if (el('keeperSheet') && !el('keeperSheet').hidden) { closeKeeper(); return; }
        if (document.querySelector('.export-pop:not([hidden])')) { closeExportMenu(); return; }
        if (isAppModalOpen()) { closeAppModal(); return; }
        if (isOverlayOpen('glossaryOverlay')) { closeGlossary(); return; }
        // The welcome explainer is only Esc-dismissable once the game exists;
        // on first run it must be acknowledged so the wizard opens after it.
        if (isOverlayOpen('welcomeOverlay') && welcomeAlreadySeen()) {
            closeOverlay('welcomeOverlay'); return;
        }
        var op = el('oraclePanel');
        if (op && op.classList.contains('show')) toggleOracle();
        return;
    }
    if (e.key === 'Tab') {
        var modal = openModalEl();
        if (!modal) return;
        var f = focusablesIn(modal);
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1], a = document.activeElement;
        if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
        else if (f.indexOf(a) === -1) { e.preventDefault(); first.focus(); }
    }
});

// --- Trait cards (Vampire sheet) -------------------------------------------
// The sheet is read-only cards; tapping one opens the edit sheet. That keeps
// the page calm (no wall of inputs) while every action stays one tap away.
var TRAIT_META = {
    skills:     { noun: 'Skill',     icon: 'i-skill',    stamp: 'LOST' },
    resources:  { noun: 'Resource',  icon: 'i-resource', stamp: 'LOST' },
    characters: { noun: 'Character', icon: 'i-character', stamp: 'DEAD' },
    marks:      { noun: 'Mark',      icon: 'i-mark',     stamp: 'LOST' }
};
var LIST_IDS = { skills: 'skillsList', resources: 'resourcesList', characters: 'charactersList', marks: 'marksList' };

function traitCardHtml(list, e) {
    var meta = TRAIT_META[list];
    var name = escapeHtml(e.text || ('Unnamed ' + meta.noun));
    var lead = list === 'characters'
        ? sigilHtml(e)
        : '<svg class="ico t-ico" aria-hidden="true"><use href="#' + (e.isDiary ? 'i-diary' : meta.icon) + '"/></svg>';
    var badges = '';
    if (list === 'skills' && e.checked) badges += '<span class="t-badge t-checked"><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg>checked</span>';
    if (list === 'characters') {
        badges += '<span class="t-badge t-' + e.type.toLowerCase() + '">' + e.type + '</span>';
        if (e.doom) {
            var pips = '';
            for (var i = 0; i < e.doom; i++) pips += '<span class="doom-pip"></span>';
            badges += '<span class="doom-dots" title="Doom dots">' + pips + '</span>';
        }
        if (e.unaging && e.type === 'Mortal') badges += '<span class="t-badge">un-aging</span>';
    }
    if (list === 'resources' && e.loseFirst) badges += '<span class="t-badge">lose first</span>';
    var cls = 't-card t-' + list + (e.lost ? ' strikethrough' : '') + (list === 'skills' && e.checked ? ' is-checked' : '');
    return '<li class="' + cls + '" data-stamp="' + meta.stamp + '">' +
        '<button type="button" class="t-card-btn" onclick="openTraitSheet(\'' + list + '\',\'' + e.id + '\')" ' +
            'aria-label="' + meta.noun + ': ' + name + (e.lost ? ' (lost)' : '') + '. Tap to change.">' +
            lead + '<span class="t-name">' + name + '</span>' +
            (badges ? '<span class="t-badges">' + badges + '</span>' : '') +
        '</button></li>';
}

function renderTraitCards(list) {
    var box = el(LIST_IDS[list]);
    if (box) {
        var items = state[list];
        box.innerHTML = items.length
            ? items.map(function (e) { return traitCardHtml(list, e); }).join('')
            : '<li class="t-empty">None yet.</li>';
    }
    renderPlayRecap(); // Play-tab recap mirrors every trait list
    if (editCtx && editCtx.type === 'trait' && editCtx.list === list) renderTraitSheet();
    if (list === 'characters') renderConstellation();
    renderPortrait();
}

function renderSkills() { renderTraitCards('skills'); }
function renderResources() { renderTraitCards('resources'); }
function renderMarks() { renderTraitCards('marks'); }
function renderCharacters() { renderTraitCards('characters'); }

// --- Edit sheet (trait or Memory) ------------------------------------------
var editCtx = null; // { type: 'trait', list, id } | { type: 'memory', list, id }

function openEditSheetEl() {
    var sh = el('editSheet');
    if (!sh) return;
    sh.hidden = false;
    document.body.classList.add('sheet-open');
}
function closeEditSheet() {
    var sh = el('editSheet');
    if (sh) sh.hidden = true;
    // A trait added and never named is just clutter — drop it on close.
    if (editCtx && editCtx.type === 'trait') {
        var e = findEntity(editCtx.list, editCtx.id);
        if (e && !e.text.trim() && !e.lost) {
            state[editCtx.list] = state[editCtx.list].filter(function (x) { return x.id !== e.id; });
            var l = editCtx.list;
            editCtx = null;
            renderList(l);
            checkSurvivalState();
            persist();
        }
    }
    editCtx = null;
    if (!anySheetOpen()) document.body.classList.remove('sheet-open');
}

function openTraitSheet(list, id) {
    editCtx = { type: 'trait', list: list, id: id };
    renderTraitSheet();
    openEditSheetEl();
    var input = el('sheetName');
    if (input && !input.value) input.focus();
}

function renderTraitSheet() {
    if (!editCtx || editCtx.type !== 'trait') return;
    var list = editCtx.list, e = findEntity(list, editCtx.id);
    if (!e) { closeEditSheet(); return; }
    var meta = TRAIT_META[list];
    setText('editSheetTitle', meta.noun);
    var id = e.id;
    var actions = '';
    if (list === 'skills' && !e.lost) {
        actions += '<button class="' + (e.checked ? 'btn-strike' : '') + '" onclick="setSkillChecked(\'' + id + '\',' + !e.checked + ')">' +
            (e.checked ? 'Un-check' : 'Check this Skill') + '</button>';
    }
    if (list === 'characters') {
        var other = e.type === 'Mortal' ? 'Immortal' : 'Mortal';
        actions += '<button class="btn-strike" onclick="setCharacterType(\'' + id + '\',\'' + other + '\')">Make ' + other + '</button>';
        if (e.type === 'Mortal') actions += '<button class="btn-strike" onclick="setUnaging(\'' + id + '\',' + !e.unaging + ')">' + (e.unaging ? 'Ages again' : 'Un-aging') + '</button>';
        if (e.type === 'Mortal') actions += '<button class="btn-strike" title="Doom dots (Appendix Prompt 98): each dot halves this mortal’s remaining lifespan." onclick="addDoom(\'' + id + '\')">+ Doom dot</button>';
    }
    var loseLabel = e.lost ? 'Restore' : (list === 'characters' ? 'Kill' : 'Lose');
    actions += '<button class="btn-strike' + (e.lost ? '' : ' danger-text') + '" onclick="toggleLoseEntity(\'' + list + '\',\'' + id + '\')">' + loseLabel + '</button>';
    if (list === 'resources' && !e.isDiary) {
        actions += '<button class="btn-strike" onclick="setLoseFirst(\'' + id + '\',' + !e.loseFirst + ')">' + (e.loseFirst ? 'Not lost first' : 'Lose first to immortals') + '</button>';
    }
    var note = e.isDiary ? '<p class="section-help is-open">This is your Diary. Lose it and every Memory inside is lost too.</p>'
        : e.loseFirst ? '<p class="section-help is-open">If you lose Resources in an encounter with an immortal Character, lose this one first. (10b: if you still have it at any game-ending result, you may rewrite the ending as you like.)</p>'
        : (list === 'characters' && e.unaging && e.type === 'Mortal') ? '<p class="section-help is-open">Still a mortal, but never dies of old age.</p>' : '';
    var lead = list === 'characters' ? sigilHtml(e) : '<svg class="ico sheet-ico" aria-hidden="true"><use href="#' + meta.icon + '"/></svg>';
    el('editSheetBody').innerHTML =
        '<div class="sheet-trait' + (e.lost ? ' is-lost' : '') + '">' + lead +
            '<input type="text" id="sheetName" value="' + escapeHtml(e.text) + '" placeholder="Name this ' + meta.noun + '…" ' +
            'aria-label="' + meta.noun + ' name" oninput="setEntityText(\'' + list + '\',\'' + id + '\', this.value); renderListCardsOnly(\'' + list + '\')" ' +
            'onkeydown="if(event.key===\'Enter\'){event.preventDefault();closeEditSheet();}">' +
        '</div>' + note +
        '<div class="sheet-actions">' + actions + '<button class="btn-strike" onclick="closeEditSheet()">Done</button></div>';
}

// Typing in the sheet updates the card behind it without rebuilding the sheet
// (which would drop the caret).
function renderListCardsOnly(list) {
    var box = el(LIST_IDS[list]);
    if (box) box.innerHTML = state[list].map(function (e) { return traitCardHtml(list, e); }).join('');
    renderPlayRecap();
    if (list === 'characters') renderConstellation();
    renderPortrait();
}

function addAndEdit(list) {
    if (list === 'skills') addSkill('');
    else if (list === 'resources') addResource('');
    else if (list === 'characters') addCharacter('', 'Mortal');
    else if (list === 'marks') addMark('');
    var added = state[list][state[list].length - 1];
    if (added) openTraitSheet(list, added.id);
}

// --- Memory shelf & Memory sheet ---------------------------------------------
// Memories struck out in the last moments play a burn-away animation once.
var forgottenAt = {};
function markForgotten(m) { if (m && m.lost) { forgottenAt[m.id] = Date.now(); cue('forget'); } }

function vesselHtml(m, name, onclick, extraCls, extraHtml) {
    var filled = m.experiences.filter(function (x) { return x.trim(); }).length;
    var cap = memExpCap(m);
    var dots = '';
    for (var i = 0; i < cap; i++) dots += '<span class="v-dot' + (i < filled ? ' on' : '') + '"></span>';
    var stateBadge = m.memState !== 'normal' ? '<span class="v-state v-' + m.memState + '">' + m.memState + '</span>' : '';
    return '<div class="vessel-wrap">' +
        '<button type="button" class="vessel v-' + m.memState + (m.lost ? ' is-lost strikethrough' : '') +
            (m.lost && Date.now() - (forgottenAt[m.id] || 0) < 1500 ? ' is-forgetting' : '') + (extraCls || '') +
            '" data-stamp="FORGOTTEN" onclick="' + onclick + '">' +
            '<span class="v-theme">' + escapeHtml(m.theme || 'Untitled') + '</span>' +
            '<span class="v-line">' + escapeHtml(firstExperienceOf(m) || '…') + '</span>' +
            '<span class="v-dots" aria-label="' + filled + ' of ' + cap + ' Experiences">' + dots + '</span>' + stateBadge +
        '</button>' + (extraHtml || '') + '</div>';
}

function renderMemoryList(name) {
    var containerId = name === 'diary' ? 'diaryContainer' : 'memoriesContainer';
    var list = memList(name);
    var box = el(containerId);
    if (box) {
        box.innerHTML = (name === 'diary' && !list.length)
            ? '<div class="empty-state">' + artHtml('art-diary', 'art-empty') + '</div>'
            : list.map(function (m) {
                return vesselHtml(m, name, 'openMemorySheet(\'' + name + '\',\'' + m.id + '\')');
            }).join('');
    }
    if (editCtx && editCtx.type === 'memory' && editCtx.list === name) renderMemorySheet();
}

function openMemorySheet(name, id) {
    editCtx = { type: 'memory', list: name, id: id };
    renderMemorySheet();
    openEditSheetEl();
    autoGrowAll(el('editSheetBody')); // textareas measure 0 until the sheet is visible
}

function renderMemorySheet() {
    if (!editCtx || editCtx.type !== 'memory') return;
    var m = findMem(editCtx.list, editCtx.id);
    if (!m) { closeEditSheet(); return; }
    setText('editSheetTitle', editCtx.list === 'diary' ? 'Diary entry' : 'Memory');
    var body = el('editSheetBody');
    // Keep the caret if the player is typing inside the sheet.
    var a = document.activeElement;
    if (a && body.contains(a) && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT')) return;
    body.innerHTML = memoryBlockHtml(m, editCtx.list);
    autoGrowAll(body);
}

// ==========================================
// THE NIGHT — one beat on screen at a time
// ==========================================
// Roll → Read → Do → Write → Keep. Each beat fills the screen; the beat dots
// at the top show where you are (finished beats can be revisited). The rules
// still live in the existing functions — this only sequences them.

function nightActions() {
    if (state.currentPrompt < 1 || state.gameOver) return [];
    return curActions();
}
// { loss: [...], gain: [...] } — Do comes before Write, Gain after it.
function nightSplit() { return TYOV.splitActions(nightActions()); }

function setStage(stage) {
    state.turn = state.turn || { stage: 'roll', done: [] };
    state.turn.stage = stage;
    renderNight();
    persist();
    var top = el('panel-play');
    if (top && state.activeTab === 'play') setPageScroll(0);
}

function rollNight() {
    if (state.gameOver) return;
    rollAndMove(); // sets the turn to 'reveal' and renders
}

function nextBeat() {
    var stage = state.turn ? state.turn.stage : 'roll';
    var sp = nightSplit();
    var next = TYOV.nextStage(stage, sp.loss.length > 0, sp.gain.length > 0);
    guardTaps(); // a double tap on Continue / Keep it must not land on the next beat's controls
    if (next === 'roll') { finishNight(); return; }
    setStage(next);
    if (next === 'write') {
        var ta = el('promptJournal');
        if (ta) { autoGrow(ta); ta.focus({ preventScroll: true }); }
    }
}

function gotoBeat(stage) {
    var order = TYOV.STAGES;
    var cur = state.turn ? state.turn.stage : 'roll';
    if (state.currentPrompt < 1) return;
    // Only beats already reached tonight (never back to the roll).
    if (stage === 'roll' || order.indexOf(stage) > order.indexOf(cur)) return;
    var sp = nightSplit();
    if (stage === 'obey' && !sp.loss.length) return;
    if (stage === 'gain' && !sp.gain.length) return;
    setStage(stage);
}

// The night ends: the answer goes into the Chronicle and the next roll waits.
function finishNight() {
    keepRoomMode = false;
    var newSeason = seasonEnding();
    archiveJournal();
    // Ending E: "play with the same Character starting at Prompt 0. Any
    // Prompts which are filled in now stay filled in."
    if (newSeason) {
        state.season = (state.season || 1) + 1;
        state.currentPrompt = 0;
        state.display.promptResult = 'Season ' + state.season + ': roll from Prompt 0';
        state.display.rollDetails = '';
        state.display.promptText = '';
        applyDisplay();
        toast('A thousand years pass. Season ' + state.season + ' begins at Prompt 0.', 'info');
    }
    renderJournalTab();
    state.turn = { stage: 'roll', done: [] };
    renderNight();
    persist();
    setPageScroll(0);
    playDawn();
    announce('The night is recorded.');
}

function renderNight() {
    var night = el('night');
    if (!night) return;
    var stage = (state.turn && state.turn.stage) || 'roll';
    if (state.currentPrompt < 1) stage = 'roll';
    // The final Prompt is still read, answered and kept; it just asks nothing.
    if (state.gameOver && stage === 'obey') stage = 'write';
    if (state.gameOver && stage === 'gain') stage = 'remember';
    night.setAttribute('data-stage', stage);
    night.classList.toggle('is-over', !!state.gameOver);
    night.classList.toggle('is-first', state.currentPrompt < 1);
    var compact = isCompact();
    night.classList.toggle('is-compact', compact);
    // The sky ages with the story (candles → lanterns → gaslight → electric).
    var era = TYOV.eraFor(state.currentPrompt);
    night.setAttribute('data-era', era.key);
    setText('eraName', state.currentPrompt > 0 ? era.name : '');

    // beat dots
    var order = TYOV.STAGES, ci = order.indexOf(stage);
    var sp = nightSplit(), hasLoss = sp.loss.length > 0, hasGain = sp.gain.length > 0;
    night.classList.toggle('no-loss', !hasLoss);
    night.classList.toggle('no-gain', !hasGain);
    var lis = night.querySelectorAll('.beats li');
    for (var i = 0; i < lis.length; i++) {
        var b = lis[i].getAttribute('data-beat'), bi = order.indexOf(b);
        var skip = (b === 'obey' && !hasLoss) || (b === 'gain' && !hasGain);
        lis[i].className = (bi < ci ? 'done' : bi === ci ? 'now' : '') + (skip ? ' skip' : '');
        lis[i].onclick = (bi < ci && b !== 'roll') ? gotoBeat.bind(null, b) : null;
    }

    var art = el('gameOverArt');
    if (art) art.toggleAttribute('hidden', !state.gameOver);
    var endA = el('endActions');
    if (endA) endA.hidden = !state.gameOver;
    var rw = el('btnRewriteEnd'), art = heldArtifact();
    if (rw) {
        rw.hidden = !(state.gameOver && art);
        if (art) rw.textContent = (state.rewrittenEnding || '').trim() ? 'Change your rewritten ending' : 'Rewrite the ending (you hold ' + (art.text || 'the artifact') + ')';
    }
    var ab = el('altBtn');
    if (ab) {
        var al = altLabel(state.currentPrompt, state.promptVisits[state.currentPrompt] || 1);
        ab.hidden = state.currentPrompt < 1 || !altLists();
        ab.textContent = (state.currentPrompt >= 72 ? 'Choose another ending' : 'Choose an alternative Prompt') + (al ? ' · now ' + al : '');
    }
    var rb = el('btnRoll');
    if (rb) {
        rb.hidden = !!state.gameOver;
        rb.classList.toggle('is-inviting', state.currentPrompt === 0 && !state.gameOver);
    }
    renderNightCandle();
    renderRollRule();
    var all = compact && stage !== 'roll';
    if (all || stage === 'obey' || stage === 'gain') renderStepCards();
    if (all || stage === 'write') renderPeek();
    if (all || stage === 'gain') setText('gainQuote', val('promptJournal').trim() || 'You haven’t written anything tonight.');
    var wn = el('writeNext');
    if (wn) wn.textContent = hasGain ? 'Next →' : 'Keep it →';
    if (all || stage === 'remember') renderKeep();
    renderTour(all ? '' : stage);
    syncNudges();
    updateCoachLine();
}

// The altar candle burns down as the story moves through the 80 Prompts.
function renderNightCandle() {
    var svg = el('nightCandle');
    if (!svg) return;
    var p = Math.max(0, Math.min(80, state.currentPrompt));
    var left = state.gameOver ? 0.06 : Math.max(0.12, 1 - p / 80);
    var h = Math.round(96 * left), top = 128 - h;
    var flame = state.gameOver ? '<path class="smoke" d="M30 ' + (top - 6) + 'c-6-8 6-14 0-22c-5-7 4-12 1-19"/>'
        : '<g class="flame"><path class="flame-outer" d="M30 ' + (top - 34) + 'c8 10 11 16 11 21a11 11 0 0 1-22 0c0-5 3-11 11-21Z"/>' +
          '<path class="flame-inner" d="M30 ' + (top - 22) + 'c3.5 4.5 5 7.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-5.5 5-10Z"/></g>';
    svg.innerHTML = '<defs><radialGradient id="glow" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#f0a83a" stop-opacity=".35"/><stop offset="1" stop-color="#f0a83a" stop-opacity="0"/></radialGradient></defs>' +
        (state.gameOver ? '' : '<circle cx="30" cy="' + (top - 12) + '" r="30" fill="url(#glow)"/>') + flame +
        '<line class="wick" x1="30" y1="' + (top - 4) + '" x2="30" y2="' + (top + 2) + '"/>' +
        '<path class="wax" d="M18 ' + top + 'h24v' + h + 'H18z"/>' +
        '<path class="drip" d="M23 ' + top + 'v9a2.2 2.2 0 0 0 4.4 0V' + top + '"/>' +
        '<path class="dish" d="M6 128h48l-5 8H11Z"/><path class="dish" d="M22 136h16v4H22z"/>';
}

// --- Beat 3: the Prompt's instructions as cards ----------------------------
var STEP_CARDS = {
    check:        { icon: 'i-check',       title: 'Check a Skill',          run: 'promptCheckSkill()',        picker: true },
    loseSkill:    { icon: 'i-skill',       title: 'Lose a Skill',           run: 'promptLoseSkill()',         picker: true },
    lose:         { icon: 'i-resource',    title: 'Lose or regain a Resource', run: 'promptLoseResource()',   picker: true },
    kill:         { icon: 'i-skull',       title: 'A Character dies (or returns)', run: 'promptKillCharacter()', picker: true },
    allMortals:   { icon: 'i-skull',       title: 'Every mortal dies',      run: 'killAllMortals()' },
    newSkill:     { icon: 'i-skill',       title: 'Gain a Skill',           run: "quickCreate('skills')" },
    newResource:  { icon: 'i-resource',    title: 'Gain a Resource',        run: "quickCreate('resources')" },
    newCharacter: { icon: 'i-person-plus', title: 'Meet a new Character',   run: "quickCreate('characters')" },
    mark:         { icon: 'i-mark',        title: 'Take a Mark',            run: "quickCreate('marks')" },
    loseMark:     { icon: 'i-mark',        title: 'Lose a Mark',            run: 'promptLoseMark()',          picker: true },
    memory:       { icon: 'i-flame',       title: 'Change your Memories',   run: 'promptMemoryOps()',         picker: true },
    toImmortal:   { icon: 'i-character',   title: 'A mortal becomes immortal', run: "showTraitPicker('toimmortal')", picker: true },
    charToResource: { icon: 'i-resource',  title: 'A Character becomes a Resource', run: "showTraitPicker('chartores')", picker: true },
    editMemory:   { icon: 'i-quill',       title: 'Rewrite a Memory',       run: "showTraitPicker('editmem')",  picker: true },
    editTrait:    { icon: 'i-quill',       title: 'Rewrite a trait',        run: "showTraitPicker('edittrait')", picker: true },
    gainSlot:     { icon: 'i-flame',       title: 'Gain a Memory slot',     run: 'gainMemorySlot()' },
    rename:       { icon: 'i-quill',       title: 'Take a new name',        run: 'editName(true)' },
    unaging:      { icon: 'i-hourglass',   title: 'A mortal stops aging',   run: "showTraitPicker('unaging')", picker: true },
    dreamland:    { icon: 'i-moon',        title: 'Abandon this Earth (optional)', run: 'abandonEarth()', picker: true },
    reverseMark:  { icon: 'i-hourglass',   title: 'Time runs backwards while this Mark lasts', run: "showTraitPicker('reversemark')", picker: true },
    gainSlot3:    { icon: 'i-flame',       title: 'Three more permanent Memory slots', run: 'gainMemorySlot(3)' },
    addD6:        { icon: 'i-die',         title: 'Next roll: add the d6',  run: 'setNextRollAdd()' }
};

// Step titles that say how many (alt. ending E: "two mortal Characters, two Resources, and two Skills").
var ALT_TITLES = { endE: { newCharacter: 'Meet two new mortal Characters', newSkill: 'Gain two Skills', newResource: 'Gain two Resources' } };

// Losses go on the Do beat (#stepCards), creations on the Gain beat (#gainCards).
function renderStepCards() {
    var sp = nightSplit();
    fillStepCards('stepCards', sp.loss);
    fillStepCards('gainCards', sp.gain);
}
function fillStepCards(boxId, acts) {
    var box = el(boxId);
    if (!box) return;
    var done = (state.turn && state.turn.done) || [];
    box.innerHTML = acts.map(function (a) {
        var c = STEP_CARDS[a];
        if (!c) return '';
        var isDone = done.indexOf(a) !== -1;
        return '<div class="step-card' + (isDone ? ' is-done' : '') + '">' +
            '<button type="button" class="step-main"' + (c.picker ? ' data-opens-picker' : '') +
                ' onclick="' + c.run + (c.picker ? '' : '; markStep(\'' + a + '\', true)') + '">' +
                '<svg class="ico step-ico" aria-hidden="true"><use href="#' + c.icon + '"/></svg>' +
                '<span class="step-title">' + ((ALT_TITLES[altKey()] || {})[a] || c.title) + '</span></button>' +
            '<button type="button" class="step-tick" aria-pressed="' + isDone + '" aria-label="' + (isDone ? 'Mark not done' : 'Mark done') + '" ' +
                'onclick="markStep(\'' + a + '\', ' + !isDone + ')"><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg></button>' +
            '</div>';
    }).join('');
}

// A pick inside a picker completes the matching step card.
var PICKER_STEP = { skills: 'check', resources: 'lose', characters: 'kill', loseskills: 'loseSkill', losemarks: 'loseMark', memoryops: 'memory',
    toimmortal: 'toImmortal', unaging: 'unaging', chartores: 'charToResource', editmem: 'editMemory', edittrait: 'editTrait', dreamland: 'dreamland', reversemark: 'reverseMark' };
function autoMarkStep(kind) {
    var a = ladderFor && ladderFor.kind === kind ? ladderFor.step : PICKER_STEP[kind];
    if (!a || !state.turn || (state.turn.stage !== 'obey' && state.turn.stage !== 'gain' && !isCompact())) return;
    if (nightActions().indexOf(a) !== -1 && state.turn.done.indexOf(a) === -1) markStep(a, true);
}

function markStep(action, isDone) {
    state.turn = state.turn || { stage: 'obey', done: [] };
    var d = state.turn.done.filter(function (x) { return x !== action; });
    if (isDone) { d.push(action); cue('tick'); }
    state.turn.done = d;
    if (state.turn.stage === 'obey' || state.turn.stage === 'gain' || isCompact()) renderStepCards();
    persist();
}

// --- Beat 4: write — keep the Prompt one tap away --------------------------
function renderPeek() {
    var p = state.currentPrompt, v = state.promptVisits[p] || 1;
    setText('peekLabel', 'Prompt ' + p + getTier(Math.min(v, 3)));
    setText('peekText', state.display.promptText || '');
    autoGrow(el('promptJournal'));
}
function togglePeekVampire() {
    var r = el('playRecap');
    if (r) r.open = !r.open;
}

// --- Beat 5: keep — choose the Memory -------------------------------------
function renderKeep() {
    var text = val('promptJournal').trim();
    var q = el('keepQuote');
    if (q) q.textContent = text || 'You haven’t written anything tonight.';
    var shelf = el('keepShelf');
    if (!shelf) return;
    if (!text) {
        // A no-Experience Prompt (24b, 37a, 43b, 54b, alt. 46b) can end without words.
        var nf = curFlags().noExperience;
        shelf.innerHTML = '<button class="btn-strike" onclick="setStage(\'write\')">← Write something first</button>' +
            (nf ? '<button class="btn-strike" onclick="finishNight()">This Prompt says: no Experience — end the night</button>' : '');
        setText('keepNote', nf ? 'This Prompt creates no Experience.' : '');
        return;
    }
    var mems = state.memories.filter(function (m) { return !m.lost; });
    var atCap = activeMemoryCount() >= state.maxMemories;
    var anyRoom = mems.some(function (m) {
        return m.experiences.filter(function (x) { return x.trim(); }).length < memExpCap(m);
    });
    var showRoom = atCap && (keepRoomMode || !anyRoom);
    var html = mems.map(function (m) {
        var filled = m.experiences.filter(function (x) { return x.trim(); }).length;
        var full = filled >= memExpCap(m);
        var extra = '';
        if (showRoom) {
            extra = '<div class="vessel-acts">' +
                (state.diary.length < state.maxDiary ? '<button class="mini" onclick="keepMakeRoom(\'' + m.id + '\',\'diary\')">To Diary</button>' : '') +
                (m.memState === 'starred' ? '' : '<button class="mini danger" onclick="keepMakeRoom(\'' + m.id + '\',\'forget\')">Forget</button>') +
                '</div>';
        }
        return vesselHtml(m, 'memories', full ? '' : 'keepIn(\'' + m.id + '\')', full ? ' is-full' : ' is-open', extra);
    }).join('');
    html += atCap
        ? '<div class="vessel-wrap"><button class="vessel vessel-new is-closed" onclick="keepRoomMode = !keepRoomMode; renderKeep()"><span class="v-theme">New Memory</span><span class="v-line">' +
            (showRoom ? 'Choose one to let go.' : 'All ' + state.maxMemories + ' places are taken — make room…') + '</span></button></div>'
        : '<div class="vessel-wrap"><button class="vessel vessel-new" onclick="keepInNew()"><span class="v-plus">+</span><span class="v-theme">New Memory</span></button></div>';
    // Rules: every answer becomes an Experience. Only if no legal place
    // exists at all (every slot lost) does the night end without one.
    var canKeep = !atCap || anyRoom || mems.some(function (m) {
        return m.memState !== 'starred' || state.diary.length < state.maxDiary;
    });
    if (!canKeep) html += '<button class="link-btn" onclick="finishNight()">No Memory can hold it — end the night</button>';
    var flags = curFlags();
    // 43c: "Write this forgotten Experience into your Memory or directly into a Diary."
    if (flags.diaryKeep && state.diary.length < state.maxDiary && diaryUsable()) {
        html += '<div class="vessel-wrap"><button class="vessel vessel-new" onclick="keepInDiary()"><span class="v-plus">+</span><span class="v-theme">New Diary entry</span></button></div>';
    }
    // 24b, 37a, 43b, 54b: "Do not create an Experience about this."
    if (flags.noExperience) html += '<button class="btn-strike" onclick="finishNight()">This Prompt says: no Experience — end the night</button>';
    // Alt. 134a: an Experience kept forever, outside the Memory limits.
    if (flags.keepForever) html += '<button class="btn-strike" onclick="keepForever()">Keep it forever (Boxed Experience)</button>';
    shelf.innerHTML = html;
    setText('keepNote', flags.noExperience ? 'This Prompt creates no Experience. Your words stay in the Chronicle only.'
        : showRoom ? 'To make room: send a Memory to the Diary, or forget it forever.' : '');
}
var keepRoomMode = false;

function keepIn(id) {
    var text = val('promptJournal').trim();
    var m = findMem('memories', id);
    if (!m || !text) return;
    pushUndo();
    var idx = -1;
    for (var i = 0; i < m.experiences.length; i++) if (!m.experiences[i].trim()) { idx = i; break; }
    if (idx === -1) m.experiences.push(text); else m.experiences[idx] = text;
    renderMemoryList('memories');
    updateMemoryCount();
    toast('Kept in “' + (m.theme || 'Untitled') + '”.', 'info');
    cue('keep');
    finishNight();
}

function keepInNew() {
    var text = val('promptJournal').trim();
    if (!text || activeMemoryCount() >= state.maxMemories) return;
    pushUndo();
    var m = newMemory('', text);
    state.memories.push(m);
    renderMemoryList('memories');
    updateMemoryCount();
    cue('keep');
    finishNight();
    // Name it while it's fresh.
    showTab('character');
    openMemorySheet('memories', m.id);
    toast('A new Memory. Give it a Theme — a few words.', 'info');
}

function diaryUsable() {
    var d = state.resources.filter(function (r) { return r.isDiary; })[0];
    return !d || !d.lost;
}
function keepInDiary() {
    var text = val('promptJournal').trim();
    if (!text || state.diary.length >= state.maxDiary || !diaryUsable()) return;
    pushUndo();
    var m = newMemory('', text);
    state.diary.push(m);
    if (typeof ensureDiaryResource === 'function') ensureDiaryResource();
    renderMemoryList('diary');
    updateDiaryCount();
    cue('keep');
    finishNight();
    showTab('character');
    openMemorySheet('diary', m.id);
    toast('Written into your Diary. Give it a Theme.', 'info');
}

// Make room at the cap: the two legal ways out.
function keepMakeRoom(id, how) {
    var m = findMem('memories', id);
    if (!m) return;
    if (how === 'diary') { migrateToDiary(id); renderKeep(); return; }
    showConfirm({
        title: 'Forget “' + (m.theme || 'this Memory') + '”?',
        message: 'It is struck out forever.',
        confirmLabel: 'Forget it',
        danger: true,
        onConfirm: function () {
            pushUndo();
            m.lost = true;
            markForgotten(m);
            renderMemoryList('memories');
            updateMemoryCount();
            persist();
            renderKeep();
        }
    });
}

// ==========================================
// MENUS, SHEETS, HELP DOTS, WELCOME CARDS
// ==========================================
function toggleMainMenu() {
    var m = el('mainMenu'), b = el('btnMenu');
    if (!m) return;
    var open = m.hidden;
    if (open) { guardTaps(); syncSwitchLabel(); } // a double tap shouldn't open and shut it at once
    m.hidden = !open;
    if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var f = m.querySelector('button:not([disabled])'); if (f) f.focus(); }
}
function closeMainMenu() {
    var m = el('mainMenu'), b = el('btnMenu');
    if (m) m.hidden = true;
    if (b) b.setAttribute('aria-expanded', 'false');
}
document.addEventListener('click', function (e) {
    if (e.target.closest && !e.target.closest('.header-actions')) closeMainMenu();
});

function anySheetOpen() {
    return !!document.querySelector('.sheet:not([hidden])');
}
function openKeeper() {
    var s = el('keeperSheet');
    if (!s) return;
    renderTriggers();
    s.hidden = false;
    document.body.classList.add('sheet-open');
}
function closeKeeper() {
    var s = el('keeperSheet');
    if (s) s.hidden = true;
    if (!anySheetOpen()) document.body.classList.remove('sheet-open');
}
// Tapping the dimmed area around a sheet closes it.
document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.classList || !t.classList.contains('sheet')) return;
    if (t.id === 'keeperSheet') closeKeeper();
    if (t.id === 'editSheet') closeEditSheet();
});

// Explanations stay on the page but collapsed: each .section-help gets a small
// ⓘ beside the heading it explains, and opens on demand.
function initHelpDots() {
    var helps = document.querySelectorAll('.section-help');
    for (var i = 0; i < helps.length; i++) {
        var h = helps[i];
        if (h.classList.contains('is-open') || h.getAttribute('data-dot')) continue;
        h.setAttribute('data-dot', '1');
        var id = 'help-' + i;
        h.id = h.id || id;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'help-dot';
        btn.setAttribute('aria-label', 'What is this?');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', h.id);
        btn.textContent = 'i';
        btn.onclick = (function (p, b) {
            return function () {
                var open = !p.classList.contains('is-open');
                p.classList.toggle('is-open', open);
                b.setAttribute('aria-expanded', open ? 'true' : 'false');
            };
        })(h, btn);
        var prev = h.previousElementSibling;
        var heading = prev && /^(H[1-4]|DIV)$/.test(prev.tagName) ? (prev.querySelector('h2, h3, h4') || prev) : null;
        if (heading && /^H[1-4]$/.test(heading.tagName)) heading.appendChild(btn);
        else h.parentNode.insertBefore(btn, h);
    }
}

// Welcome: swipe (or tap Next) through four cards.
function welcomeIndex() {
    var t = el('welcomeTrack');
    if (!t) return 0;
    return Math.round(t.scrollLeft / Math.max(1, t.clientWidth));
}
function syncWelcomeDots() {
    var i = welcomeIndex();
    var dots = document.querySelectorAll('#welcomeDots span');
    for (var k = 0; k < dots.length; k++) dots[k].classList.toggle('on', k === i);
    var n = el('welcomeNext');
    if (n) n.textContent = i >= dots.length - 1 ? (welcomeAlreadySeen() ? 'Close' : 'Make my vampire') : 'Next';
}
// Quick taps during the smooth scroll would read a stale scrollLeft and land
// on the same card twice, so remember where we're heading.
var welcomeGoal = null, welcomeGoalTimer = null;
function welcomeNext() {
    var t = el('welcomeTrack');
    var count = document.querySelectorAll('#welcomeDots span').length;
    var i = welcomeGoal !== null ? welcomeGoal : welcomeIndex();
    if (i >= count - 1) {
        if (welcomeAlreadySeen()) closeOverlay('welcomeOverlay');
        else dismissWelcome();
        return;
    }
    welcomeGoal = i + 1;
    t.scrollTo({ left: welcomeGoal * t.clientWidth, behavior: 'smooth' });
    clearTimeout(welcomeGoalTimer);
    welcomeGoalTimer = setTimeout(function () { welcomeGoal = null; syncWelcomeDots(); }, 600);
    var n = el('welcomeNext');
    if (n && welcomeGoal >= count - 1) n.textContent = welcomeAlreadySeen() ? 'Close' : 'Make my vampire';
}
// Arrow keys move the welcome cards when the track has focus.
function welcomeKey(e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    var t = el('welcomeTrack');
    var count = document.querySelectorAll('#welcomeDots span').length;
    var i = Math.max(0, Math.min(count - 1, welcomeIndex() + (e.key === 'ArrowRight' ? 1 : -1)));
    t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' });
}
// --- Vampire portrait + rooms ----------------------------------------------
// The Vampire tab opens on one screen: a wax seal, the Memory candles and six
// tiles. A tile opens that group alone ("room"); ← or the Vampire tab returns.
var vRoom = null;
var ROOMS = {
    memories:  { icon: 'i-flame',    label: 'Memories',  acts: ['memory'] },
    diary:     { icon: 'i-diary',    label: 'Diary',     acts: [] },
    skills:    { icon: 'i-skill',    label: 'Skills',    acts: ['check', 'loseSkill', 'newSkill'] },
    resources: { icon: 'i-resource', label: 'Resources', acts: ['lose', 'newResource'] },
    people:    { icon: 'i-people',   label: 'Characters',    acts: ['kill', 'newCharacter', 'allMortals'] },
    marks:     { icon: 'i-mark',     label: 'Marks',     acts: ['mark', 'loseMark'] }
};

function openRoom(name) {
    vRoom = ROOMS[name] ? name : null;
    var home = el('vHome');
    if (home) home.hidden = !!vRoom;
    var rooms = document.querySelectorAll('.v-room');
    for (var i = 0; i < rooms.length; i++) rooms[i].hidden = rooms[i].getAttribute('data-room') !== vRoom;
    if (vRoom) {
        var r = document.querySelector('.v-room[data-room="' + vRoom + '"]');
        autoGrowAll(r);
        if (vRoom === 'people') renderConstellation();
    } else {
        renderPortrait();
    }
    if (state.activeTab === 'character') setPageScroll(0);
}

function renderPortraitSigil() {
    var box = el('vSigil');
    if (!box) return;
    var mono = TYOV.monogram(val('currentName') || state.currentName || '?');
    box.textContent = mono.initials || '?';
}

// Pips under a tile: one per item, hollow when spent/lost.
function pipsHtml(items, spent) {
    if (!items.length) return '<span class="v-pips is-none">none</span>';
    return '<span class="v-pips">' + items.slice(0, 10).map(function (x) {
        return '<i class="' + (spent(x) ? 'off' : 'on') + '"></i>';
    }).join('') + '</span>';
}

function renderPortrait() {
    var tiles = el('vTiles');
    if (!tiles) return;
    renderPortraitSigil();
    var nights = state.journalHistory.length;
    setText('vSub', state.currentPrompt > 0
        ? TYOV.eraFor(state.currentPrompt).name + ' · ' + nights + (nights === 1 ? ' night' : ' nights') + ' remembered'
        : 'Before the first night');
    var asked = (state.currentPrompt > 0 && !state.gameOver) ? curActions() : [];
    var mems = state.memories.filter(function (m) { return !m.lost; });
    var held = mems.filter(function (m) { return m.memState !== 'starred'; }).length;
    var alive = state.characters.filter(function (c) { return !c.lost; });
    var data = {
        memories:  { n: held + '/' + state.maxMemories, pips: '' }, // the candles above already show this
        diary:     { n: state.diary.filter(function (m) { return !m.lost; }).length + '/' + state.maxDiary,
                     pips: pipsHtml(state.diary, function (m) { return m.lost; }) },
        skills:    { n: state.skills.filter(function (x) { return !x.lost && !x.checked; }).length,
                     pips: pipsHtml(state.skills, function (x) { return x.lost || x.checked; }) },
        resources: { n: state.resources.filter(function (x) { return !x.lost; }).length,
                     pips: pipsHtml(state.resources, function (x) { return x.lost; }) },
        people:    { n: alive.length, pips: pipsHtml(state.characters, function (x) { return x.lost; }) },
        marks:     { n: state.marks.filter(function (x) { return !x.lost; }).length,
                     pips: pipsHtml(state.marks, function (x) { return x.lost; }) }
    };
    tiles.innerHTML = Object.keys(ROOMS).map(function (k) {
        var r = ROOMS[k], d = data[k];
        var hot = r.acts.some(function (a) { return asked.indexOf(a) !== -1; });
        return '<button type="button" class="v-tile' + (hot ? ' is-suggested' : '') + '" onclick="openRoom(\'' + k + '\')">' +
            ico(r.icon, 'v-tile-ico') + '<span class="v-tile-n">' + d.n + '</span>' +
            '<span class="v-tile-label">' + r.label + '</span>' + d.pips + '</button>';
    }).join('');
}

// People as a constellation around the vampire: living seals lit, the dead
// dark; immortals in black wax. Tapping a seal opens that Character.
function renderConstellation() {
    var box = el('constellation');
    if (!box) return;
    var people = state.characters;
    if (!people.length) { box.innerHTML = ''; return; }
    var n = people.length, R = 40; // % of the box
    var lines = '', seals = '';
    people.forEach(function (c, i) {
        var a = -Math.PI / 2 + (2 * Math.PI * i) / n;
        var x = 50 + R * Math.cos(a), y = 50 + R * Math.sin(a);
        lines += '<line x1="50" y1="50" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"' + (c.lost ? ' class="is-dead"' : '') + '/>';
        seals += '<button type="button" class="star' + (c.lost ? ' is-dead' : '') + '" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%" ' +
            'onclick="openTraitSheet(\'characters\',\'' + c.id + '\')" aria-label="' + escapeHtml(c.text || 'Unnamed Character') + '">' +
            sigilHtml(c) + '<span class="star-name">' + escapeHtml((c.text || '…').split(',')[0]) + '</span></button>';
    });
    var me = TYOV.monogram(val('currentName') || state.currentName || '?');
    box.innerHTML = '<svg class="const-lines" viewBox="0 0 100 100" preserveAspectRatio="none">' + lines + '</svg>' +
        '<div class="star star-me" style="left:50%;top:50%"><span class="sigil sigil-immortal">' + escapeHtml(me.initials || '?') + '</span></div>' + seals;
}

// --- Compact night: every beat on one page (Settings) ----------------------
function isCompact() { return !!checked('optCompactNight'); }
function setCompactNight() { renderNight(); persist(); }

var keepRefreshTimer = null;
function nightInput(ta) {
    autoGrow(ta);
    updateCoachLine();
    if (!isCompact()) return;
    clearTimeout(keepRefreshTimer);
    keepRefreshTimer = setTimeout(renderKeep, 250);
}

// --- Ambient night: wind + candle crackle, synthesised (no audio files) ----
// Off by default. Browsers only start audio after a user gesture, so a saved
// "on" waits for the first tap. Silent while muted or the page is hidden.
var ambient = null;
function buildAmbient() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    var ctx = new AC();
    var master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    // Brown noise → low-pass, slowly swelling: wind.
    var len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    var wind = ctx.createBufferSource();
    wind.buffer = buf; wind.loop = true;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 420;
    var windGain = ctx.createGain();
    windGain.gain.value = 0.5;
    var lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
    lfo.frequency.value = 0.07; lfoGain.gain.value = 0.3;
    lfo.connect(lfoGain); lfoGain.connect(windGain.gain);
    wind.connect(lp); lp.connect(windGain); windGain.connect(master);
    wind.start(); lfo.start();
    // Short filtered clicks at random intervals: the candle.
    var crackleBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate), c = crackleBuf.getChannelData(0);
    for (var j = 0; j < c.length; j++) c[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / c.length, 4);
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 1800;
    hp.connect(master);
    function crackle() {
        if (!ambient || ambient.ctx !== ctx) return;
        if (ctx.state === 'running') {
            var src = ctx.createBufferSource(), g = ctx.createGain();
            src.buffer = crackleBuf; g.gain.value = 0.05 + Math.random() * 0.15;
            src.connect(g); g.connect(hp); src.start();
        }
        ambient.timer = setTimeout(crackle, 120 + Math.random() * (Math.random() < 0.2 ? 2500 : 700));
    }
    var a = { ctx: ctx, master: master, timer: null };
    ambient = a;
    crackle();
    return a;
}
function ambientWanted() {
    return checked('optAmbient') && !checked('optMuteSound') && !document.hidden;
}
function syncAmbient() {
    var want = ambientWanted();
    if (!want && !ambient) return;
    if (want && !ambient && !buildAmbient()) return;
    var ctx = ambient.ctx, now = ctx.currentTime;
    ambient.master.gain.cancelScheduledValues(now);
    ambient.master.gain.setTargetAtTime(want ? 0.12 : 0, now, 0.6);
    if (want && ctx.state === 'suspended') ctx.resume().catch(function () { /* needs a gesture */ });
    // Once faded out, stop the audio thread to spare the battery.
    if (!want) setTimeout(function () { if (!ambientWanted() && ctx.state === 'running') ctx.suspend(); }, 2500);
}
function setAmbient() { syncAmbient(); persist(); }
document.addEventListener('visibilitychange', function () { if (ambient || ambientWanted()) syncAmbient(); });
document.addEventListener('pointerdown', function () {
    if (ambientWanted() && (!ambient || ambient.ctx.state === 'suspended')) syncAmbient();
}, { passive: true });

// --- Sound cues + vibration --------------------------------------------------
// Tiny synthesised sounds (no files) and short vibrations for the moments that
// matter: check, lose, forget, keep. Sounds follow "Mute sounds"; vibration
// follows "Vibrate on actions" (Android — iOS browsers have no vibration API).
var cueCtx = null, cueLast = {};
var CUE_BUZZ = { roll: [18], tick: [10], check: [14, 40, 14], lose: [40, 50, 40], forget: [70, 40, 90], keep: [12, 30, 12], gain: [10, 20, 10] };

function cueAudio() {
    if (cueCtx) return cueCtx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { cueCtx = new AC(); } catch (e) { cueCtx = null; }
    return cueCtx;
}
function cueTone(ctx, freq, dur, type, vol, freqEnd, delay) {
    var t = ctx.currentTime + (delay || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
}
function cueNoise(ctx, dur, vol, type, f0, f1) {
    var t = ctx.currentTime, n = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = type; f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t);
}
function cue(name) {
    var now = Date.now();
    if (cueLast[name] && now - cueLast[name] < 150) return; // e.g. a Diary losing four Memories at once
    cueLast[name] = now;
    if (checked('optHaptics') && navigator.vibrate && CUE_BUZZ[name]) {
        try { navigator.vibrate(CUE_BUZZ[name]); } catch (e) { /* unsupported */ }
    }
    if (checked('optMuteSound') || name === 'roll') return; // the roll has its own dice sound
    var ctx = cueAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(function () { /* needs a gesture */ });
    try {
        if (name === 'tick') cueTone(ctx, 1200, 0.05, 'sine', 0.04);
        else if (name === 'check') { cueTone(ctx, 660, 0.09, 'triangle', 0.06); cueTone(ctx, 990, 0.14, 'triangle', 0.05, 0, 0.07); }
        else if (name === 'lose') { cueTone(ctx, 180, 0.35, 'sine', 0.14, 70); cueNoise(ctx, 0.12, 0.05, 'lowpass', 600); }
        else if (name === 'forget') { cueNoise(ctx, 0.7, 0.07, 'bandpass', 3000, 400); cueTone(ctx, 220, 0.6, 'sine', 0.04, 110); }
        else if (name === 'keep') { cueTone(ctx, 523, 0.9, 'sine', 0.07); cueTone(ctx, 784, 0.9, 'sine', 0.05, 0, 0.08); cueTone(ctx, 1046, 0.7, 'sine', 0.03, 0, 0.16); }
        else if (name === 'gain') { cueTone(ctx, 587, 0.25, 'triangle', 0.06); cueTone(ctx, 880, 0.3, 'triangle', 0.05, 0, 0.08); }
    } catch (e) { /* audio is decoration */ }
}

// --- Dawn: a brief sunrise once the night is recorded ----------------------
function playDawn() {
    var night = el('night');
    if (!night || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    night.classList.remove('is-dawn');
    void night.offsetWidth; // restart the animation
    night.classList.add('is-dawn');
    setTimeout(function () { night.classList.remove('is-dawn'); }, 2000);
}

// --- First-night walkthrough: one tip per beat, shown once per device ------
var TOUR_TIPS = {
    roll: 'Each night starts with a roll. The dice move you through 80 Prompts, the story of your vampire.',
    reveal: 'This is tonight’s Prompt: what happens to your vampire. a, b, c means your first, second or third visit.',
    obey: 'First, what the Prompt takes from your vampire. Tap each card to make the change; it ticks when done.',
    gain: 'Now name what you gained, drawing on what you just wrote.',
    write: 'Now answer the Prompt in a sentence or two, as your vampire. There are no wrong answers.',
    remember: 'Your answer becomes an Experience inside a Memory. You can hold only five Memories. Forgetting is the heart of the game.'
};
function tourSeen() {
    try { return JSON.parse(localStorage.getItem('tyov_tour_seen') || '[]') || []; } catch (e) { return []; }
}
function renderTour(stage) {
    var tip = el('tourTip');
    if (!tip) return;
    var show = stage && TOUR_TIPS[stage] && !state.gameOver && tourSeen().indexOf(stage) === -1 &&
        (stage !== 'roll' || state.currentPrompt === 0);
    tip.hidden = !show;
    if (show) { setText('tourText', TOUR_TIPS[stage]); tip.setAttribute('data-for', stage); }
    var coach = el('coachLine');
    if (coach) coach.hidden = !!show;
}
function dismissTour() {
    var tip = el('tourTip');
    var stage = tip && tip.getAttribute('data-for');
    if (!stage) return;
    guardTaps(); // the controls below slide up into the tip's place
    var seen = tourSeen();
    if (seen.indexOf(stage) === -1) seen.push(stage);
    try { localStorage.setItem('tyov_tour_seen', JSON.stringify(seen)); } catch (e) { /* private mode */ }
    tip.hidden = true;
    var coach = el('coachLine');
    if (coach) coach.hidden = false;
}
function replayTour() {
    try { localStorage.removeItem('tyov_tour_seen'); } catch (e) { /* private mode */ }
    showTab('play');
    renderNight();
    toast('The tips will show again on each step.', 'info');
}

// --- Swipe between beats (phones). Rolling and keeping stay deliberate taps.
function initNightSwipe() {
    var night = el('night');
    if (!night) return;
    var x0 = null, y0 = 0;
    night.addEventListener('touchstart', function (e) {
        var t = e.target;
        if (e.touches.length !== 1 || isCompact() || anySheetOpen() ||
            (t.closest && t.closest('textarea, input, select, .trait-picker, .shelf'))) { x0 = null; return; }
        x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    night.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        x0 = null;
        if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) return;
        var stage = state.turn ? state.turn.stage : 'roll';
        if (stage === 'roll') return;
        if (dx < 0) {
            if (stage !== 'remember') nextBeat(); // Keep needs a chosen Memory
        } else {
            var sp = nightSplit();
            var prev = TYOV.prevStage(stage, sp.loss.length > 0, sp.gain.length > 0);
            if (prev !== stage) gotoBeat(prev);
        }
    }, { passive: true });
}

document.addEventListener('DOMContentLoaded', function () {
    var t = el('welcomeTrack');
    if (t) t.addEventListener('scroll', function () { syncWelcomeDots(); }, { passive: true });
    initHelpDots();
    initNightSwipe();
});

window.addEventListener('load', function () {
    loadGame();
    initServiceWorker();
});
