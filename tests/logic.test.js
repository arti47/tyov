'use strict';

const test = require('node:test');
const assert = require('node:assert');
const {
    escapeHtml, getTier, getPromptText, parseMarkdown, rollDice, resolveTraitAction, ladderApplies, rollMeaning, pickSuggestions, fillTemplate, traitForms,
    genId, defaultState, normMem, normalizeState, SAVE_VERSION
} = require('../logic.js');

test('escapeHtml neutralises HTML metacharacters', () => {
    assert.strictEqual(
        escapeHtml('<img src=x onerror="alert(1)">'),
        '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'
    );
    assert.strictEqual(escapeHtml(`a & b ' c`), 'a &amp; b &#39; c');
    assert.strictEqual(escapeHtml(null), '');
    assert.strictEqual(escapeHtml(undefined), '');
});

test('getTier maps visit count to a/b/c', () => {
    assert.strictEqual(getTier(1), 'a');
    assert.strictEqual(getTier(2), 'b');
    assert.strictEqual(getTier(3), 'c');
    assert.strictEqual(getTier(4), 'c');
    assert.strictEqual(getTier(0), 'a');
});

test('getPromptText resolves tiers and edge cases', () => {
    const db = { 5: { a: 'first', b: 'second', c: 'third' } };
    assert.strictEqual(getPromptText(db, 5, 1), 'first');
    assert.strictEqual(getPromptText(db, 5, 2), 'second');
    assert.strictEqual(getPromptText(db, 5, 3), 'third');
    assert.match(getPromptText(db, 5, 4), /completed all entries/);
    assert.match(getPromptText(db, 99, 1), /not found/);
});

test('parseMarkdown escapes before formatting (no XSS)', () => {
    assert.strictEqual(parseMarkdown('**bold** *italic*'), '<b>bold</b> <i>italic</i>');
    assert.strictEqual(parseMarkdown('<script>'), '&lt;script&gt;');
    assert.strictEqual(parseMarkdown('a\nb'), 'a<br>b');
    assert.strictEqual(parseMarkdown(''), '');
});

test('rollDice is deterministic with an injected RNG (standard)', () => {
    // d10_1 then d6.  0.95 -> 10,  0.0 -> 1.
    const seq = [0.95, 0.0];
    let i = 0;
    const rng = () => seq[i++];
    const r = rollDice({}, rng);
    assert.strictEqual(r.d10_1, 10);
    assert.strictEqual(r.d6, 1);
    assert.strictEqual(r.diff, 9); // d10 - d6
    assert.strictEqual(r.multi, false);
});

test('rollDice reverse-time subtracts the other way', () => {
    const seq = [0.95, 0.0]; // d10_1=10, d6=1
    let i = 0;
    const r = rollDice({ reverse: true }, () => seq[i++]);
    assert.strictEqual(r.diff, -9); // d6 - d10
    assert.strictEqual(r.reverse, true);
});

test('rollDice multiplayer rolls two d10s', () => {
    const seq = [0.0, 0.0, 0.0]; // d10_1=1, d10_2=1, d6=1
    let i = 0;
    const r = rollDice({ multi: true }, () => seq[i++]);
    assert.strictEqual(r.d10_1, 1);
    assert.strictEqual(r.d10_2, 1);
    assert.strictEqual(r.d6, 1);
    assert.strictEqual(r.diff, 1); // (1+1) - 1
});

test('rollDice stays within die bounds across many rolls', () => {
    for (let n = 0; n < 1000; n++) {
        const r = rollDice({ multi: true });
        assert.ok(r.d10_1 >= 1 && r.d10_1 <= 10);
        assert.ok(r.d10_2 >= 1 && r.d10_2 <= 10);
        assert.ok(r.d6 >= 1 && r.d6 <= 6);
    }
});

test('resolveTraitAction: check a Skill uses the substitution ladder', () => {
    assert.strictEqual(resolveTraitAction('check', 2, 3).result, 'check');
    assert.strictEqual(resolveTraitAction('check', 0, 3).result, 'substitute-lose');
    assert.strictEqual(resolveTraitAction('check', 0, 0).result, 'gameover');
});

test('resolveTraitAction: lose a Resource uses the substitution ladder', () => {
    assert.strictEqual(resolveTraitAction('lose', 2, 3).result, 'lose');
    assert.strictEqual(resolveTraitAction('lose', 2, 0).result, 'substitute-check');
    assert.strictEqual(resolveTraitAction('lose', 0, 0).result, 'gameover');
});

test('resolveTraitAction: missing/zero counts default to game over', () => {
    assert.strictEqual(resolveTraitAction('check').result, 'gameover');
    assert.strictEqual(resolveTraitAction('lose').result, 'gameover');
    // Every branch carries a human-readable message.
    ['check', 'lose'].forEach((a) => {
        assert.ok(resolveTraitAction(a, 1, 1).message.length > 0);
    });
});

test('rollMeaning maps a d100 roll to the 1-indexed table word', () => {
    const table = Array.from({ length: 100 }, (_, i) => 'w' + (i + 1));
    assert.deepStrictEqual(rollMeaning(table, () => 0), { roll: 1, word: 'w1' });      // 0 → 1
    assert.deepStrictEqual(rollMeaning(table, () => 0.999), { roll: 100, word: 'w100' }); // → 100
    assert.deepStrictEqual(rollMeaning(table, () => 0.26), { roll: 27, word: 'w27' });  // 0.26→27
});

test('rollMeaning stays in [1,100] and never returns undefined word', () => {
    const table = Array.from({ length: 100 }, (_, i) => 'w' + (i + 1));
    for (let n = 0; n < 1000; n++) {
        const r = rollMeaning(table);
        assert.ok(r.roll >= 1 && r.roll <= 100);
        assert.ok(typeof r.word === 'string' && r.word.length > 0);
    }
});

test('genId produces unique-ish non-empty ids', () => {
    const a = genId(), b = genId();
    assert.ok(a.length > 3 && b.length > 3);
    assert.notStrictEqual(a, b);
});

test('defaultState is a complete empty v2 state', () => {
    const s = defaultState();
    assert.strictEqual(s.version, SAVE_VERSION);
    assert.strictEqual(s.maxMemories, 5);
    assert.strictEqual(s.maxDiary, 4);
    assert.deepStrictEqual(s.skills, []);
    assert.deepStrictEqual(s.memories, []);
    assert.strictEqual(s.gameOver, false);
    assert.ok(s.display && typeof s.display.promptText === 'string');
});

