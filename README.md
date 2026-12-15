# Fastest Top-10 Word Frequency Sprint (Node)

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/vivcupu21/top-10-word-frequency-sprint/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/vivcupu21/top-10-word-frequency-sprint/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Entry for the make.fun bounty
[Fastest Top-10 Word Frequency Sprint in Node](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636):
read the lowercase ASCII text in `/input/<id>.in` and write the ten most
frequent words to `/output/<id>.out`, one per line as `<word> <count>`,
ordered by count descending, then word ascending in byte order. Least CPU
time wins.

## How it works

`main.ts` (plain JavaScript, Node 22 standard library only) reads the whole
input file into one buffer and makes a single pass over its bytes. A word is
a run of `a`–`z`; every other byte separates words. While scanning, each
word is hashed and counted in a small open-addressing hash table over typed
arrays. A slot stores the word's start offset, length, hash and count, so no
string is allocated per occurrence, and a probe that matches on hash and
length still compares every byte before merging — words that share a hash or
a long common prefix are never counted as one. Afterwards only the best ten
slots are kept (ties at the cut go to the word that comes first in byte
order) and written out.

Input and output directories come from `MAKEFUN_INPUT_DIR` /
`MAKEFUN_OUTPUT_DIR` when set, falling back to `/input` and `/output`.

## License

MIT — see [LICENSE](LICENSE).
