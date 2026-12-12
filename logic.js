// logic.js
// Pure, framework-free helpers shared by the browser app and the Node tests.
// No DOM access here — keep this module testable in isolation.

(function (root) {
    'use strict';

    // Escape a string for safe interpolation into HTML (text or attribute).
    function escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value).replace(/[&<>"']/g, function (c) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[c];
        });
    }

    // Which prompt tier (a/b/c) corresponds to the Nth visit to a prompt.
    function getTier(visits) {
        if (visits <= 1) return 'a';
        if (visits === 2) return 'b';
        return 'c';
    }

    // Resolve the narrative text for a prompt + visit count.
    function getPromptText(db, num, visits) {
        var entry = db && db[num];
        if (!entry) return 'Prompt text not found. Ensure data.js is loaded.';
        if (visits > 3) {
            return 'You have completed all entries (a, b, and c) for this prompt. ' +
                'Roll again or move forward.';
        }
        return entry[getTier(visits)] || 'No text for this tier.';
    }

    // Rules: "If you land on a Prompt and have already responded to all the
    // entries, move along to the next Prompt." Returns the first Prompt at or
    // after `target` that still has an unread entry (a single-entry Prompt,
    // e.g. 72-80, is used up after one visit).
    function nextOpenPrompt(db, target, visits, max) {
        max = max || 80;
        var t = Math.max(1, Math.min(max, target));
        function entries(n) { var e = db && db[n]; return e ? ['a', 'b', 'c'].filter(function (k) { return e[k]; }).length : 3; }
        while (t < max && (visits[t] || 0) >= entries(t)) t++;
        return t;
    }

    // Appendix One: "use one of these in place of that number." `pick` is a
    // Prompt's swap ({ kind: 'alt'|'start'|'end', id, visit? }). An
    // alternative's entries follow the visits (a, b, c); a start/ending
    // replaces only the visit it was chosen on. Returns null when the swap
    // has nothing for this visit (the book's Prompt applies).
    function altText(pick, visits, lists) {
        if (!pick || !lists) return null;
        if (pick.kind === 'alt') {
            var a = (lists.alt || []).filter(function (x) { return x.id === pick.id; })[0];
            return a ? (a.e[getTier(visits)] || null) : null;
        }
        if (pick.visit !== visits) return null;
        var l = pick.kind === 'start' ? lists.starts : lists.endings;
        var o = (l || []).filter(function (x) { return x.n === pick.id; })[0];
        return o ? o.t : null;
    }
    // Swap candidates for Prompt `num` on visit `visits`: endings for the
    // game-over Prompts (72-80; ending E is the "second season": the game
    // goes on from Prompt 0), the starting alternatives (plus the rest) on
    // Prompt 1's first visit, else alternatives that have an entry for this
    // visit and aren't already swapped in elsewhere.
    function altChoices(num, visits, lists, used) {
        used = used || [];
        if (num >= 72) return (lists.endings || []).map(function (o) { return { kind: 'end', id: o.n, t: o.t }; });
        var tier = getTier(visits);
        var out = (lists.alt || []).filter(function (a) { return a.e[tier] && used.indexOf(a.id) === -1; })
            .map(function (a) { return { kind: 'alt', id: a.id, t: a.e[tier] }; });
        if (num === 1 && visits === 1) {
            out = (lists.starts || []).map(function (o) { return { kind: 'start', id: o.n, t: o.t }; }).concat(out);
        }
        return out;
    }

    // Minimal, XSS-safe markdown: escapes first, then applies **bold**/*italic*/newlines.
    function parseMarkdown(text) {
        if (!text) return '';
        return escapeHtml(text)
            .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
            .replace(/\*(.*?)\*/g, '<i>$1</i>')
            .replace(/\n/g, '<br>');
    }

    // Roll the TYOV dice. `rng` is injectable for deterministic tests.
    // opts: { reverse, multi }. Returns the dice and the net movement `diff`.
    function rollDice(opts, rng) {
        opts = opts || {};
        rng = rng || Math.random;
        var d10_1 = Math.floor(rng() * 10) + 1;
        var d10_2 = opts.multi ? Math.floor(rng() * 10) + 1 : 0;
        var d6 = Math.floor(rng() * 6) + 1;
        var totalD10 = d10_1 + d10_2;
        // opts.add: alt. 55c "on your next roll, add the D6 instead of subtracting it".
        var diff = opts.add ? (totalD10 + d6) : opts.reverse ? (d6 - totalD10) : (totalD10 - d6);
        return {
            diff: diff,
            d10_1: d10_1,
            d10_2: d10_2,
            d6: d6,
            multi: !!opts.multi,
            reverse: !opts.add && !!opts.reverse,
            add: !!opts.add
        };
    }

    // Resolve a "check a Skill" / "lose a Resource" instruction against the
    // vampire's current stock, applying the rulebook substitution:
    //   - can't check a Skill  -> lose a Resource instead
    //   - can't lose a Resource -> check a Skill instead
    //   - can do neither        -> the game is over
    // `action` is 'check' (a Skill) or 'lose' (a Resource). Pure: takes counts,
    // returns { result, message } where result is one of
    //   'check' | 'lose' | 'substitute-lose' | 'substitute-check' | 'gameover'.
    // Does the substitution ladder apply to this Prompt's step? Only when it
    // really asks you to check a Skill / lose a Resource: a Prompt that only
    // says "Uncheck a Skill" (30c) or only regains a Resource (58a "Recover
    // any stationary Resources") opens its picker as is.
    var REAL_CHECK = /\bcheck(?:ing)? (?:a|an|one|two|three|another|any|\d+)?\s*(?:\w+\s)?skills?\b/i;
    var REAL_LOSE = /\b(?:lose|destroy|strike ?out|discard|throw away|trade|convert|giv(?:e|ing) up|spend) (?:a|an|one|two|three|any|your)?\s*(?:\w+\s){0,4}resources?\b|\b(?:lose|throw away|destroy) your diary\b|\bwhat resource do you lose\b|\bbribe\b[^.]{0,30}\bresources\b/i;
    function ladderApplies(action, text) {
        if (!text) return true;
        return action === 'check' ? REAL_CHECK.test(text) : REAL_LOSE.test(text);
    }

    function resolveTraitAction(action, uncheckedSkills, activeResources) {
        uncheckedSkills = uncheckedSkills || 0;
        activeResources = activeResources || 0;
        if (action === 'check') {
            if (uncheckedSkills > 0) {
                return { result: 'check', message: 'Check one of your Skills below.' };
            }
            if (activeResources > 0) {
                return {
                    result: 'substitute-lose',
                    message: 'No unchecked Skills — per the rules you lose a Resource instead. ' +
                             'Narrate the worst outcome.'
                };
            }
            return {
                result: 'gameover',
                message: 'You cannot check a Skill or lose a Resource. The game is over.'
            };
        }
        // action === 'lose' (a Resource)
        if (activeResources > 0) {
            return { result: 'lose', message: 'Lose one of your Resources below.' };
        }
        if (uncheckedSkills > 0) {
            return {
                result: 'substitute-check',
                message: 'No Resources to lose — per the rules you check a Skill instead. ' +
                         'Narrate the worst outcome.'
            };
        }
        return {
            result: 'gameover',
            message: 'You cannot lose a Resource or check a Skill. The game is over.'
        };
    }

    // Roll a d100 against a 100-entry meaning table (1-indexed by roll).
    // `rng` is injectable for deterministic tests. Returns { roll, word }.
    function rollMeaning(table, rng) {
        rng = rng || Math.random;
        var roll = Math.floor(rng() * 100) + 1;
        var word = (table && table[roll - 1]) || '';
        return { roll: roll, word: word };
    }

    // Pick `n` distinct random entries from a suggestion list (setup wizard
    // "stuck for ideas" helper). `rng` is injectable for deterministic tests.
    // Returns fewer than n only when the list itself is shorter.
    function pickSuggestions(list, n, rng) {
        rng = rng || Math.random;
        if (!list || !list.length) return [];
        var pool = list.slice();
        var out = [];
        var want = Math.min(n || 3, pool.length);
        while (out.length < want) {
            var i = Math.floor(rng() * pool.length);
            if (i >= pool.length) i = pool.length - 1;
            out.push(pool.splice(i, 1)[0]);
        }
        return out;
    }

    // Normalise a trait entry (tagged pool object OR a plain player-typed
    // string) to the forms templates need:
    //   full  — as shown in the trait lists ("Old Hallam, my master smith")
    //   short — mid-sentence form ("old Hallam" / "the hawk" / "beekeeping")
    //   name  — bare name for Characters ("Old Hallam")
    // Tagged entries supply `short`/`name`; plain strings fall back to
    // heuristics: drop an appositive after the first comma, and lower-case a
    // leading article so it reads inside a sentence.
    var LEADING_ARTICLE = /^(a|an|the|my|his|her|their|our)\s+/i;

    function traitForms(entry, kind) {
        if (entry === null || entry === undefined) return null;
        if (typeof entry === 'object') {
            var full = (entry.text || '').trim();
            if (!full) return null;
            return {
                full: full,
                short: (entry.short || deriveShort(full, kind)).trim(),
                name: (entry.name || deriveName(full)).trim()
            };
        }
        var t = String(entry).trim();
        if (!t) return null;
        return { full: t, short: deriveShort(t, kind), name: deriveName(t) };
    }

    // "Old Hallam, my master smith" -> "Old Hallam"
    function deriveName(text) {
        var cut = text.split(',')[0].trim();
        return cut || text;
    }

    // Make a trait readable mid-sentence. Characters keep their name; other
    // traits keep a leading article but lower-cased ("A hawk" -> "a hawk"),
    // and an un-articled trait is lower-cased unless it looks like a proper
    // noun (already capitalised beyond the first word, e.g. "Reading Latin").
    function deriveShort(text, kind) {
        if (kind === 'character') return deriveName(text);
        var t = text.trim();
        if (LEADING_ARTICLE.test(t)) {
            return t.charAt(0).toLowerCase() + t.slice(1);
        }
        var words = t.split(/\s+/);
        var hasInnerCaps = words.slice(1).some(function (w) { return /^[A-Z]/.test(w); });
        if (hasInnerCaps) return t.charAt(0).toLowerCase() + t.slice(1);
        return t.toLowerCase();
    }

    function capitalise(s) {
        return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
    }

    // Substitute {skill}/{resource}/{character}/{sire} tokens in a Memory
    // sentence template with the player's own traits, so a tapped suggestion
    // reads as usable prose. Capitalised tokens ({Skill}) yield a
    // sentence-initial form; {character2} draws a SECOND, distinct Character.
    // Each token kind draws one trait for the whole template (so a sentence
    // naming {character} twice stays about one person). Empty trait lists fall
    // back to a neutral placeholder rather than leaving the token visible.
    var TEMPLATE_FALLBACKS = {
        skill: 'my old trade',
        resource: 'what little I owned',
        character: 'someone I loved',
        character2: 'another I knew',
        sire: 'the one who turned me'
    };

    var TOKEN_KIND = {
        skill: 'skills', resource: 'resources',
        character: 'characters', character2: 'characters', sire: 'sire'
    };

    function fillTemplate(template, traits, rng) {
        rng = rng || Math.random;
        if (!template) return '';
        traits = traits || {};

        function pool(kind) {
            var list = traits[TOKEN_KIND[kind]] || [];
            if (!Array.isArray(list)) list = [list];
            return list.map(function (e) {
                return traitForms(e, kind === 'character2' ? 'character' : kind);
            }).filter(Boolean);
        }

        var chosen = {};
        function pick(kind) {
            if (kind in chosen) return chosen[kind];
            var p = pool(kind);
            // {character} and {character2} must name different people. Guard
            // both ways: either token may appear first in the template.
            var other = kind === 'character2' ? chosen.character
                : (kind === 'character' ? chosen.character2 : null);
            if (other) {
                var distinct = p.filter(function (f) { return f.full !== other.full; });
                if (distinct.length) p = distinct;
            }
            chosen[kind] = p.length
                ? p[Math.min(Math.floor(rng() * p.length), p.length - 1)]
                : null;
            return chosen[kind];
        }

        return template.replace(/\{(skill|resource|character2|character|sire)\}/gi,
            function (match, raw) {
                var kind = raw.toLowerCase();
                var forms = pick(kind);
                var text = forms
                    ? (kind === 'character' || kind === 'character2' || kind === 'sire'
                        ? forms.name : forms.short)
                    : TEMPLATE_FALLBACKS[kind];
                return /^[A-Z]/.test(raw) ? capitalise(text) : text;
            });
    }

    // --- Visual gauges (pure; rendered by app.js) ---------------------------

    // One entry per Memory-slot candle. Slots are lit when occupied by an
    // active Memory (starred Memories take no slot; struck-out ones are gone),
    // unlit when free, and 'lost' for slots removed by "lose a Memory slot".
    // `total` is the starting slot count (5 in the rules).
    function candleStates(memories, maxMemories, total) {
        total = Math.max(total || 5, maxMemories || 0);
        var used = (memories || []).filter(function (m) {
            return m && m.memState !== 'starred' && !m.lost;
        }).length;
        var out = [];
        for (var i = 0; i < total; i++) {
            if (i >= (maxMemories || 0)) out.push('lost');
            else out.push(i < used ? 'lit' : 'unlit');
        }
        return out;
    }

    // Marks for the 1–80 progress track: every visited Prompt with its visit
    // count, plus which one is current. Ignores out-of-range keys.
    function trackMarks(promptVisits, current, total) {
        total = total || 80;
        var marks = [];
        Object.keys(promptVisits || {}).forEach(function (k) {
            var n = parseInt(k, 10);
            var v = promptVisits[k] || 0;
            if (n >= 1 && n <= total && v > 0) marks.push({ n: n, visits: v, current: n === current });
        });
        marks.sort(function (a, b) { return a.n - b.n; });
        return marks;
    }

    // Wax-seal monogram for a Character: up to two initials from the bare name
    // (the part before any ", my sister" appositive), plus a stable 0–359 hue
    // hashed from the full text so each person keeps the same wax colour.
    function monogram(text) {
        var name = deriveName(String(text || '').trim());
        var words = name.split(/\s+/).filter(function (w) { return /[A-Za-z\u00C0-\u024F]/.test(w); });
        var initials = words.slice(0, 2).map(function (w) {
            var m = w.match(/[A-Za-z\u00C0-\u024F]/);
            return m ? m[0].toUpperCase() : '';
        }).join('') || '?';
        var h = 0;
        var src = String(text || '');
        for (var i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) >>> 0;
        return { initials: initials, hue: h % 360 };
    }

    // Read a Prompt's text and list the bookkeeping it asks for, so the app can
    // point at the matching buttons (guided, never automatic — the player still
    // decides). Keys: check, loseSkill, lose, kill, allMortals, newSkill,
    // newResource, newCharacter, mark, loseMark, memory. Patterns follow the
    // rulebook's phrasing.
    var TO_IMMORTAL = /\b(?:convert|change)s?\b[^.]{0,30}\bmortal character into\b[^.]*\bimmortal\b|\bcreate an immortal character from an existing mortal\b/i;
    var TO_IMMORTAL_SENT = /[^.]*\bcreate an immortal character from an existing mortal[^.]*\.?/gi;
    var PROMPT_ACTIONS = [
        ['allMortals', /strike ?out all mortal characters|all mortal characters (?:die|are struck)/i],
        // "check a Skill", "check three Skills", and "uncheck a Skill" — the
        // Check picker toggles both ways.
        ['check', /\b(?:un)?check(?:ing)? (?:a|an|one|two|three|another|any|\d+)?\s*(?:\w+\s)?skills?\b/i],
        ['loseSkill', /\blose (?:a|an|one|two|three|any)?\s*(?:(?:un)?checked\s|or\s|[\w-]+\s){0,3}skills?\b/i],
        // losing/discarding/trading/spending a Resource, or regaining a lost
        // one (the same picker restores)
        ['lose', /\b(?:lose|destroy|strike ?out|discard|throw away|trade|convert|recover|reclaim|giv(?:e|ing) up|spend) (?:a|an|one|two|three|any|your)?\s*(?:\w+\s){0,4}resources?\b|\bregain\b[^.]{0,20}\bresource\b|\b(?:lose|throw away|destroy) your diary\b|\bwhat resource do you lose\b|\bbribe\b[^.]{0,30}\bresources\b/i],
        // killing a Character, or bringing a dead one back (the picker revives)
        ['kill', /\b(?:kill|murder|destroy|remove) (?:a|an|one|any|the|your)?\s*(?:\w+\s){0,3}characters?\b|\bkill a mortal\b|\bstrike ?out (?:a|one|any|the)\b\s*(?:\w+\s){0,2}characters?\b|\bcharacter (?:is|are) killed\b|\b(?:has|have) died\b|\bcharacter dies\b|\bbring back\b[^.]{0,40}\bcharacter\b|\bby killing\b|\b(?:love|character|suffers and) dies\b|\bdie a terrible death\b|\bor destroy them\b/i],
        // a mortal becomes an immortal (1b, 4c, 26a)
        ['toImmortal', TO_IMMORTAL],
        ['charToResource', /\bchange the character (?:in)?to a resource\b/i],
        ['newSkill', /\b(?:create|gain|take|learn|add|develop|make|choose)\b(?:(?!\bresources?\b)[^.]){0,40}?\bskill\b|\b(?:gain|create) (?:a|one) resource,? (?:or )?skill\b|\bto a new skill\b|\bteach you a skill\b/i],
        ['newResource', /\b(?:create|gain|add|acquire|take)\b(?:(?!\blose\b)[^.]){0,40}?\bresources?\b|\bto a new resource\b|\bfor two (?:\w+\s)?resources\b/i],
        ['newCharacter', /\bcreate\b(?:(?!\bexperience\b)[^.]){0,30}?\b(?:characters?|mortals?|immortals?)\b/i],
        ['mark', /\b(?:gain|create|take|receive)\b[^.]{0,25}?\bmark\b/i],
        ['loseMark', /\b(?:remove|lose|erase) (?:a|one|any|your)?\s*mark\b/i],
        ['memory', /\blose a memory slot\b|\b(?:strike ?out|lose|forget|erase|regain) (?:a|an|one|two|three|any|your)?\s*(?:(?!(?:nouns?|verbs?|experiences?|sentences?)\b)\w+\s){0,4}memor(?:y|ies)\b|\bconvert(?:ing)? (?:a|an|one)?\s*(?:\w+\s)?memory\b|\b(?:gain|get) back\b[^.]{0,20}\bmemory\b/i],
        // rewriting the words of a Memory (or starring it): opens its sheet
        ['editMemory', /\b(?:change|modify|swap|draw a star)\b[^.?!]{0,40}\bmemor(?:y|ies)\b|\bmemory and modify\b|\berase the first sentence\b|\b(?:nouns|verbs)\b[^.]{0,40}\bmemor|\bswap two verbs\b|\bexperience from a memory\b/i],
        // rewriting a trait in place
        ['editTrait', /\bdegrade a resource\b|\brewrite any (?:un)?checked skill\b|\bbreak a resource\b|\bchange one (?:checked or unchecked )?skill\b|\bmake an enemy character into a friend\b|\breplace an existing mark\b/i],
        ['gainSlot', /\b(?:create|gain) an? (?:additional |extra |new )?memory slot\b/i],
        ['rename', /\bnew name\b/i],
        ['dreamland', /\babandon this earth\b/i],
        ['unaging', /\bis un-?aging\b/i]
    ];

    // "Create a mortal if none are available" / "If you have no living
    // Characters, … create …" only applies when there is nobody to kill — the
    // Kill picker's "+ New mortal Character" row covers it, so such a Prompt
    // gets no separate new-Character step. (Without a kill, e.g. 3a, it stays.)
    var CONDITIONAL_CREATE = /[^.]*\b(?:if none (?:are|is) available|if you have no (?:living )?characters?)\b[^.]*\.?/gi;

    function promptActions(text) {
        var t = String(text || '');
        var out = [];
        PROMPT_ACTIONS.forEach(function (pa) {
            if (pa[1].test(t)) out.push(pa[0]);
        });
        var ncRx = PROMPT_ACTIONS.filter(function (pa) { return pa[0] === 'newCharacter'; })[0][1];
        function drop(a) { var i = out.indexOf(a); if (i !== -1) out.splice(i, 1); }
        if (out.indexOf('kill') !== -1 && out.indexOf('newCharacter') !== -1 &&
            !ncRx.test(t.replace(CONDITIONAL_CREATE, ''))) drop('newCharacter');
        // "Create an immortal Character from an existing mortal" is a conversion.
        if (out.indexOf('toImmortal') !== -1 && !ncRx.test(t.replace(TO_IMMORTAL_SENT, ''))) drop('newCharacter');
        // "Strikeout all mortal Characters" is its own step, not a single kill.
        if (out.indexOf('allMortals') !== -1 && !/\bkill\b/i.test(t.replace(/[^.]*\bstrike ?out all mortal[^.]*\.?/gi, ''))) drop('kill');
        return out;
    }

    // Appendix One entries the general reader gets wrong, checked one by one
    // (keys: alternative id + tier, or "start" + letter). `add`/`drop` adjust
    // the steps; `flags` override promptFlags.
    var ALT_FIXES = {
        '5c': { add: ['newCharacter'] }, '12c': { add: ['newSkill', 'newResource'] },
        '15b': { add: ['newResource'] }, '17a': { add: ['mark', 'editTrait'] },
        '26a': { drop: ['newResource'] }, '28a': { add: ['newResource'] },
        '37a': { add: ['newResource'] }, '37b': { drop: ['mark'], add: ['loseMark', 'editTrait'] },
        '38a': { add: ['toImmortal', 'allMortals'] }, '40b': { add: ['rename'] },
        '46b': { flags: { noExperience: true } }, '134a': { flags: { keepForever: true } }, '48a': { add: ['kill'] },
        '48b': { add: ['memory'] }, '50a': { add: ['newCharacter'] },
        '51a': { add: ['editMemory'] }, '51c': { add: ['editMemory'] },
        '53c': { add: ['lose'] }, '55c': { add: ['kill', 'addD6'] },
        '58a': { add: ['newCharacter', 'lose'] }, '59b': { add: ['editMemory'] },
        '61b': { add: ['lose'] }, '65b': { add: ['kill'], drop: ['newCharacter'] },
        '66b': { add: ['kill'], drop: ['newCharacter'] }, '68c': { add: ['rename'] },
        '69c': { add: ['editMemory'] }, '70c': { add: ['kill'] },
        '74c': { add: ['loseSkill'] }, '75b': { add: ['newResource'] },
        '77a': { drop: ['lose'], add: ['reverseMark'] }, '78a': { add: ['kill'] },
        '80a': { add: ['newCharacter'] }, '85a': { add: ['lose'] },
        '88a': { add: ['kill'] }, '88e': { add: ['lose'] },
        '91c': { add: ['loseMark'] }, '106b': { add: ['newSkill', 'kill'] },
        '106c': { add: ['rename'] }, '117a': { add: ['loseMark'] },
        '127a': { add: ['newCharacter'] }, '132a': { add: ['newCharacter'] },
        '133a': { add: ['newCharacter'] }, 'startD': { add: ['allMortals'] },
        'endE': { add: ['gainSlot3', 'newCharacter', 'newSkill', 'newResource'] }
    };
    // Steps for an Appendix One entry: the general reader plus ALT_FIXES[key].
    function altActions(text, key) {
        var out = promptActions(text), fx = ALT_FIXES[key];
        if (!fx) return out;
        (fx.drop || []).forEach(function (a) { var i = out.indexOf(a); if (i !== -1) out.splice(i, 1); });
        (fx.add || []).forEach(function (a) { if (out.indexOf(a) === -1) out.push(a); });
        // Alt-only steps (reverseMark, addD6) go last.
        var order = PROMPT_ACTIONS.map(function (pa) { return pa[0]; }).concat(['reverseMark', 'addD6', 'gainSlot3']);
        return out.sort(function (x, y) { return order.indexOf(x) - order.indexOf(y); });
    }
    function altFlags(text, key) {
        var f = promptFlags(text), fx = ALT_FIXES[key];
        if (fx && fx.flags) Object.keys(fx.flags).forEach(function (k) { f[k] = fx.flags[k]; });
        return f;
    }

    // Things a Prompt says about the night that are not steps.
    //   noExperience — "Do not create an Experience about this" (24b, 37a, 43b, 54b)
    //   diaryKeep    — the Experience may go "directly into a Diary" (43c)
    function promptFlags(text) {
        var t = String(text || '');
        return {
            noExperience: /\bdo not create (?:a new |an |a )?experience\b/i.test(t),
            diaryKeep: /\bdirectly into a diary\b/i.test(t),
            keepForever: false
        };
    }

    // The Night sky ages with the story: four eras across the 80 Prompts.
    // Purely atmospheric — the rules never date a Prompt.
    var ERAS = [
        { key: 'candle', name: 'Candle and stone' },
        { key: 'lantern', name: 'Lanterns' },
        { key: 'gas', name: 'Gaslight' },
        { key: 'electric', name: 'Electric light' }
    ];
    function eraFor(prompt) {
        var p = Math.max(0, Math.min(80, Number(prompt) || 0));
        var i = p <= 20 ? 0 : p <= 40 ? 1 : p <= 60 ? 2 : 3;
        return { index: i, key: ERAS[i].key, name: ERAS[i].name };
    }

    // Pick a line-art vignette for a Prompt card from what the Prompt is about.
    // Only the story sentences count: sentences that are pure bookkeeping
    // ("Kill a Character.", "Create a Skill…") would otherwise make every card
    // a grave or a book. Order = most specific first; 'moon' is the default.
    var VIGNETTES = [
        ['sea', /\b(sea|seas|ship|ships|ocean|boat|shore|voyage|sail|harbou?r|river|drown)\w*/i],
        ['fire', /\b(fire|fires|burn\w*|flame\w*|ash|ashes|blaze)\b/i],
        ['church', /\b(church\w*|god|gods|faith|priest\w*|holy|relig\w*|monaster\w*|temple|cult|pray\w*|saint)\b/i],
        ['crown', /\b(power|king\w*|queen|lord\w*|throne|empire|army|armies|war|wars|noble\w*|rule[rs]?)\b/i],
        ['coin', /\b(wealth\w*|money|gold|coin\w*|trade|treasure|valuable|antique|fortune|rich\w*|debt)\b/i],
        ['book', /\b(book\w*|diary|letter\w*|writ\w*|read\w*|scroll\w*|library|record\w*|journal)\b/i],
        ['city', /\b(city|cities|town\w*|village\w*|street\w*|market\w*|society|crowd\w*)\b/i],
        ['road', /\b(travel\w*|journey\w*|flee\w*|fled|road\w*|exile\w*|wander\w*|leave|left|away|hide|hiding)\b/i],
        ['blood', /\b(blood\w*|feed\w*|fed|hunger|hungry|drink\w*|bite|thirst\w*|prey)\b/i],
        ['grave', /\b(die|dies|died|death|dead|grave\w*|murder\w*|bur(y|ied)|corpse\w*|tomb\w*|kill\w*)\b/i],
        ['eye', /\b(secret\w*|dream\w*|curse\w*|ritual\w*|cabal|ceremon\w*|supernatural|entity|occult|magic\w*|prophec\w*|vision\w*)\b/i],
        ['mirror', /\b(body|bodies|trait|horror\w*|nature|reflection|mirror|monster\w*|face|skin|appearance|yourself|self|control|change[sd]?)\b/i],
        ['bat', /\b(immortal\w*|vampire\w*|hunt\w*|hounded|crime\w*|reveng\w*|duel\w*|outcast\w*|escape\w*|predator\w*)\b/i],
        ['person', /\b(love\w*|lover\w*|friend\w*|child\w*|family|loved one|companion\w*|someone|stranger|mortal\w*|serv\w*|betray\w*|prot[eé]g[eé]|all(y|ies)|enem\w*|people|victim\w*|brother|sister|mother|father)\b/i]
    ];
    // A sentence that *starts* with a game instruction is bookkeeping.
    var BOOKKEEPING = /^\s*(create|kill|check|uncheck|lose|gain|take|strike|cross|convert|add|remove|erase|forget|regain|restore|replace|if you|if there|you may|move|skip|roll|return|go to|the game is over|lower|raise|discard)\b/i;

    function promptVignette(text) {
        var t = String(text || '');
        var story = t.split(/(?<=[.!?])\s+/).filter(function (s) { return !BOOKKEEPING.test(s); }).join(' ');
        var src = story.trim() ? story : t;
        for (var i = 0; i < VIGNETTES.length; i++) if (VIGNETTES[i][1].test(src)) return VIGNETTES[i][0];
        return 'moon';
    }

    // --- Save-state shape + validation (pure; shared with the app & tests) ----

    var SAVE_VERSION = 2;

    function genId() {
        return 'e' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
    }

    // A complete, empty v2 state.
    function defaultState() {
        return {
            version: SAVE_VERSION,
            maxMemories: 5,
            maxDiary: 4,
            currentPrompt: 0,
            nextPrompt: 0,
            rewrittenEnding: '',
            alts: {},
            reverseMark: '',
            nextRollAdd: false,
            season: 1,
            promptVisits: {},
            futureTriggers: [],
            namesHistory: [],
            turnCount: 0,
            rollsSinceOldAge: 0,
            rollsSinceBackup: 0,
            gameOver: false,
            rollHistory: [],
            journalHistory: [],
            currentName: '',
            boxedExp: '',
            currentJournal: '',
            activeTab: 'play', // last-viewed tab (play|character|diary|journal)
            skills: [],      // { id, text, lost, checked }
            resources: [],   // { id, text, lost, isDiary? }
            characters: [],  // { id, text, type: 'Mortal'|'Immortal', doom, lost }
            marks: [],       // { id, text, lost }
            memories: [],    // { id, theme, experiences[], memState, lost }
            diary: [],       // same shape as memories
            settings: {},
            turn: { stage: 'roll', done: [] },
            display: {
                promptResult: 'Awaiting First Roll...',
                rollDetails: '',
                promptText: 'Your prompt narrative will appear here.'
            }
        };
    }

    // Normalize a Memory/Diary entry: compact experiences (≥1, trailing empties
    // trimmed), and fill id/theme/memState/lost.
    function normMem(m) {
        m = m || {};
        var exps = Array.isArray(m.experiences) ? m.experiences.slice() : [];
        while (exps.length > 1 && exps[exps.length - 1] === '') exps.pop();
        if (exps.length === 0) exps.push('');
        return {
            id: m.id || genId(),
            theme: m.theme || '',
            experiences: exps,
            memState: m.memState || 'normal',
            lost: !!m.lost
        };
    }

    // Validate/repair an arbitrary parsed object into a complete v2 state.
    function normalizeState(d) {
        var s = Object.assign(defaultState(), d || {});
        s.version = SAVE_VERSION;
        s.skills = (s.skills || []).map(function (x) {
            return { id: x.id || genId(), text: x.text || '', lost: !!x.lost, checked: !!x.checked };
        });
        s.resources = (s.resources || []).map(function (x) {
            var r = { id: x.id || genId(), text: x.text || '', lost: !!x.lost };
            if (x.isDiary) r.isDiary = true; // the auto-managed Diary Resource (A6)
            if (x.loseFirst) r.loseFirst = true; // 10b: lost first to an immortal
            return r;
        });
        s.marks = (s.marks || []).map(function (x) {
            return { id: x.id || genId(), text: x.text || '', lost: !!x.lost };
        });
        s.characters = (s.characters || []).map(function (x) {
            return {
                id: x.id || genId(),
                text: x.text || '',
                type: x.type === 'Immortal' ? 'Immortal' : 'Mortal',
                doom: x.doom || 0,
                lost: !!x.lost,
                unaging: !!x.unaging // 51c: still mortal, never dies of old age
            };
        });
        s.memories = (s.memories || []).map(normMem);
        s.diary = (s.diary || []).map(normMem);
        s.settings = s.settings || {};
        s.display = Object.assign(defaultState().display, s.display || {});
        // Use the SAVED turn (not defaultState's), so pre-ritual saves resume at the Prompt.
        s.turn = normTurn(d && d.turn, s.currentPrompt);
        // 48c's "return to Prompt 10": the next move goes there instead of a roll.
        var np = parseInt(s.nextPrompt, 10);
        s.nextPrompt = np >= 1 && np <= 80 ? np : 0;
        // 10b: an ending rewritten while holding the artifact.
        s.rewrittenEnding = typeof s.rewrittenEnding === 'string' ? s.rewrittenEnding : '';
        // Appendix One swaps: { promptNum: { kind, id, visit? } }
        var alts = {};
        if (s.alts && typeof s.alts === 'object') Object.keys(s.alts).forEach(function (k) {
            var v = s.alts[k];
            if (v && (v.kind === 'alt' || v.kind === 'start' || v.kind === 'end') && v.id != null) {
                alts[k] = { kind: v.kind, id: String(v.id) };
                if (v.visit) alts[k].visit = Number(v.visit) || 1;
            }
        });
        s.alts = alts;
        // Lasting dice rules from Appendix One: 77a (time runs backwards while
        // a Mark lasts) and 55c (add the d6 on the next roll).
        s.reverseMark = typeof s.reverseMark === 'string' ? s.reverseMark : '';
        s.nextRollAdd = s.nextRollAdd === true;
        // Alt. ending E starts a second "season" (and so on).
        s.season = Math.max(1, Math.floor(Number(s.season)) || 1);
        return s;
    }

    // --- The night's ritual (turn stages) ------------------------------------
    // Each Prompt is played as a short sequence of full-screen beats:
    //   roll → reveal (read the Prompt) → obey (do what it asks) → write →
    //   remember (keep it in a Memory) → back to roll.
    // `obey` is skipped when the Prompt asks for no bookkeeping.
    // obey = what the Prompt takes or changes (done before writing, so the
    // loss is part of the story); gain = what it creates "to reflect this"
    // (named after writing, from the answer).
    var STAGES = ['roll', 'reveal', 'obey', 'write', 'gain', 'remember'];
    var GAIN_ACTIONS = ['newSkill', 'newResource', 'newCharacter', 'mark', 'gainSlot', 'reverseMark', 'gainSlot3'];

    // Split promptActions() keys into the two beats.
    function splitActions(actions) {
        var out = { loss: [], gain: [] };
        (actions || []).forEach(function (a) {
            (GAIN_ACTIONS.indexOf(a) !== -1 ? out.gain : out.loss).push(a);
        });
        return out;
    }

    // Repair a saved turn. Saves from before the ritual have none: a game that
    // has started resumes at the Prompt (reveal), a new one at the roll.
    function normTurn(t, currentPrompt) {
        t = t || {};
        var stage = STAGES.indexOf(t.stage) !== -1 ? t.stage : (currentPrompt > 0 ? 'reveal' : 'roll');
        if (!(currentPrompt > 0)) stage = 'roll';
        var done = Array.isArray(t.done) ? t.done.filter(function (x) { return typeof x === 'string'; }) : [];
        return { stage: stage, done: done };
    }

    function nextStage(stage, hasLoss, hasGain) {
        if (stage === 'roll') return 'reveal';
        if (stage === 'reveal') return hasLoss ? 'obey' : 'write';
        if (stage === 'obey') return 'write';
        if (stage === 'write') return hasGain ? 'gain' : 'remember';
        if (stage === 'gain') return 'remember';
        return 'roll';
    }

    function prevStage(stage, hasLoss, hasGain) {
        if (stage === 'remember') return hasGain ? 'gain' : 'write';
        if (stage === 'gain') return 'write';
        if (stage === 'write') return hasLoss ? 'obey' : 'reveal';
        if (stage === 'obey') return 'reveal';
        return stage; // roll/reveal have nothing before them within a night
    }


    // =====================================================================
    // So You've Met a Thousand Year Old Vampire ("SYMA") — the second game.
    // Pure rules helpers: reading a Prompt option's instructions, the
    // Change rule (only an Arc's bottom Experience can be Changed), Prompt
    // travel over the 95-Prompt book, the Coffin, and the optional Worm.
    // Everything is *guided*: these helpers describe what the text asks;
    // the app shows it and the player decides.
    // =====================================================================
    var SYMA_TYPES = ['life', 'trust', 'secret', 'strength', 'betrayal'];
    var SYMA_PROMPTS = 95;
    var NUM_WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
        eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
        sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50 };

    function numWord(w) {
        if (w == null) return 0;
        var k = String(w).toLowerCase();
        if (/^\d+$/.test(k)) return parseInt(k, 10);
        return NUM_WORDS[k] || 0;
    }

    // Experience types named in a phrase, in order, without repeats.
    function symaTypesIn(s) {
        var out = [];
        String(s || '').replace(/\b(lifes?|trusts?|secrets?|strengths?|betrayals?)\b/gi, function (m) {
            var t = m.toLowerCase().replace(/s$/, '');
            if (t === 'lif') t = 'life';
            if (out.indexOf(t) === -1) out.push(t);
            return m;
        });
        return out;
    }

    function sentences(text) {
        return String(text || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/);
    }

    // "Change a Life or Trust into a Betrayal or a Secret" → { from: [...], to: [...] }.
    // "any Experience"/"anything" on the left means any type ('any').
    // Also reads "Begin a New Arc with a Trust or a Secret" → { newArc: true, to }.
    function symaParseChanges(text) {
        var out = [];
        sentences(text).forEach(function (sen) {
            var m = sen.match(/\b(?:change|turn)\s+((?:a|an|any|anything|and)\b.*)$/i);
            if (m && !/\bstrike through\b/i.test(sen) && (symaTypesIn(m[1]).length || /\bany(thing)?\b/i.test(m[1]))) {
                // 29b's "Change a Truth or a Secret…": the book's slip for Trust.
                var whole = m[1].replace(/\bTruth\b/g, 'Trust');
                // "Change a Betrayal to a Life or a Secret to a Betrayal" (56a):
                // two Changes, either one may be made.
                var pair = whole.match(/^(.*?\s(?:into|to)\s+(?:a|an)\s+[A-Za-z]+)\s+or\s+((?:a|an)\s+[A-Za-z]+\s+(?:into|to)\s.*)$/i);
                (pair ? [pair[1], pair[2]] : [whole]).forEach(function (body) {
                var parts = body.split(/\s+(?:into|to)\s+/);
                var fromPart, toPart;
                if (parts.length > 1) { fromPart = parts[0]; toPart = parts.slice(1).join(' to '); }
                else {
                    var all = symaTypesIn(body);
                    if (all.length < 2) return;
                    out.push({ from: all.slice(0, -1), to: [all[all.length - 1]] });
                    return;
                }
                var from = /\bany(thing)?\b|\band experience\b|^\s*an? experience\b/i.test(fromPart) && !symaTypesIn(fromPart).length
                    ? 'any' : symaTypesIn(fromPart);
                var to = /\bany (?:other )?(?:sort|type|kind|experience)\b/i.test(toPart) || /\banything\b/i.test(toPart) ? 'any' : symaTypesIn(toPart);
                if ((from === 'any' || from.length) && (to === 'any' || to.length)) out.push({ from: from, to: to });
                });
                return;
            }
            var a = sen.match(/\b(?:Begin|Create|Start)\s+(?:a\s+new|a|an|another)\s+(?:New\s+)?Arc\b(.*)$/i);
            if (a) {
                var types = symaTypesIn(a[1]);
                out.push({ newArc: true, from: null, to: types.length ? types : 'any' });
            }
        });
        return out;
    }

    // Everything else an option asks for, as flags and numbers the app can
    // turn into tappable steps. Nothing here changes state.
    function symaEffects(text) {
        var t = String(text || '').replace(/\s+/g, ' ');
        var e = { skulls: 0, removeSkulls: 0, coffin: /\bCheck(?:ing)? the Coffin\b/i.test(t),
            story: /\bTells? (?:a|A|the) Story\b|\bTell a Story\b/.test(t), relSkulls: [], createRel: null,
            ending: /\bEnd the game\b|\bthe game is over\b|\byou may end the game\b|\bend the game\b/i.test(t),
            rtn: null, lasting: /\bfor the rest of the game\b|\btil the end of the game\b|\bfrom now (?:on|until)\b|\bevery time\b|\bif you ever\b|\bever (?:has|have) to\b|\bin a future\b|\bwith each successive Prompt\b|\bcontinue until\b|\bAll Experiences added to this Arc\b/i.test(t),
            setSkullsD10: /\bset your Skull count\b/i.test(t), addD6: /\bplace it in the Coffin alongside\b/i.test(t),
            rollFrom: 0, goBack3d10: /\broll the ten-sided die three times\b/i.test(t), goTo: 0, proxy: /\bin lieu of Checking the Coffin for yourself\b/i.test(t) };
        // Skulls to take now — not ones promised for later ("if you ever…",
        // "the next Betrayal in the next four Prompt rolls…").
        // A sentence promised for later, and a "Give them…" that follows one
        // (25b: "During the next Prompt the item will fall into the hands of a
        // Relationship. Give them five Skulls."), or "…create … at that time" (75b).
        var sens = sentences(t), deferred = [];
        sens.forEach(function (sen, i) {
            deferred[i] = /\bif you ever\b|\bnext\b[^.]*\bPrompt|\bfuture\b|\bat that time\b/i.test(sen) ||
                (i > 0 && deferred[i - 1] && /^\s*(?:Give|Add)\s+(?:them|him|her|it)\b/i.test(sen));
        });
        var now = sens.filter(function (sen, i) { return !deferred[i]; }).join(' ');
        // "If you lie or use violence Take a Skull." / "Take a Skull if something
        // dangerous happens." — the condition, so the step can say so.
        // Only when every sentence asking for it is conditional; a condition
        // that itself mentions the Coffin (16c "die during a Check the Coffin")
        // or one about the outcome ("if they PASS the test then…", 40c) isn't.
        function condOf(sen, verb) {
            var m = sen.match(/^\s*If\s+(.+?)(?:,|\s+then\b|\s+(?=(?:take|check|add|give|change|remove)\b))/i) ||
                sen.match(new RegExp('^\\s*' + verb + '\\b[^.]*?,?\\s+if\\s+([^.]+?)\\.?\\s*$', 'i'));
            return m && !/\bCoffin\b|\bthen\b|\b(?:a|an|the|to|during|of)\s*$/i.test(m[1]) ? m[1] : '';
        }
        e.cond = { skulls: '', coffin: '' };
        var sk = [], cf = [];
        sens.forEach(function (sen, i) {
            if (deferred[i]) return;
            var took = false;
            sen.replace(/\btake (a|an|one|two|three|four|five|six|\d+) skulls?\b/gi, function (m, n) { e.skulls += numWord(n); took = true; return m; });
            if (took) sk.push(condOf(sen, 'take'));
            if (/\bCheck(?:ing)? the Coffin\b/i.test(sen)) cf.push(condOf(sen, 'check'));
        });
        if (sk.length && sk.every(Boolean)) e.cond.skulls = sk[sk.length - 1];
        if (cf.length && cf.every(Boolean)) e.cond.coffin = cf[cf.length - 1];
        t.replace(/\b(?:remove|lose) (a|one|two|three|\d+) skulls?\b/gi, function (m, n) { e.removeSkulls += numWord(n); return m; });
        // 36c: "Set your own Skulls to three."
        var ss = t.match(/\bSet your (?:own )?Skulls to (\w+)/i);
        e.setSkulls = ss ? numWord(ss[1]) : 0;
        // 51c: "Erase a Relationship; they never existed."
        e.eraseRel = /\bErase a Relationship\b/i.test(t);
        // 59a: a Relationship sent to safety "will accrue no more Skulls and cannot be taken by the Vampire".
        e.sendAway = /\baccrue no more Skulls\b/i.test(t);
        // 26b: "Remove all Skulls from that Relationship".
        e.clearRelSkulls = /\bremove all (?:of )?(?:the |their )?Skulls from (?:that|a|the|one) Relationship\b/i.test(now);
        // 36a: "Create an Unusual Relationship and give them six Skulls" — the new
        // person starts with them, rather than a separate step.
        var cs = now.match(/\b(?:create|make)\b[^.]*?\bRelationship\b[^.]*?\b(?:and\s+)?give (?:them|him|her|it) (a|an|one|two|three|four|five|six|seven|eight|nine|ten|\d+) Skulls?\b/i);
        e.createSkulls = cs ? numWord(cs[1]) : 0;
        var relText = cs ? now.replace(cs[0], '') : now;
        if (/\bgive (?:them|it|him|her) that many Skulls\b/i.test(relText)) e.relSkulls.push({ n: 'd10', each: false });
        relText.replace(/\b(add|give)\s+(?:(that|the|this|each|every|all|a|them|him|her|it)\s+(?:relationships?\s+)?)?(a|an|one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+skulls?(?:\s+to\s+(each|every|all|that|the|this|a)\b)?/gi,
            function (m, verb, who1, n, who2) {
                var who = (who2 || who1 || '').toLowerCase();
                e.relSkulls.push({ n: numWord(n), each: /each|every|all/.test(who) });
                return m;
            });
        relText.replace(/\bsubtract (a|one|two|three|\d+) skulls? from\b/gi, function (m, n) { e.relSkulls.push({ n: -numWord(n), each: false }); return m; });
        // "Create a Relationship", "Create a dangerous Unusual, or Supernatural
        // Relationship", "Create what seems to be a Mundane Relationship"…
        // Every Relationship the text asks for, in order: "Create … Relationship",
        // 36c's "Make … into a … Relationship", "introduces/introducing …" (1c, 7c,
        // 73c). The first is `createRel`; a second (73c's device, 1c's "two new
        // Relationships") is `createRel2`.
        var found = [];
        [/\bcreate\b(?!\s+(?:a\s+new\s+|an?\s+)?Arc\b)([^.]{0,60}?)\bRelationships?\b/gi,
            /\bMake\b[^.]{0,60}?\binto an? ([^.]{0,30}?)\bRelationship\b/gi,
            /\bintroduc(?:es|ing)\s+([^.]{0,40}?)\bRelationships?\b/gi].forEach(function (re) {
            var m;
            while ((m = re.exec(now))) found.push({ at: m.index, words: m[1] });
        });
        found.sort(function (a, b) { return a.at - b.at; });
        var kindsOf = function (w) {
            var ks = (w.match(/\b(mundane|unusual|supernatural)\b/gi) || []).map(function (k) { return k.toLowerCase(); });
            return ks.length ? ks.filter(function (k, i) { return ks.indexOf(k) === i; }) : ['any'];
        };
        if (found.length) e.createRel = kindsOf(found[0].words);
        e.createRel2 = found.length > 1 ? kindsOf(found[1].words) : found.length && /\btwo\b/i.test(found[0].words) ? e.createRel : null;
        var rt = t.match(/\breturn to Prompt (\w+)/i) || t.match(/\bgo back to Prompt (\w+)/i);
        if (rt) e.goTo = numWord(rt[1]);
        if (/\bReturn to Normal\b/.test(t)) e.rtn = e.goTo || true;
        // "Strike through any earlier Strength and replace it with a Trust…" (70a)
        var sr = t.match(/\bStrike through any earlier (\w+) and replace it with\b(.*?)(?:\.|$)/i);
        e.strikeReplace = sr ? { from: symaTypesIn(sr[1]), to: symaTypesIn(sr[2]) } : null;
        e.noWrite = /\bDo not write a new Experience\b|\bWrite no response\b/i.test(t);
        // 36c: "Begin counting at Prompt Fifteen when you roll for your next Prompt."
        var cf = t.match(/\bBegin counting at Prompt (\w+) when you roll\b/i);
        e.countFrom = cf ? numWord(cf[1]) : 0;
        var rf = t.match(/\bbegin counting from Prompt (\w+)/i);
        if (rf) e.rollFrom = numWord(rf[1]);
        return e;
    }

    // Timed instructions a Prompt leaves behind, so the app can remind the
    // player on the right night(s). Kinds: 'span' (the next n Prompts),
    // 'at' (n Prompts from now / once n have passed), 'zero' (the next roll
    // of zero), 'story' (the next time the Vampire Tells a Story). "For the
    // rest of the game" is a lasting rule, handled elsewhere.
    function symaReminders(text) {
        var out = [], all = sentences(text);
        all.forEach(function (sen, i) {
            var s = sen.trim(), m;
            // 25b: "…fall into the hands of a Relationship. Give them five Skulls."
            if (all[i + 1] && /^\s*(?:Give|Add)\s+(?:them|him|her|it)\b/i.test(all[i + 1])) s += ' ' + all[i + 1].trim();
            if (!s || /\byour next Prompt\b/i.test(s)) return;
            if (/\bnext time your roll equals zero\b/i.test(s)) { out.push({ kind: 'zero', n: 0, text: s }); return; }
            if (/\bnext time the Vampire Tells A Story\b/i.test(s)) { out.push({ kind: 'story', n: 0, text: s }); return; }
            if ((m = s.match(/\b(\w+) Prompts from now\b/i)) || (m = s.match(/\bat least (\w+) Prompts have passed\b/i))) {
                var at = numWord(m[1]);
                if (at) out.push({ kind: 'at', n: at, text: s });
                return;
            }
            if ((m = s.match(/\b(?:next|at least|within(?: the next)?|over the next)\s+(few|several|\w+)\s+Prompts?(?:\s+rolls)?\b/i)) && (/Prompts\b|Prompt rolls\b/i.test(m[0]))) {
                var n = /few|several/i.test(m[1]) ? 3 : numWord(m[1]);
                if (n) out.push({ kind: 'span', n: n, text: s });
                return;
            }
            if (/\b(?:during|in|over) the next Prompt\b/i.test(s)) out.push({ kind: 'span', n: 1, text: s });
        });
        return out;
    }

    // Shared-Vampire play: whose turn is next — the next player round the
    // table whose story hasn't ended (wrapping), or -1 if nobody is left.
    function symaNextTurn(players, cur) {
        var n = (players || []).length;
        for (var k = 1; k <= n; k++) {
            var i = ((cur || 0) + k) % n;
            if (!players[i].out) return i;
        }
        return -1;
    }

    // Entries per Prompt: 1–85 have a/b/c, 86–93 two, 94–95 one.
    function symaEntriesFor(n) { return n <= 85 ? 3 : n <= 93 ? 2 : 1; }

    // Where a roll lands. `move` is d10−d6 (or whatever the player rolled);
    // before the first Prompt the count starts at `start` (5, or 1 for an
    // especially bloody game). A used-up Prompt passes you on to the next.
    function symaNextPrompt(current, move, visits, start) {
        var base = current > 0 ? current : (start || 5);
        var n = Math.max(1, Math.min(SYMA_PROMPTS, base + move));
        visits = visits || {};
        while (n < SYMA_PROMPTS && (visits[n] || 0) >= symaEntriesFor(n)) n++;
        return n;
    }

    // The entry letter for a landing: first visit 'a', then 'b', then 'c'.
    function symaTier(visitsBefore) { return ['a', 'b', 'c'][Math.max(0, Math.min(2, visitsBefore || 0))]; }

    // Arcs whose bottom Experience can be Changed by `from` ('any' or types).
    function symaEligibleArcs(arcs, from) {
        return (arcs || []).filter(function (a) {
            var last = a.exps && a.exps[a.exps.length - 1];
            if (!last) return false;
            return from === 'any' || (from || []).indexOf(last.type) !== -1;
        }).map(function (a) { return a.id; });
    }

    // Check the Coffin: the hidden dice (normally one d10, plus a d6 after
    // Prompt 83b) against the Skulls. Lower than the Skulls ends that story.
    function symaCoffin(dice, skulls) {
        var total = (dice || []).reduce(function (a, b) { return a + (Number(b) || 0); }, 0);
        return { total: total, fail: total < (Number(skulls) || 0) };
    }

    // A generic Worm (Appendix VI): `len` cells, two bracketed scenes, three
    // time jumps, three arrows back to earlier cells, and a clitellum.
    var WORM_SCENES = ['One long night', 'A single conversation', 'The same place', 'A journey', 'A gathering', 'One storm'];
    var WORM_TIMES = ['Seconds later', 'The next day', 'A season turns', 'Months pass', 'Years pass'];
    function symaWorm(len, rng) {
        rng = rng || Math.random;
        len = Math.max(20, Math.min(40, len || 24));
        function pick(a) { return a[Math.floor(rng() * a.length)]; }
        function int(lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
        var cs = int(4, 8);
        var w = { len: len, events: [], brackets: [], times: [], arrows: [], clitellum: { start: cs, end: cs + 2, note: '' } };
        var b1 = int(cs + 4, Math.floor(len / 2)), b2 = int(Math.floor(len / 2) + 2, len - 5);
        w.brackets.push({ start: b1, end: b1 + int(1, 3), note: pick(WORM_SCENES) });
        w.brackets.push({ start: b2, end: b2 + int(1, 3), note: pick(WORM_SCENES) });
        var used = {};
        while (w.times.length < 3) {
            var at = int(2, len - 2);
            if (used[at]) continue;
            used[at] = 1;
            w.times.push({ at: at, note: pick(WORM_TIMES) });
        }
        while (w.arrows.length < 3) {
            var from = int(6, len - 1), to = int(1, from - 3);
            if (w.arrows.some(function (a) { return a.from === from; })) continue;
            w.arrows.push({ from: from, to: to });
        }
        w.times.sort(function (a, b) { return a.at - b.at; });
        w.arrows.sort(function (a, b) { return a.from - b.from; });
        return w;
    }

    // What the Worm says about cell `i` (1-based).
    // Repair a Worm (generated or hand-made): cells inside 1..len, brackets in
    // order, arrows pointing back, no duplicates. The book suggests 20–40
    // cells; the editor allows 10–60. Missing parts are simply absent.
    function symaWormNormalize(w) {
        if (!w) return null;
        var len = Math.max(10, Math.min(60, Math.round(Number(w.len) || 24)));
        function cell(n) { n = Math.round(Number(n)); return n >= 1 && n <= len ? n : 0; }
        function note(t) { return String(t == null ? '' : t).trim().slice(0, 140); }
        var out = { len: len, events: [], brackets: [], times: [], arrows: [], clitellum: null };
        (w.events || []).forEach(function (e) { var at = cell(e.at); if (at && note(e.note)) out.events.push({ at: at, note: note(e.note) }); });
        (w.brackets || []).forEach(function (b) {
            var a = cell(b.start), z = cell(b.end);
            if (!a || !z) return;
            out.brackets.push({ start: Math.min(a, z), end: Math.max(a, z), note: note(b.note) || 'One scene' });
        });
        (w.times || []).forEach(function (t) { var at = cell(t.at); if (at && note(t.note)) out.times.push({ at: at, note: note(t.note) }); });
        (w.arrows || []).forEach(function (a) {
            var f = cell(a.from), to = cell(a.to);
            if (!f || !to || f === to) return;
            var hi = Math.max(f, to), lo = Math.min(f, to);
            if (!out.arrows.some(function (x) { return x.from === hi && x.to === lo; })) out.arrows.push({ from: hi, to: lo, note: note(a.note) });
        });
        if (w.clitellum) {
            var c1 = cell(w.clitellum.start), c2 = cell(w.clitellum.end || w.clitellum.start);
            if (c1 && c2) out.clitellum = { start: Math.min(c1, c2), end: Math.max(c1, c2), note: note(w.clitellum.note) };
        }
        var by = function (k) { return function (a, b) { return a[k] - b[k]; }; };
        out.events.sort(by('at')); out.times.sort(by('at')); out.brackets.sort(by('start')); out.arrows.sort(by('from'));
        return out;
    }

    function symaWormCell(w, i) {
        if (!w) return null;
        var notes = [];
        if (w.clitellum && i >= w.clitellum.start && i <= w.clitellum.end) {
            notes.push({ kind: 'clitellum', text: w.clitellum.note || 'The clitellum: something changes for good.' });
        }
        (w.events || []).forEach(function (e) { if (e.at === i) notes.push({ kind: 'event', text: e.note }); });
        w.brackets.forEach(function (b) { if (i >= b.start && i <= b.end) notes.push({ kind: 'bracket', text: b.note }); });
        w.times.forEach(function (t) { if (t.at === i) notes.push({ kind: 'time', text: t.note }); });
        w.arrows.forEach(function (a) { if (a.from === i) notes.push({ kind: 'arrow', to: a.to, text: a.note || 'Something from night ' + a.to + ' returns.' }); });
        if (i === w.len) notes.push({ kind: 'end', text: 'The end of the Worm: the story ends here.' });
        return notes;
    }

    var api = {
        escapeHtml: escapeHtml,
        getTier: getTier,
        getPromptText: getPromptText,
        nextOpenPrompt: nextOpenPrompt,
        altText: altText,
        altChoices: altChoices,
        altActions: altActions,
        altFlags: altFlags,
        ALT_FIXES: ALT_FIXES,
        parseMarkdown: parseMarkdown,
        rollDice: rollDice,
        resolveTraitAction: resolveTraitAction,
        ladderApplies: ladderApplies,
        rollMeaning: rollMeaning,
        pickSuggestions: pickSuggestions,
        fillTemplate: fillTemplate,
        traitForms: traitForms,
        candleStates: candleStates,
        trackMarks: trackMarks,
        monogram: monogram,
        promptActions: promptActions,
        STAGES: STAGES,
        GAIN_ACTIONS: GAIN_ACTIONS,
        promptFlags: promptFlags,
        splitActions: splitActions,
        promptVignette: promptVignette,
        eraFor: eraFor,
        normTurn: normTurn,
        nextStage: nextStage,
        prevStage: prevStage,
        genId: genId,
        defaultState: defaultState,
        normMem: normMem,
        normalizeState: normalizeState,
        SAVE_VERSION: SAVE_VERSION,
        SYMA_TYPES: SYMA_TYPES,
        SYMA_PROMPTS: SYMA_PROMPTS,
        symaTypesIn: symaTypesIn,
        symaParseChanges: symaParseChanges,
        symaEffects: symaEffects,
        symaEntriesFor: symaEntriesFor,
        symaNextPrompt: symaNextPrompt,
        symaTier: symaTier,
        symaEligibleArcs: symaEligibleArcs,
        symaCoffin: symaCoffin,
        symaWorm: symaWorm,
        symaWormCell: symaWormCell,
        symaReminders: symaReminders,
        symaNextTurn: symaNextTurn,
        symaWormNormalize: symaWormNormalize
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api; // Node (tests)
    }
    root.TYOV = api; // Browser
})(typeof window !== 'undefined' ? window : globalThis);