test('normMem compacts experiences (>=1, trailing empties trimmed)', () => {
    assert.deepStrictEqual(normMem({ experiences: ['a', '', ''] }).experiences, ['a']);
    assert.deepStrictEqual(normMem({ experiences: ['', '', ''] }).experiences, ['']);
    assert.deepStrictEqual(normMem({ experiences: ['a', '', 'b'] }).experiences, ['a', '', 'b']);
    assert.deepStrictEqual(normMem({}).experiences, ['']);
    const m = normMem({ theme: 'T', memState: 'hazy', lost: 1 });
    assert.strictEqual(m.theme, 'T');
    assert.strictEqual(m.memState, 'hazy');
    assert.strictEqual(m.lost, true);
    assert.ok(m.id);
});

test('normalizeState fills defaults and coerces types', () => {
    const s = normalizeState({});
    assert.strictEqual(s.version, SAVE_VERSION);
    assert.deepStrictEqual(s.skills, []);
    assert.ok(Array.isArray(s.characters) && Array.isArray(s.diary));
    assert.ok(s.display.promptResult);
});

test('normalizeState forces version and repairs entities', () => {
    const s = normalizeState({
        version: 99,
        skills: [{ text: 'Swordplay' }],
        resources: [{ text: 'Diary', isDiary: true }, { text: 'Coin' }],
        characters: [{ text: 'Bad', type: 'Wraith' }, { text: 'Sire', type: 'Immortal' }],
        memories: [{ theme: 'M', experiences: ['x', '', ''] }]
    });
    assert.strictEqual(s.version, SAVE_VERSION);          // forced to current
    assert.strictEqual(s.skills[0].checked, false);        // defaulted
    assert.ok(s.skills[0].id);                             // id minted
    assert.strictEqual(s.resources[0].isDiary, true);      // Diary flag preserved
    assert.strictEqual(s.resources[1].isDiary, undefined); // not added elsewhere
    assert.strictEqual(s.characters[0].type, 'Mortal');    // unknown type clamped
    assert.strictEqual(s.characters[1].type, 'Immortal');  // valid type kept
    assert.deepStrictEqual(s.memories[0].experiences, ['x']); // compacted
});

test('pickSuggestions returns n distinct entries from the pool', () => {
    const pool = ['a', 'b', 'c', 'd', 'e'];
    const picks = pickSuggestions(pool, 3, () => 0);   // always index 0 → splice walks the list
    assert.deepStrictEqual(picks, ['a', 'b', 'c']);
    const rnd = pickSuggestions(pool, 3);
    assert.strictEqual(rnd.length, 3);
    assert.strictEqual(new Set(rnd).size, 3);           // no repeats
    rnd.forEach((x) => assert.ok(pool.includes(x)));
});

test('pickSuggestions clamps to the pool size and tolerates empty input', () => {
    assert.strictEqual(pickSuggestions(['a', 'b'], 5).length, 2);
    assert.deepStrictEqual(pickSuggestions([], 3), []);
    assert.deepStrictEqual(pickSuggestions(undefined, 3), []);
    assert.deepStrictEqual(pickSuggestions(['a'], 1, () => 0.999), ['a']); // rng edge clamp
});

test('fillTemplate uses short/name forms and reuses one pick per token kind', () => {
    const traits = {
        skills: [{ text: 'Reading Latin', short: 'reading Latin' }],
        resources: [{ text: 'A hawk and its jesses', short: 'the hawk' }],
        characters: [{ text: 'Old Hallam, my master smith', name: 'Old Hallam' }]
    };
    assert.strictEqual(
        fillTemplate('{Character} teaches me {skill}; {character} keeps {resource}.', traits, () => 0),
        'Old Hallam teaches me reading Latin; Old Hallam keeps the hawk.');
});

test('fillTemplate derives forms for plain player-typed strings', () => {
    const traits = {
        skills: ['Beekeeping'],
        resources: ['A vineyard on the hillside'],
        characters: ['Rosa, the innkeeper']
    };
    // appositive dropped, leading article lower-cased, plain skill lower-cased
    assert.strictEqual(
        fillTemplate('{Character} guards {resource} while I practise {skill}.', traits, () => 0),
        'Rosa guards a vineyard on the hillside while I practise beekeeping.');
});

test('fillTemplate keeps the sire separate and picks a distinct second character', () => {
    const traits = {
        characters: ['Eliza, my sister', 'Bertrand, the tax collector'],
        sire: ['Alise of the Loire, an ancient immortal']
    };
    assert.strictEqual(
        fillTemplate('{Sire} takes me; {character} and {character2} mourn.', traits, () => 0),
        'Alise of the Loire takes me; Eliza and Bertrand mourn.');
    // sire is NOT drawn from the character list
    assert.strictEqual(fillTemplate('{sire}', { characters: ['Eliza'] }, () => 0),
        'the one who turned me');
});

test('fillTemplate falls back when a trait list is empty or blank', () => {
    const out = fillTemplate('{character} and my {skill}', { skills: ['   '], characters: [] });
    assert.strictEqual(out, 'someone I loved and my my old trade');
    assert.strictEqual(fillTemplate('', {}), '');
    assert.strictEqual(fillTemplate('no tokens here', {}), 'no tokens here');
});

test('traitForms normalises tagged entries and plain strings', () => {
    assert.deepStrictEqual(
        traitForms({ text: 'A hawk and its jesses', short: 'the hawk' }, 'resource'),
        { full: 'A hawk and its jesses', short: 'the hawk', name: 'A hawk and its jesses' });
    const plain = traitForms('Old Hallam, my master smith', 'character');
    assert.strictEqual(plain.name, 'Old Hallam');
    assert.strictEqual(plain.short, 'Old Hallam');
    assert.strictEqual(traitForms('', 'skill'), null);
    assert.strictEqual(traitForms(null, 'skill'), null);
});

test('candleStates lights occupied slots, skips starred/lost, marks lost slots', () => {
    const { candleStates } = require('../logic.js');
    const mems = [
        { memState: 'normal' }, { memState: 'starred' }, { memState: 'normal', lost: true },
        { memState: 'hazy' }
    ];
    assert.deepStrictEqual(candleStates(mems, 5), ['lit', 'lit', 'unlit', 'unlit', 'unlit']);
    assert.deepStrictEqual(candleStates(mems, 3), ['lit', 'lit', 'unlit', 'lost', 'lost']);
    assert.deepStrictEqual(candleStates([], 0), ['lost', 'lost', 'lost', 'lost', 'lost']);
});

test('trackMarks lists visited prompts in order and flags the current one', () => {
    const { trackMarks } = require('../logic.js');
    assert.deepStrictEqual(trackMarks({ 12: 2, 3: 1, 99: 1, 7: 0 }, 12), [
        { n: 3, visits: 1, current: false },
        { n: 12, visits: 2, current: true }
    ]);
    assert.deepStrictEqual(trackMarks(null, 0), []);
});

