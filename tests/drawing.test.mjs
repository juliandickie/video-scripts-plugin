// Checks the drawing's script logic, and that SKILL.md, types.md and drawing.html agree.
// Run from the repo root: node tests/drawing.test.mjs
// Lives outside skills/, so the .skill file built from skills/video-scripts carries no test.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const read = f => readFileSync(new URL('../skills/video-scripts/' + f, import.meta.url), 'utf8');
const html = read('drawing.html'), types = read('types.md'), skill = read('SKILL.md');
const code = html.match(/<script>\n([\s\S]*?)<\/script>/)[1];

// Runs the drawing against stub elements and returns them by id.
function render(data, navigator = {}) {
  const els = {};
  const stub = () => ({ style: {}, innerHTML: '', setAttribute() {}, appendChild: c => c, addEventListener() {}, querySelectorAll: () => [], getBoundingClientRect: () => ({ width: 680 }) });
  const document = {
    documentElement: stub(),
    createElementNS: stub,
    getElementById: id => id === 'vs-data' ? { textContent: JSON.stringify(data) } : (els[id] ??= stub()),
  };
  vm.runInNewContext(code, { document, window: { addEventListener() {} }, getComputedStyle: () => ({ getPropertyValue: () => '' }), navigator });
  return els;
}
const scriptLines = els => [...els['vs-script'].innerHTML.matchAll(/<span class="t">(.*?)<\/span>/g)].map(m => m[1]);

// Suggestions: insert at the start, replace, two inserts after one line in order, a cut, and one left unticked.
const polish = render({
  stage: 'polish', type: 'method',
  lines: [{ text: 'A', part: 'pain' }, { text: 'B', part: 'payoff' }, { text: 'C' }, { text: 'D', part: 'cta' }],
  suggestions: [
    { op: 'replace', line: 1, text: 'A2', part: 'pain' },
    { op: 'insert', line: 0, text: 'Z', part: 'pain' },
    { op: 'insert', line: 2, text: 'M', part: 'method' },
    { op: 'insert', line: 2, text: 'N', part: 'how' },
    { op: 'replace', line: 3, text: '' },
    { op: 'replace', line: 4, text: 'D2', part: 'cta', on: false },
  ],
  openings: [{ text: 'x' }, { text: 'y' }],
  actions: [{ label: 'Final', prompt: 'Write my final script', withChoices: true }],
});
assert.deepEqual(scriptLines(polish), ['Z', 'A2', 'B', 'M', 'N', 'D']);
// Without sendPrompt, the hint still carries the choices.
assert.match(polish['vs-actions'].innerHTML, /Write my final script \(keep changes: 1, 2, 3, 4, 5; opening: 1\)/);

