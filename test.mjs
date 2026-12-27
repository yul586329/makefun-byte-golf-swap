import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const main = fileURLToPath(new URL('./main.ts', import.meta.url));

function run(input) {
  const res = spawnSync(process.execPath, [main], { input: Buffer.from(input) });
  assert.equal(res.status, 0, res.stderr?.toString());
  return res.stdout.toString();
}

const cases = [
  ['', '\n'], // empty input still ends with a single \n
  ['ab', 'ba\n'],
  ['abcd\n', 'badc\n'],
  ['abc\n', 'bac\n'], // odd trailing character stays
  ['a\n', 'a\n'],
  ['abcd\r\nefg\r\n', 'badc\r\nfeg\n'], // internal CRLF kept, final terminator is one \n
  ['ab\n\ncd', 'ba\n\ndc\n'], // internal empty line kept
  ['ab\n\n\n', 'ba\n'], // trailing empty lines collapse
  ['\n\n\n', '\n'],
  ['ab\n\ncd\n\n\n', 'ba\n\ndc\n'],
  ['a😀b🎉\n', '😀a🎉b\n'], // emoji swap as single code points
  ['😀😀😀', '😀😀😀\n'],
  ['a b c\n', ' a bc\n'], // spaces swap like any other character
  ['e\u0301x', '\u0301ex\n'], // combining mark is its own code point
  ['a\u2028b', '\u2028ab\n'], // line separator is an ordinary code point here
];

for (const [input, expected] of cases) {
  assert.equal(run(input), expected, JSON.stringify(input));
}
// File argument argv[2] instead of stdin.
const dir = mkdtempSync(join(tmpdir(), 'swap-'));
const file = join(dir, 'in.txt');
writeFileSync(file, 'ab\n\ncd\n\n\n');
const fileRes = spawnSync(process.execPath, [main, file], { input: Buffer.from('zzzz\n') });
assert.equal(fileRes.status, 0, fileRes.stderr?.toString());
assert.equal(fileRes.stdout.toString(), 'ba\n\ndc\n');

console.log(`byte-golf-swap: ${cases.length + 1} cases passed, main.ts ${readFileSync(main).length} bytes`);