test('monogram takes two initials from the bare name and a stable hue', () => {
    const { monogram } = require('../logic.js');
    assert.strictEqual(monogram('Old Hallam, my master smith').initials, 'OH');
    assert.strictEqual(monogram('Eliza, my sister').initials, 'E');
    assert.strictEqual(monogram('Ase of Bjornfjord').initials, 'AO');
    assert.strictEqual(monogram('').initials, '?');
    const a = monogram('Rosa, the innkeeper');
    assert.strictEqual(a.hue, monogram('Rosa, the innkeeper').hue);
    assert.ok(a.hue >= 0 && a.hue < 360);
});

test('promptActions maps rulebook phrasing to the bookkeeping it asks for', () => {
    const { promptActions } = require('../logic.js');
    const has = (t, k) => promptActions(t).includes(k);
    assert.ok(has('Kill a mortal Character. Create a mortal if none are available. Take the skill Bloodthirsty.', 'kill'));
    assert.ok(has('Take the skill Bloodthirsty.', 'newSkill'));
    assert.ok(has('Create a Resource which represents their assistance.', 'newResource'));
    assert.ok(has('Create a new mortal Character.', 'newCharacter'));
    assert.ok(has('A century passes. Strikeout a Memory. Strikeout all mortal Characters.', 'allMortals'));
    assert.ok(has('A century passes. Strikeout a Memory.', 'memory'));
    assert.ok(has('Check three Skills to regain the Resource, or check one Skill.', 'check'));
    assert.ok(has('Check three Skills to regain the Resource.', 'lose'));       // regain -> restore picker
    assert.ok(has('Uncheck a Skill.', 'check'));
    assert.ok(has('Lose a checked Skill.', 'loseSkill'));
    assert.ok(has('You may lose one checked or unchecked Skill.', 'loseSkill'));
    assert.ok(has('Gain a Mark.', 'mark'));
    assert.ok(has('You may remove a Mark.', 'loseMark'));
    assert.ok(has('Throw away your oldest or most precious Resource.', 'lose'));
    assert.ok(has('Bring back the most recently struck out mortal Character.', 'kill'));
    assert.ok(has('A Character is killed.', 'kill'));
    assert.ok(has('Lose your oldest and newest Memories. Throw away your Diary.', 'memory'));
    assert.ok(has('Throw away your Diary.', 'lose'));                          // the Diary is a Resource
    // no false alarms on plain narrative
    assert.deepStrictEqual(promptActions('Who are they? Why are they drawn to you?'), []);
    assert.ok(!has('Lose a Resource.', 'loseSkill'));
    assert.deepStrictEqual(promptActions(''), []);
});

test('turn stages: order, skipping "obey" when the Prompt asks for nothing', () => {
    const { nextStage, prevStage, STAGES } = require('../logic.js');
    assert.deepStrictEqual(STAGES, ['roll', 'reveal', 'obey', 'write', 'gain', 'remember']);
    assert.strictEqual(nextStage('roll', true, true), 'reveal');
    assert.strictEqual(nextStage('reveal', true, false), 'obey');
    assert.strictEqual(nextStage('reveal', false, true), 'write');
    assert.strictEqual(nextStage('obey', true, false), 'write');
    assert.strictEqual(nextStage('write', false, false), 'remember');
    assert.strictEqual(nextStage('write', false, true), 'gain');
    assert.strictEqual(nextStage('gain', false, true), 'remember');
    assert.strictEqual(nextStage('remember', false, false), 'roll');
    assert.strictEqual(prevStage('write', false, false), 'reveal');
    assert.strictEqual(prevStage('write', true, false), 'obey');
    assert.strictEqual(prevStage('remember', false, true), 'gain');
    assert.strictEqual(prevStage('remember', false, false), 'write');
    assert.strictEqual(prevStage('gain', true, true), 'write');
    assert.strictEqual(prevStage('reveal', true, true), 'reveal');
});

test('splitActions: losses before writing, creations after', () => {
    const { splitActions, promptActions } = require('../logic.js');
    assert.deepStrictEqual(splitActions(['check', 'newSkill', 'kill', 'mark', 'memory']),
        { loss: ['check', 'kill', 'memory'], gain: ['newSkill', 'mark'] });
    assert.deepStrictEqual(splitActions(undefined), { loss: [], gain: [] });
    const a = splitActions(promptActions('Lose a Resource. Create a Skill that reflects this.'));
    assert.ok(a.loss.includes('lose') && a.gain.includes('newSkill'));
});

test('normTurn repairs saved turns (and pre-ritual saves)', () => {
    const { normTurn, normalizeState } = require('../logic.js');
    assert.deepStrictEqual(normTurn(undefined, 0), { stage: 'roll', done: [] });
    assert.deepStrictEqual(normTurn(undefined, 12), { stage: 'reveal', done: [] });
    assert.deepStrictEqual(normTurn({ stage: 'write', done: ['kill', 3] }, 12), { stage: 'write', done: ['kill'] });
    assert.deepStrictEqual(normTurn({ stage: 'bogus' }, 5), { stage: 'reveal', done: [] });
    assert.deepStrictEqual(normTurn({ stage: 'write' }, 0), { stage: 'roll', done: [] });
    assert.deepStrictEqual(normalizeState({ currentPrompt: 7 }).turn, { stage: 'reveal', done: [] });
});

test('promptActions: conditional "create a mortal" folds into the kill step', () => {
    const { promptActions } = require('../logic.js');
    const p1 = promptActions('Kill a mortal Character. Create a mortal if none are available. Take the skill Bloodthirsty.');
    assert.ok(p1.includes('kill') && p1.includes('newSkill') && !p1.includes('newCharacter'));
    const p5 = promptActions('Kill a Character. Check a Skill. If you have no living Characters, kill no one, and create a beloved mortal Character who you have betrayed.');
    assert.ok(p5.includes('kill') && p5.includes('check') && !p5.includes('newCharacter'));
    // No kill to fall back on: the creation stays (3a).
    const p3 = promptActions('Create a Resource which represents their assistance. Create a mortal Character if none are available.');
    assert.ok(p3.includes('newCharacter') && p3.includes('newResource'));
    // An unconditional creation alongside a kill stays too.
    assert.ok(promptActions('Kill a Character. Create a new mortal Character who saw it.').includes('newCharacter'));
});

test('promptVignette picks a picture from the story, not the bookkeeping', () => {
    const { promptVignette } = require('../logic.js');
    assert.strictEqual(promptVignette('You develop a system for feeding. What is it? Create a Skill that reflects this.'), 'blood');
    // "Kill a Character." is bookkeeping; the story is about hiding.
    assert.strictEqual(promptVignette('Horrified at your new nature, you withdraw from society. Kill a Character.'), 'city');
    assert.strictEqual(promptVignette('A ship carries you across the sea.'), 'sea');
    assert.strictEqual(promptVignette('A great fire sweeps the quarter.'), 'fire');
    assert.strictEqual(promptVignette('Your lover dies in your arms.'), 'grave');
    assert.strictEqual(promptVignette('Check a Skill.'), 'moon');
    assert.strictEqual(promptVignette(''), 'moon');
});