// An untagged greeting fails the opening check, and the first opening shows the script's own line 1.
const draft = render({ stage: 'draft', type: 'method', lines: [{ text: 'Hi' }, { text: 'P', part: 'pain' }], openings: [{ text: 'x' }, { text: 'y' }, { text: 'z' }] });
assert.match(draft['vs-score'].innerHTML, /! Hook in sentence 1/);
assert.equal(draft['vs-open'].innerHTML.match(/type="radio"/g).length, 3);
assert.match(draft['vs-open'].innerHTML, /margin-top:2px">Hi</);

// Every type renders in every stage without throwing.
for (const type of ['story', 'reframe', 'quick', 'method', 'expect'])
  for (const stage of ['learn', 'build', 'draft', 'polish', 'final']) render({ stage, type, lines: [{ text: 'L', part: 'cta' }] });

// The part keys and examples agree across the three files.
// JSON copies the data out of the sandbox, whose arrays fail deepEqual's prototype check.
const { TYPES, EX } = JSON.parse(JSON.stringify(vm.runInNewContext(code.slice(code.indexOf('const B='), code.indexOf('\nconst STAGES')) + ';({TYPES,EX})')));
const titles = { story: 'Story', reframe: 'Reframe', quick: 'Quick win', method: 'Method', expect: 'What to expect' };
for (const [k, title] of Object.entries(titles)) {
  const section = types.split(/\n## /).find(s => s.startsWith(title + '\n'));
  const keys = TYPES[k].beats.map(b => b.k);
  assert.deepEqual([...section.matchAll(/\(`(\w+)`\)/g)].map(m => m[1]), keys, `types.md keys for ${k}`);
  assert.deepEqual([...skill.match(new RegExp(title + ' uses (.*?)\\.'))[1].matchAll(/`(\w+)`/g)].map(m => m[1]), keys, `SKILL.md keys for ${k}`);
  const example = [...section.split('**Example.**')[1].matchAll(/^\d+\. (.*) \((\w+)\)$/gm)].map(m => [m[1], m[2]]);
  assert.deepEqual(example, EX[k].lines, `types.md example for ${k}`);
}

// Every file a skill file links to by name exists, so a client's packaged copy is never missing one.
for (const f of readdirSync(new URL('../skills/video-scripts/', import.meta.url)).filter(f => f.endsWith('.md'))) {
  for (const [, target] of read(f).matchAll(/\]\(([\w.-]+\.(?:md|html))\)/g)) {
    assert.ok(existsSync(new URL('../skills/video-scripts/' + target, import.meta.url)), `${f} links to missing ${target}`);
  }
}
// Every "section N of ahpra-rules.md" or "qld-real-estate-rules.md sections N and M" pointer names a section that exists.
const rules = /section (\d+) of (ahpra-rules|qld-real-estate-rules)\.md|(ahpra-rules|qld-real-estate-rules)\.md,? sections? (\d+)(?: and (\d+))?/g;
for (const f of readdirSync(new URL('../skills/video-scripts/', import.meta.url)).filter(f => f.endsWith('.md')))
  for (const m of read(f).matchAll(rules)) {
    const target = (m[2] || m[3]) + '.md';
    for (const n of [m[1], m[4], m[5]].filter(Boolean))
      assert.ok(read(target).includes('\n## ' + n + ' - '), `${f} points to missing ${target} section ${n}`);
  }
// Every "section 7, item N" pointer names an item of the higher risk cosmetic list that still opens with its words in means,
// so renumbering the list fails here. A typo that names another item in means still passes.
const cosmetic = read('ahpra-rules.md').split('### Higher risk non-surgical cosmetic procedures')[1].split('\n### ')[0];
const item = n => (cosmetic.match(new RegExp('\\n' + n + '\\. (.*)')) || [])[1] || '';
const means = { 1: 'Treat any positive statement', 7: 'Result images', 9: 'Show nobody under 18', 11: 'If the script uses result images', 12: 'For a procedure that uses a prescription-only medicine', 13: 'The one exception to item 12' };
// Inside ahpra-rules.md, bare pointers after "as", "to", "in", "and" or "(" are checked too, as in "as item 11 says".
// Other bare forms, such as "see item 11", are not.
const pointers = f => f === 'ahpra-rules.md' ? /(?:section 7, |\b(?:as|to|in|and) |\()items? (\d+)(?: and (\d+))?/g : /(?<!qld-real-estate-rules\.md,? )section 7, items? (\d+)(?: and (\d+))?/g;
for (const f of readdirSync(new URL('../skills/video-scripts/', import.meta.url)).filter(f => f.endsWith('.md')))
  for (const m of read(f).matchAll(pointers(f)))
    for (const n of m.slice(1).filter(Boolean))
      assert.ok(item(n).startsWith(means[n] ?? '\0'), `${f} points to section 7, item ${n}: if it means the cosmetic list, add it to means, otherwise fix the pointer or this pattern`);

// Every 'file.md, "Heading"' pointer names a heading or a bold lead-in in that file.
for (const f of readdirSync(new URL('../skills/video-scripts/', import.meta.url)).filter(f => f.endsWith('.md')))
  for (const [, target, name] of read(f).matchAll(/(\w[\w-]*\.md)\)?, "([^"]+)"/g)) {
    const t = read(target);
    assert.ok(['\n## ', '\n### ', '**'].some(p => t.includes(p + name)), `${f} points to missing "${name}" in ${target}`);
  }

// claude.ai refuses a skill whose description runs past 1,024 characters.
assert.ok(skill.match(/^description: "(.*)"$/m)[1].length <= 1024, 'SKILL.md description over 1024 characters');

// A placement's word range replaces the feed's 80 to 150.
const long = { stage: 'draft', type: 'expect', lines: [{ text: Array(200).fill('w').join(' '), part: 'question' }] };
assert.match(render({ ...long, words: [150, 300] })['vs-score'].innerHTML, /200 words/);
assert.doesNotMatch(render({ ...long, words: [150, 300] })['vs-score'].innerHTML, /! 200 words/);
assert.match(render(long)['vs-score'].innerHTML, /! 200 words/);

// A placement has one opening, so the card does not ask to test several.
const one = render({ stage: 'final', type: 'expect', lines: [{ text: 'Q', part: 'question' }], openings: [{ text: 'x', screen: 'S' }] })['vs-open'].innerHTML;
assert.match(one, /The opening, with what is on screen/);
assert.doesNotMatch(one, /Openings to test/);
assert.match(draft['vs-open'].innerHTML, /Openings to test/);

// Copy script keeps a single opening's on-screen text.
let copied = '';
const copyEls = render({ stage: 'final', type: 'expect', lines: [{ text: 'Q', part: 'question' }], openings: [{ text: 'Q', screen: 'S' }] }, { clipboard: { writeText: t => { copied = t; return Promise.resolve(); } } });
copyEls['vs-copy'].onclick();
assert.equal(copied, 'Q\n\nOpening:\n1. Q (on screen: S)');

console.log('drawing tests passed');
