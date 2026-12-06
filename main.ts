// Program for the make.fun bounty "Boost make.fun's newest posts on X",
// competition boost-x-daily-20261205-0800. Runs on Node 22, standard library
// only: no install step, no network, no clock.
//
// The X posts are the entry, not anything here. This entry names up to four
// of our own posts, all from one public X account (@FoxiZK), each quoting a
// different recent post by @makefunai, each in its own words and carrying
// make.fun / @makefunai plus our play code (makefun-melody-cinnamon-bamboo).
// make.fun reads the post list from POSTS.json in this repository and counts
// their reposts, quotes and likes on X. This program's output is not scored.
//
// All the program does is hand the list over: read POSTS.json from the
// repository root, confirm it holds a "posts" list of at most 4 addresses,
// and write those exact bytes to POSTS.json in the output folder, then exit 0.
// Byte-for-byte copy, so two runs give identical output. It only writes
// inside the output folder.
//
// Local trial (MAKEFUN_BOT_DIR stands in for /bot, MAKEFUN_OUTPUT_DIR for
// /output):
//
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const sourcePath = join(botDir, 'POSTS.json');
let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch (err) {
  fail(`could not read ${sourcePath}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!.toString('utf8'));
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown } | null)?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4 || !posts.every((p) => typeof p === 'string')) {
  fail('POSTS.json must hold a "posts" array of 1 to 4 address strings');
}

// Second pass, added after a first run: every address must look like an X
// post address, and we report the hand-over count on stderr only, so the
// output file stays a byte-for-byte copy of POSTS.json.
for (const p of posts as string[]) {
  if (!/^https?:\/\/(www\.)?(x\.com|twitter\.com)\/\S+\/status\/\d+$/.test(p)) {
    fail(`not an X post address: ${p}`);
  }
}
console.error(`main.ts: handing over ${posts.length} post(s) for scoring`);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'POSTS.json'), raw!);