test('promptVignette covers every Prompt with a known picture', () => {
    const { promptVignette } = require('../logic.js');
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'data.js'), 'utf8');
    const db = new Function(src.replace(/\bconst /g, 'var ') + ';return promptDB;')();
    const known = ['sea', 'fire', 'church', 'crown', 'coin', 'book', 'city', 'road', 'blood', 'grave', 'eye', 'mirror', 'bat', 'person', 'moon'];
    const seen = new Set();
    for (const k of Object.keys(db)) for (const tier of ['a', 'b', 'c']) {
        if (!db[k][tier]) continue;
        const v = promptVignette(db[k][tier]);
        assert.ok(known.includes(v), k + tier + ' -> ' + v);
        seen.add(v);
    }
    assert.ok(seen.size >= 8, 'variety: ' + [...seen].join(','));
});

test('eraFor: four eras across the Prompt book', () => {
    const { eraFor } = require('../logic.js');
    assert.strictEqual(eraFor(0).key, 'candle');
    assert.strictEqual(eraFor(20).key, 'candle');
    assert.strictEqual(eraFor(21).key, 'lantern');
    assert.strictEqual(eraFor(41).key, 'gas');
    assert.strictEqual(eraFor(61).key, 'electric');
    assert.strictEqual(eraFor(80).key, 'electric');
    assert.strictEqual(eraFor(999).index, 3);
    assert.strictEqual(eraFor('x').index, 0);
});

// ---- So You've Met a Thousand Year Old Vampire ----
test('SYMA: Change rules are read from an option', () => {
    const { symaParseChanges } = require('../logic.js');
    assert.deepStrictEqual(symaParseChanges('Take a Skull. Check the Coffin. Change a Life into a Betrayal or a Secret.'),
        [{ from: ['life'], to: ['betrayal', 'secret'] }]);
    assert.deepStrictEqual(symaParseChanges('Change any Experience to a Secret or Trust.'), [{ from: 'any', to: ['secret', 'trust'] }]);
    // The book's "Change a Trust or Betrayal a Life" (no "into"): last type is the target.
    assert.deepStrictEqual(symaParseChanges('Change a Trust or Betrayal a Life.'), [{ from: ['trust', 'betrayal'], to: ['life'] }]);
    // 29b's "Truth" is the book's slip for Trust.
    assert.deepStrictEqual(symaParseChanges('Change a Truth or a Secret into a Strength. Take a Skull.'), [{ from: ['trust', 'secret'], to: ['strength'] }]);
    assert.deepStrictEqual(symaParseChanges('Change a Betrayal or Strength into any Experience.'), [{ from: ['betrayal', 'strength'], to: 'any' }]);
    assert.deepStrictEqual(symaParseChanges('Begin a New Arc with a Trust or a Secret describing it.'), [{ newArc: true, from: null, to: ['trust', 'secret'] }]);
    // Narrative "change" is not an instruction.
    assert.deepStrictEqual(symaParseChanges('Things change dramatically. Power structures are inverted.'), []);
});

test('SYMA: effects (Skulls, Coffin, Relationships, endings)', () => {
    const { symaEffects } = require('../logic.js');
    const e = symaEffects('Take a Skull and add two Skulls to each Relationship. Check the Coffin.');
    assert.strictEqual(e.skulls, 1);
    assert.strictEqual(e.coffin, true);
    assert.deepStrictEqual(e.relSkulls, [{ n: 2, each: true }]);
    assert.deepStrictEqual(symaEffects('Give that Relationship five Skulls.').relSkulls, [{ n: 5, each: false }]);
    assert.deepStrictEqual(symaEffects('Subtract one Skull from the Relationship.').relSkulls, [{ n: -1, each: false }]);
    assert.strictEqual(symaEffects('Take three Skulls. Check the Coffin. If you survive, remove two Skulls.').removeSkulls, 2);
    assert.deepStrictEqual(symaEffects('Create a Mundane or Unusual Relationship.').createRel, ['mundane', 'unusual']);
    const end = symaEffects('End the game, or treat this like a Prompt and roll again. You may, if you like, return to Prompt 10 and let things Return to Normal.');
    assert.strictEqual(end.ending, true);
    assert.strictEqual(end.goTo, 10);
    assert.strictEqual(end.rtn, 10);
    assert.strictEqual(symaEffects('and begin counting from Prompt Fifty.').rollFrom, 50);
    assert.deepStrictEqual(symaEffects('Strike through any earlier Strength and replace it with a Trust that ennobles.').strikeReplace, { from: ['strength'], to: ['trust'] });
    assert.strictEqual(symaEffects('For the rest of the game you may choose to Check the Coffin for a Relationship in lieu of Checking the Coffin for yourself.').proxy, true);
});

test('SYMA: Prompt travel, tiers and the Change rule', () => {
    const T = require('../logic.js');
    assert.strictEqual(T.symaNextPrompt(0, 3, {}, 5), 8);   // first roll counts from Prompt 5
    assert.strictEqual(T.symaNextPrompt(0, 3, {}, 1), 4);   // "especially bloody game"
    assert.strictEqual(T.symaNextPrompt(2, -5, {}), 1);
    assert.strictEqual(T.symaNextPrompt(93, 9, {}), 95);
    assert.strictEqual(T.symaNextPrompt(10, 2, { 12: 3 }), 13); // used up → next Prompt
    assert.strictEqual(T.symaNextPrompt(85, 1, { 86: 2 }), 87);
    assert.strictEqual(T.symaEntriesFor(85), 3);
    assert.strictEqual(T.symaEntriesFor(86), 2);
    assert.strictEqual(T.symaEntriesFor(94), 1);
    assert.strictEqual(T.symaTier(0), 'a');
    assert.strictEqual(T.symaTier(2), 'c');
    const arcs = [{ id: 'A', exps: [{ type: 'life' }, { type: 'trust' }] }, { id: 'B', exps: [{ type: 'life' }] }, { id: 'C', exps: [] }];
    assert.deepStrictEqual(T.symaEligibleArcs(arcs, ['life']), ['B']);   // only the bottom Experience counts
    assert.deepStrictEqual(T.symaEligibleArcs(arcs, 'any'), ['A', 'B']);
    assert.deepStrictEqual(T.symaCoffin([3], 4), { total: 3, fail: true });
    assert.deepStrictEqual(T.symaCoffin([4], 4), { total: 4, fail: false });
    assert.deepStrictEqual(T.symaCoffin([2, 3], 4), { total: 5, fail: false });
});

test('SYMA: Worm generation is well-formed', () => {
    const { symaWorm, symaWormCell } = require('../logic.js');
    let seed = 7;
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const w = symaWorm(24, rng);
    assert.strictEqual(w.len, 24);
    assert.strictEqual(w.brackets.length, 2);
    assert.strictEqual(w.times.length, 3);
    assert.strictEqual(w.arrows.length, 3);
    w.arrows.forEach((a) => assert.ok(a.to < a.from));
    assert.ok(symaWormCell(w, w.clitellum.start).some((n) => n.kind === 'clitellum'));
    assert.ok(symaWormCell(w, 24).some((n) => n.kind === 'end'));
});

