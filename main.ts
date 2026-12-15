// Fastest Top-10 Word Frequency Sprint (Node)
//
// Reads the single input file from the input directory (MAKEFUN_INPUT_DIR,
// falling back to /input), counts the lowercase ASCII words in it, and writes
// the ten most frequent words to the matching .out file in the output
// directory (MAKEFUN_OUTPUT_DIR, falling back to /output), one per line as
// "<word> <count>", ordered by count descending and then by word ascending
// in byte order. Fewer than ten distinct words means all of them are written.
//
// Plain JavaScript in a .ts file: Node 22 runs main.ts as it is, stripping
// type annotations, and this file needs none. Standard library only.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The grader mounts exactly one case: /input/<id>.in. Process every .in
// file present so the same code also works on a directory of examples.
const inputs = readdirSync(inputDir).filter((name) => name.endsWith('.in'));
mkdirSync(outputDir, { recursive: true });

for (const name of inputs) {
  const buf = readFileSync(join(inputDir, name));
  const n = buf.length;

  // Count in a small open-addressing hash table keyed by the word's bytes
  // in the buffer itself. No string is allocated per occurrence: a slot
  // remembers where its word starts, how long it is, its hash and its
  // count, and a probe that lands on a slot with the same hash and length
  // still compares every byte before merging, so words that merely share
  // a hash (or a long common prefix) are never counted as one. A count of
  // zero marks an empty slot. The table doubles whenever it passes 70%
  // full, rehashing from the stored hashes.
  let cap = 1024;
  while (cap < n / 16 && cap < 262144) cap <<= 1;
  let mask = cap - 1;
  let hashes = new Int32Array(cap);
  let starts = new Int32Array(cap);
  let lens = new Int32Array(cap);
  let counts = new Int32Array(cap);
  let distinct = 0;

  const grow = () => {
    const oldHashes = hashes;
    const oldStarts = starts;
    const oldLens = lens;
    const oldCounts = counts;
    cap <<= 1;
    mask = cap - 1;
    hashes = new Int32Array(cap);
    starts = new Int32Array(cap);
    lens = new Int32Array(cap);
    counts = new Int32Array(cap);
    for (let i = 0; i < oldCounts.length; i++) {
      if (oldCounts[i] === 0) continue;
      let idx = oldHashes[i] & mask;
      while (counts[idx] !== 0) idx = (idx + 1) & mask;
      hashes[idx] = oldHashes[i];
      starts[idx] = oldStarts[i];
      lens[idx] = oldLens[i];
      counts[idx] = oldCounts[i];
    }
  };

  // One pass over the bytes: a word is a run of a-z, everything else
  // (spaces, tabs, LFs, CRs, in any run, at either end or not at all)
  // separates words. The hash is built in the same pass.
  let i = 0;
  while (i < n) {
    let c = buf[i];
    if (c < 97 || c > 122) {
      i++;
      continue;
    }
    const start = i;
    let h = 0;
    while (i < n && (c = buf[i]) >= 97 && c <= 122) {
      h = Math.imul(h, 131) ^ c;
      i++;
    }
    const len = i - start;
    h ^= len;
    h ^= h >>> 16;

    let idx = h & mask;
    for (;;) {
      if (counts[idx] === 0) {
        hashes[idx] = h;
        starts[idx] = start;
        lens[idx] = len;
        counts[idx] = 1;
        distinct++;
        if (distinct * 10 > cap * 7) grow();
        break;
      }
      if (hashes[idx] === h && lens[idx] === len) {
        // Compare from the last byte back: long words that share a long
        // prefix differ near the end, so this finds the difference fast,
        // and short words cost the same either way.
        const other = starts[idx];
        let j = len - 1;
        while (j >= 0 && buf[start + j] === buf[other + j]) j--;
        if (j < 0) {
          counts[idx]++;
          break;
        }
      }
      idx = (idx + 1) & mask;
    }
  }

  // Keep only the best ten slots, best first, instead of materialising
  // and sorting every distinct word: with tens of thousands of distinct
  // words almost all of them lose to the current tenth place on count
  // alone and are skipped without touching their bytes. A candidate ties
  // its way in only when its word comes before the tenth word in byte
  // order, which is exactly the tie rule at the cut.
  const wordBefore = (aStart, aLen, bStart, bLen) => {
    const shared = aLen < bLen ? aLen : bLen;
    for (let j = 0; j < shared; j++) {
      const d = buf[aStart + j] - buf[bStart + j];
      if (d !== 0) return d < 0;
    }
    return aLen < bLen; // a word that begins another comes first
  };
  // True when slot a ranks ahead of slot b.
  const ahead = (a, b) =>
    counts[a] !== counts[b]
      ? counts[a] > counts[b]
      : wordBefore(starts[a], lens[a], starts[b], lens[b]);

  const top = [];
  for (let s = 0; s < cap; s++) {
    if (counts[s] === 0) continue;
    if (top.length === 10 && !ahead(s, top[9])) continue;
    let pos = top.length;
    while (pos > 0 && ahead(s, top[pos - 1])) pos--;
    top.splice(pos, 0, s);
    if (top.length > 10) top.pop();
  }

  let out = '';
  for (const s of top) {
    out += buf.toString('latin1', starts[s], starts[s] + lens[s]) + ' ' + counts[s] + '\n';
  }
  writeFileSync(join(outputDir, name.slice(0, -3) + '.out'), out);
}