test('SYMA: every Prompt in the book is readable by the rules engine', () => {
    const T = require('../logic.js');
    const { symaPrompts: P, symaAlt: A } = require('../data-syma.js');
    assert.strictEqual(Object.keys(P).length, 95);
    assert.strictEqual(A.length, 341); // Appendix I
    for (let n = 1; n <= 95; n++) {
        const tiers = Object.keys(P[n]);
        assert.strictEqual(tiers.length, T.symaEntriesFor(n), 'Prompt ' + n);
        if (n <= 85) assert.ok(P[n].c && T.symaParseChanges(P[n].c.text).some((c) => c.newArc) || n === 28, 'c of ' + n);
    }
});

test('SYMA: a hand-made Worm is repaired and read cell by cell', () => {
    const { symaWormNormalize, symaWormCell } = require('../logic.js');
    const w = symaWormNormalize({
        len: 99,
        events: [{ at: 3, note: 'Grandma returns' }, { at: 70, note: 'out of range' }, { at: 4, note: '  ' }],
        brackets: [{ start: 9, end: 6, note: 'Two years in Île Saint-Joseph' }],
        times: [{ at: 5, note: 'Years pass' }],
        arrows: [{ from: 2, to: 8 }, { from: 8, to: 2 }, { from: 4, to: 4 }],
        clitellum: { start: 7, end: 7, note: 'I realize the Vampire is a vampire' }
    });
    assert.strictEqual(w.len, 60);                       // clamped
    assert.deepStrictEqual(w.events, [{ at: 3, note: 'Grandma returns' }]);
    assert.deepStrictEqual(w.brackets, [{ start: 6, end: 9, note: 'Two years in Île Saint-Joseph' }]);
    assert.deepStrictEqual(w.arrows, [{ from: 8, to: 2, note: '' }]); // pointed back, deduplicated
    const c7 = symaWormCell(w, 7).map((n) => n.kind);
    assert.ok(c7.includes('clitellum') && c7.includes('bracket'));
    assert.ok(symaWormCell(w, 8).some((n) => n.kind === 'arrow' && n.to === 2));
    assert.ok(symaWormCell(w, 3).some((n) => n.kind === 'event'));
    assert.strictEqual(symaWormNormalize({ len: 24, clitellum: null }).clitellum, null);
    assert.deepStrictEqual(symaWormCell(symaWormNormalize({ len: 20 }), 20).map((n) => n.kind), ['end']);
});

test('SYMA: setup idea packs are complete and use only known tokens', () => {
    const { symaIdeaPacks } = require('../data-syma-ideas.js');
    assert.ok(symaIdeaPacks.length >= 5);
    for (const p of symaIdeaPacks) {
        for (const k of ['key', 'label']) assert.ok(p[k], p.key + ' ' + k);
        assert.ok(p.names.length >= 3 && p.rels.length >= 3, p.key);
        p.rels.forEach((r) => assert.ok(r.name && r.pronouns && r.desc, p.key + ' rel'));
        const texts = [].concat(p.life1, p.life2, p.life3, p.life4, p.meet.secret, p.meet.trust);
        assert.ok(p.life1.length && p.life2.length && p.life3.length && p.life4.length && p.meet.secret.length && p.meet.trust.length, p.key);
        texts.forEach((t) => (t.match(/\{(\w+)\}/g) || []).forEach((tok) => assert.ok(['{name}', '{rel1}', '{rel2}'].includes(tok), p.key + ': ' + tok)));
    }
});

test('SYMA: Prompt 25b option 1 (restored from the printed book) plays as written', () => {
    const T = require('../logic.js');
    const { symaPrompts: P } = require('../data-syma.js');
    const opt = P[25].b.options[0];
    assert.ok(/^You steal it/.test(opt));
    assert.deepStrictEqual(T.symaParseChanges(opt), [{ from: ['trust', 'secret'], to: ['life'] }]);
    // The five Skulls go to whoever gets the item during the next Prompt — not now.
    assert.deepStrictEqual(T.symaEffects(opt).relSkulls, []);
    assert.match(T.symaReminders(opt)[0].text, /Give them five Skulls\.$/);
    // No option in the book repeats its entry's own text any more.
    for (const n of Object.keys(P)) for (const t of Object.keys(P[n])) {
        (P[n][t].options || []).forEach((o) => assert.notStrictEqual(o, P[n][t].text, n + t));
    }
});

test('SYMA: timed instructions become reminders', () => {
    const { symaReminders, symaEffects } = require('../logic.js');
    assert.deepStrictEqual(symaReminders('Give them five Skulls. During the next Prompt the item will fall into the hands of a Relationship.').map((r) => [r.kind, r.n]), [['span', 1]]);
    assert.deepStrictEqual(symaReminders('Spend the next three Prompts seeking an appropriate medical professional.').map((r) => [r.kind, r.n]), [['span', 3]]);
    assert.deepStrictEqual(symaReminders('At least the next six Prompts will be spent here.').map((r) => [r.kind, r.n]), [['span', 6]]);
    assert.deepStrictEqual(symaReminders('Over the next few Prompts, learn what you did in those lost hours.').map((r) => [r.kind, r.n]), [['span', 3]]);
    assert.deepStrictEqual(symaReminders('The scheme will come to fruition five Prompts from now.').map((r) => [r.kind, r.n]), [['at', 5]]);
    assert.deepStrictEqual(symaReminders('Help the Vampire escape, if you like, but not until at least four Prompts have passed.').map((r) => [r.kind, r.n]), [['at', 4]]);
    assert.deepStrictEqual(symaReminders('The next time your roll equals zero, a Relationship falls victim.').map((r) => r.kind), ['zero']);
    assert.deepStrictEqual(symaReminders('Some clue will show up the next time the Vampire Tells A Story.').map((r) => r.kind), ['story']);
    // Travel instructions and lasting rules are not reminders.
    assert.deepStrictEqual(symaReminders('To determine your next Prompt, roll the single ten-sided die.'), []);
    assert.deepStrictEqual(symaReminders('The Vampire will be dissatisfied for the rest of the game.'), []);
    assert.strictEqual(symaEffects('Begin counting at Prompt Fifteen when you roll for your next Prompt.').countFrom, 15);
});

test('SYMA: shared-Vampire turns go round the players still in the story', () => {
    const { symaNextTurn } = require('../logic.js');
    const ps = [{ out: false }, { out: false }, { out: false }];
    assert.strictEqual(symaNextTurn(ps, 0), 1);
    assert.strictEqual(symaNextTurn(ps, 2), 0);           // wraps
    ps[1].out = true;
    assert.strictEqual(symaNextTurn(ps, 0), 2);           // skips an ended story
    ps[2].out = true;
    assert.strictEqual(symaNextTurn(ps, 0), 0);           // the last one plays on
    ps[0].out = true;
    assert.strictEqual(symaNextTurn(ps, 0), -1);          // nobody left
});

test('SYMA audit: instructions the first reader missed', () => {
    const { symaEffects: fx, symaReminders } = require('../logic.js');
    assert.deepStrictEqual(fx('Create a dangerous Unusual, or Supernatural Relationship.').createRel, ['unusual', 'supernatural']);
    assert.deepStrictEqual(fx('Create what seems to be a Mundane Relationship.').createRel, ['mundane']);
    assert.deepStrictEqual(fx('Bring or create Relationships as necessary.').createRel, ['any']);
    assert.strictEqual(fx('Begin a New Arc with a Life.').createRel, null);
    assert.strictEqual(fx('Create an Unusual Relationship and give them six Skulls.').createSkulls, 6);
    assert.strictEqual(fx('Make your original Vampire into a Supernatural Relationship and give it five Skulls.').createSkulls, 5);
    assert.deepStrictEqual(fx('Roll the ten-sided die and give them that many Skulls.').relSkulls, [{ n: 'd10', each: false }]);
    assert.strictEqual(fx('Get it to stay by Checking the Coffin and failing.').coffin, true);
    // Skulls promised for later are not taken now; they become lasting rules / reminders.
    const later = fx('Change a Trust to a Secret. Take two Skulls if you ever acquire this treasure.');
    assert.strictEqual(later.skulls, 0);
    assert.strictEqual(later.lasting, true);
    assert.strictEqual(fx('The next Betrayal in the next four Prompt rolls you will confess all and take two Skulls.').skulls, 0);
    assert.deepStrictEqual(symaReminders('The next Betrayal in the next four Prompt rolls you will confess all and take two Skulls.').map((r) => [r.kind, r.n]), [['span', 4]]);
    assert.strictEqual(fx('With each successive Prompt, Check the Coffin for a different Relationship.').lasting, true);
    assert.strictEqual(fx('If that Relationship ever has to Check the Coffin they will, instead, destroy the Vampire.').lasting, true);
    assert.strictEqual(fx('Take three Skulls. Check the Coffin.').skulls, 3);   // still read normally
});

test('SYMA audit: Set/Lose Skulls, Make-into Relationship, Erase a Relationship', () => {
    const { symaEffects: fx } = require('../logic.js');
    const c36 = fx('Make your original Vampire into a Supernatural Relationship and give it five Skulls. Set your own Skulls to three.');
    assert.strictEqual(c36.setSkulls, 3);
    assert.deepStrictEqual(c36.createRel, ['supernatural']);
    assert.strictEqual(c36.createSkulls, 5);
    assert.deepStrictEqual(c36.relSkulls, []);
    assert.strictEqual(fx('Lose a Skull and Check the Coffin.').removeSkulls, 1);
    assert.strictEqual(fx('Erase a Relationship; they never existed.').eraseRel, true);
});

test('TYOV audit: every Prompt entry asks for the right steps', () => {
    const { promptActions, promptFlags, normalizeState } = require('../logic.js');
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'data.js'), 'utf8') + ';module.exports=promptDB;';
    const m = { exports: {} };
    new Function('module', src)(m);
    const db = m.exports;
    const acts = (k) => promptActions(db[parseInt(k, 10)][k.slice(-1)]);
    const want = {
        '1b': ['toImmortal'], '4c': ['toImmortal'], '26a': ['toImmortal'], '3c': ['charToResource'],
        '7b': ['newCharacter', 'mark'], '13a': ['newResource'], '14b': ['newSkill'], '15c': ['lose', 'mark'],
        '17a': ['kill'], '17c': ['kill'], '23b': ['lose'], '27c': ['kill'], '32b': ['newCharacter'],
        '42b': ['newSkill'], '46b': ['newSkill', 'rename'], '46c': ['lose'], '48c': ['dreamland', 'newResource'],
        '50a': ['newSkill'], '52a': ['gainSlot'], '53c': ['mark'], '55b': ['memory'], '65a': ['newResource'],
        '67a': ['newSkill'], '70b': ['loseSkill', 'editMemory'], '8c': ['rename'], '24a': ['rename'],
        '11c': ['editMemory'], '24b': ['editMemory'], '39a': ['editMemory'], '51a': ['editMemory'],
        '2c': ['editTrait'], '37c': ['editTrait'], '62a': ['editTrait']
    };
    for (const k of Object.keys(want)) for (const a of want[k]) assert.ok(acts(k).includes(a), k + ' → ' + a);
    const not = {
        '1c': ['kill'], '10a': ['kill'], '48a': ['kill'], '26a': ['newCharacter', 'kill'], '8a': ['newResource'],
        '39a': ['memory'], '51a': ['memory'], '52a': ['memory'], '71c': ['newCharacter'], '73a': ['kill'], '31c': ['editMemory']
    };
    for (const k of Object.keys(not)) for (const a of not[k]) assert.ok(!acts(k).includes(a), k + ' ✗ ' + a);
    for (const k of ['24b', '37a', '43b', '54b']) assert.ok(promptFlags(db[parseInt(k, 10)][k.slice(-1)]).noExperience, k);
    assert.ok(promptFlags(db[43].c).diaryKeep);
    assert.ok(!promptFlags(db[1].a).noExperience);
    assert.strictEqual(normalizeState({ nextPrompt: 10 }).nextPrompt, 10);
    assert.strictEqual(normalizeState({ nextPrompt: 99 }).nextPrompt, 0);
});

test('TYOV: 51c un-aging mortals and 10b lose-first Resources', () => {
    const { promptActions, normalizeState } = require('../logic.js');
    assert.ok(promptActions('A mortal Character for whom you hold great affection is un-aging.').includes('unaging'));
    const s = normalizeState({ characters: [{ text: 'A', unaging: true }], resources: [{ text: 'B', loseFirst: true }, { text: 'C' }] });
    assert.strictEqual(s.characters[0].unaging, true);
    assert.strictEqual(s.resources[0].loseFirst, true);
    assert.ok(!('loseFirst' in s.resources[1]));
});

test('TYOV 10b: a rewritten ending survives normalization', () => {
    const { normalizeState } = require('../logic.js');
    assert.strictEqual(normalizeState({ rewrittenEnding: 'It ends in light.' }).rewrittenEnding, 'It ends in light.');
    assert.strictEqual(normalizeState({}).rewrittenEnding, '');
    assert.strictEqual(normalizeState({ rewrittenEnding: 5 }).rewrittenEnding, '');
});

test('nextOpenPrompt: a used-up Prompt passes to the next (rules p.11)', () => {
    const { nextOpenPrompt } = require('../logic.js');
    const db = { 10: { a: 1, b: 1, c: 1 }, 11: { a: 1, b: 1, c: 1 }, 12: { a: 1, b: 1, c: 1 }, 72: { a: 1 }, 73: { a: 1 } };
    assert.strictEqual(nextOpenPrompt(db, 10, {}), 10);
    assert.strictEqual(nextOpenPrompt(db, 10, { 10: 2 }), 10);
    assert.strictEqual(nextOpenPrompt(db, 10, { 10: 3 }), 11);
    assert.strictEqual(nextOpenPrompt(db, 10, { 10: 3, 11: 3 }), 12);
    assert.strictEqual(nextOpenPrompt(db, 72, { 72: 1 }), 73);
    assert.strictEqual(nextOpenPrompt(db, 0, {}), 1);
    assert.strictEqual(nextOpenPrompt(db, 80, { 80: 5 }), 80);
});

test('Appendix One alternatives: text, choices, normalisation', () => {
    const L = require('../logic.js');
    const { tyovAlt, tyovAltStarts, tyovAltEndings } = require('../data-alt.js');
    const lists = { alt: tyovAlt, starts: tyovAltStarts, endings: tyovAltEndings };
    assert.strictEqual(tyovAlt.length, 136);
    assert.strictEqual(new Set(tyovAlt.map(a => a.id)).size, 136);
    tyovAlt.forEach(a => assert.ok(a.e.a, 'alt ' + a.id + ' has an a entry'));
    const a40 = tyovAlt.find(a => a.id === '40');
    assert.strictEqual(L.altText({ kind: 'alt', id: '40' }, 1, lists), a40.e.a);
    assert.strictEqual(L.altText({ kind: 'alt', id: '40' }, 2, lists), a40.e.b || null);
    assert.strictEqual(L.altText({ kind: 'start', id: 'A', visit: 1 }, 1, lists), tyovAltStarts[0].t);
    assert.strictEqual(L.altText({ kind: 'start', id: 'A', visit: 1 }, 2, lists), null);
    assert.strictEqual(L.altText(null, 1, lists), null);
    const end = L.altChoices(75, 1, lists, []);
    assert.deepStrictEqual(end.map(c => c.id), ['A', 'B', 'C', 'D', 'E']);
    assert.ok(end.every(c => c.kind === 'end'));
    const one = L.altChoices(1, 1, lists, []);
    assert.strictEqual(one.filter(c => c.kind === 'start').length, 5);
    const used = L.altChoices(10, 1, lists, ['40']);
    assert.ok(!used.some(c => c.id === '40'));
    assert.ok(L.altChoices(10, 3, lists, []).every(c => c.t && c.kind === 'alt'));
    const s = L.normalizeState(Object.assign(L.defaultState(), { alts: { 5: { kind: 'alt', id: 40 }, 6: { kind: 'bad', id: 'x' }, 1: { kind: 'start', id: 'B', visit: '1' } } }));
    assert.deepStrictEqual(s.alts, { 1: { kind: 'start', id: 'B', visit: 1 }, 5: { kind: 'alt', id: '40' } });
    assert.deepStrictEqual(L.normalizeState(L.defaultState()).alts, {});
});

test('Appendix One step audit: ALT_FIXES keys, known steps, spot checks', () => {
    const L = require('../logic.js');
    const { tyovAlt, tyovAltStarts } = require('../data-alt.js');
    const known = ['allMortals', 'check', 'loseSkill', 'lose', 'kill', 'newSkill', 'newResource', 'newCharacter', 'mark', 'loseMark', 'memory',
        'toImmortal', 'charToResource', 'editMemory', 'editTrait', 'gainSlot', 'rename', 'dreamland', 'unaging', 'reverseMark', 'addD6', 'gainSlot3'];
    const texts = {};
    tyovAlt.forEach(a => Object.keys(a.e).forEach(k => { texts[a.id + k] = a.e[k]; }));
    tyovAltStarts.forEach(o => { texts['start' + o.n] = o.t; });
    texts.endE = require('../data-alt.js').tyovAltEndings[4].t;
    Object.keys(L.ALT_FIXES).forEach(k => assert.ok(texts[k], 'fix key ' + k + ' names an entry'));
    Object.keys(texts).forEach(k => L.altActions(texts[k], k).forEach(a => assert.ok(known.includes(a), k + ': ' + a)));
    const has = (k, want, not) => {
        const got = L.altActions(texts[k], k);
        (want || []).forEach(a => assert.ok(got.includes(a), k + ' wants ' + a + ' got ' + got));
        (not || []).forEach(a => assert.ok(!got.includes(a), k + ' must not have ' + a));
    };
    has('37b', ['loseMark', 'editTrait', 'newCharacter'], ['mark']);
    has('38a', ['toImmortal', 'allMortals']);
    has('65b', ['kill', 'newResource'], ['newCharacter']);
    has('77a', ['mark', 'newSkill'], ['lose']);
    has('106b', ['newSkill', 'kill']);
    has('startD', ['mark', 'allMortals']);
    has('endE', ['gainSlot3', 'newCharacter', 'newSkill', 'newResource']);
    assert.strictEqual(L.normalizeState(Object.assign(L.defaultState(), { season: '2' })).season, 2);
    assert.strictEqual(L.normalizeState(Object.assign(L.defaultState(), { season: -3 })).season, 1);
    assert.strictEqual(L.altFlags(texts['46b'], '46b').noExperience, true);
    assert.strictEqual(L.altFlags(texts['46a'], '46a').noExperience, false);
    assert.deepStrictEqual(L.altActions('Check a Skill.', ''), L.promptActions('Check a Skill.'));
});

test('Appendix One lasting rules: 77a reverse Mark, 55c add the d6, 134a kept forever', () => {
    const L = require('../logic.js');
    const { tyovAlt } = require('../data-alt.js');
    const t = (id, k) => tyovAlt.find(a => a.id === id).e[k];
    assert.ok(L.altActions(t('77', 'a'), '77a').includes('reverseMark'));
    assert.ok(L.altActions(t('55', 'c'), '55c').includes('addD6'));
    assert.strictEqual(L.altFlags(t('134', 'a'), '134a').keepForever, true);
    assert.strictEqual(L.promptFlags('Check a Skill.').keepForever, false);
    assert.deepStrictEqual(L.splitActions(['mark', 'reverseMark', 'addD6', 'kill']), { loss: ['addD6', 'kill'], gain: ['mark', 'reverseMark'] });
    const seq = [0.45, 0.05]; // d10 = 5, d6 = 1
    const r = L.rollDice({ add: true, reverse: true }, () => seq.shift());
    assert.strictEqual(r.diff, 6); assert.strictEqual(r.add, true); assert.strictEqual(r.reverse, false);
    const n = L.normalizeState(Object.assign(L.defaultState(), { reverseMark: 5, nextRollAdd: 'yes' }));
    assert.strictEqual(n.reverseMark, ''); assert.strictEqual(n.nextRollAdd, false);
    const k = L.normalizeState(Object.assign(L.defaultState(), { reverseMark: 'm1', nextRollAdd: true }));
    assert.strictEqual(k.reverseMark, 'm1'); assert.strictEqual(k.nextRollAdd, true);
});

test('ladderApplies: only a real check / lose uses the substitution ladder', () => {
    assert.equal(ladderApplies('check', 'You reinvent yourself and how you relate to the world. Uncheck a Skill.'), false);
    assert.equal(ladderApplies('check', 'Check a Skill, gain a Skill, uncheck an ancient and surprising Skill.'), true);
    assert.equal(ladderApplies('lose', 'Recover any stationary Resources for which you still have a Memory.'), false);
    assert.equal(ladderApplies('lose', 'You are hounded for your crime. Check a Skill, lose a Resource.'), true);
    assert.equal(ladderApplies('lose', 'You may either reclaim a Resource they took, or destroy them.'), false);
    assert.equal(ladderApplies('check', ''), true);
});

test('promptActions: a Skill "based on a Memory" keeps the Memory (no Memory step)', () => {
    const { promptActions } = require("../logic.js");
    const acts = promptActions('How do you avoid the eye of the government? Create a Skill based on a Memory.');
    assert.deepEqual(acts, ['newSkill']);
    assert.ok(promptActions('Convert a Memory to a Skill; strikeout that Memory.').includes('memory'));
});

test('symaReminders: 66c "perish within three Prompts" is a three-Prompt reminder', () => {
    const { symaReminders } = require('../logic.js');
    const r = symaReminders('If the Vampire refuses to take up its bad old ways it will perish within three Prompts and your life');
    assert.strictEqual(r.length, 1);
    assert.strictEqual(r[0].kind, 'span');
    assert.strictEqual(r[0].n, 3);
});

test('symaEffects: 59a sends a Relationship away to safety', () => {
    const { symaEffects } = require('../logic.js');
    assert.strictEqual(symaEffects('You say your goodbyes Change a Trust to a Strength or a Betrayal. That Relationship will accrue no more Skulls and cannot be taken by the Vampire.').sendAway, true);
    assert.strictEqual(symaEffects('Add a Skull to the Relationship.').sendAway, false);
});

test('symaParseChanges: "X to Y or A to B" is two Changes (54a, 56a)', () => {
    const { symaParseChanges } = require('../logic.js');
    assert.deepEqual(symaParseChanges('Change a Betrayal to a Life or a Secret to a Betrayal.'),
        [{ from: ['betrayal'], to: ['life'] }, { from: ['secret'], to: ['betrayal'] }]);
    assert.deepEqual(symaParseChanges('Change a Trust to a Strength or a Strength to a Life. Take a Skull.'),
        [{ from: ['trust'], to: ['strength'] }, { from: ['strength'], to: ['life'] }]);
    // Still one Change when only the types are listed with "or".
    assert.deepEqual(symaParseChanges('Change a Life or a Secret to a Life or Strength.'),
        [{ from: ['life', 'secret'], to: ['life', 'strength'] }]);
});

test('symaEffects: Skulls and Relationships promised for later are not taken now', () => {
    const { symaEffects, symaReminders } = require('../logic.js');
    const t25b = 'You steal it. Change a Trust or Secret into a Life. During the next Prompt the item will fall into the hands of a Relationship. Give them five Skulls.';
    assert.deepEqual(symaEffects(t25b).relSkulls, []);
    assert.match(symaReminders(t25b)[0].text, /Give them five Skulls\.$/);
    // 75b: "…create an Unusual Relationship at that time."
    assert.strictEqual(symaEffects('If you contact this person on your own, roll the six-sided die. They will arrive in person after that many Prompts–create an Unusual Relationship at that time.').createRel, null);
    // alt 108: "If you ever get in contact with them… add two Skulls."
    assert.deepEqual(symaEffects('Create a Relationship you haven’t yet properly met. If you ever get in contact with them and compare notes, both of you add two Skulls.').relSkulls, []);
});

test('symaEffects: 36a, 26b, 73c, 63c', () => {
    const { symaEffects } = require('../logic.js');
    const a = symaEffects('Create an Unusual Relationship and give them six Skulls.');
    assert.strictEqual(a.createSkulls, 6);
    assert.deepEqual(a.relSkulls, []);
    const b = symaEffects('Change any Experience to a Life. Remove all Skulls from that Relationship and remove one Skull from yourself.');
    assert.strictEqual(b.clearRelSkulls, true);
    assert.strictEqual(b.removeSkulls, 1);
    assert.deepEqual(symaEffects('Begin a New Arc with an Experience that introduces an Unusual or Supernatural Relationship who has an interest in the device.').createRel, ['unusual', 'supernatural']);
    assert.strictEqual(symaEffects('All Experiences added to this Arc will counter your conscious intentions.').lasting, true);
});

test('symaEffects: conditional Skulls and Coffin checks name their condition', () => {
    const { symaEffects } = require('../logic.js');
    assert.strictEqual(symaEffects('Change a Secret or Betrayal to a Secret or Trust. If you lie or use violence Take a Skull.').cond.skulls, 'you lie or use violence');
    assert.strictEqual(symaEffects('Create an Unusual Relationship. Take a Skull if something dangerous happens.').cond.skulls, 'something dangerous happens');
    assert.strictEqual(symaEffects('Take a Skull for yourself. If you send that Relationship away to safety then Check the Coffin for yourself or them.').cond.coffin, 'you send that Relationship away to safety');
    // Not conditions: an unconditional check, the Coffin inside the clause, an outcome.
    assert.strictEqual(symaEffects('Take two Skulls. Check the Coffin.').cond.coffin, '');
    assert.strictEqual(symaEffects('If you or a Relationship die during a Check the Coffin you will become one of these things.').cond.coffin, '');
    assert.strictEqual(symaEffects('Check the Coffin for a different Relationship, if they PASS the test then they are consumed.').cond.coffin, '');
    assert.strictEqual(symaEffects('To stop this change, Check the Coffin. If you support it, Check the Coffin.').cond.coffin, '');
});

test('symaEffects: 73c and 1c ask for two Relationships', () => {
    const { symaEffects } = require('../logic.js');
    const { symaPrompts: P } = require('../data-syma.js');
    assert.match(P[73].c.text, /create a Relationship entry for it\.$/);
    const c73 = symaEffects(P[73].c.text);
    assert.deepEqual(c73.createRel, ['unusual', 'supernatural']);
    assert.deepEqual(c73.createRel2, ['any']);
    assert.deepEqual(symaEffects(P[1].c.text).createRel2, ['any']);
    assert.strictEqual(symaEffects('Create a Mundane Relationship.').createRel2, null);
});
