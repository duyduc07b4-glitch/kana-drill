# kana-drill

Practice **hiragana** and **katakana** in your terminal. A zero-dependency
Node.js CLI that quizzes you on romaji readings, scores you, and tells you
exactly which kana to review.

## Install

```sh
npm install -g kana-drill   # once published
# or straight from the source folder:
node src/cli.js quiz
```

Requires Node.js >= 18. No dependencies.

## Usage

```sh
kana-drill                        # 10 questions, basic kana, both scripts
kana-drill quiz --script katakana --count 20
kana-drill quiz --all --count 30  # include dakuten and yoon combinations
kana-drill chart                  # print the full kana chart
kana-drill chart --script hiragana
```

### Quiz

```
$ kana-drill quiz --count 5
kana-drill: 5 questions (mixed). Type the romaji, Ctrl+C to stop.

1/5  し  (hiragana) > si
  ✓ correct
2/5  ツ  (katakana) > tsu
  ✓ correct
...

Score: 4/5 (80%)

Review these — you missed them:
  ぬ = nu  (missed 1×, you typed: ne)
```

Options:

| Flag | Meaning |
| --- | --- |
| `--script hiragana\|katakana\|mixed` | Which script to drill (default `mixed`) |
| `--count N` | Number of questions (default 10) |
| `--dakuten` | Add dakuten / handakuten kana (が, ぱ, …) |
| `--yoon` | Add yoon combinations (きゃ, しゅ, …) |
| `--all` | Add both dakuten and yoon |
| `--seed N` | Reproducible question order |

### Spelling variants are accepted

Both Hepburn and common Kunrei spellings count as correct, so you are never
marked wrong for a romanization style:

- し = `shi` or `si`, ち = `chi` or `ti`, つ = `tsu` or `tu`, ふ = `fu` or `hu`
- じ = `ji` or `zi`, ぢ = `ji` or `di`, づ = `zu` or `du`
- しゃ = `sha` or `sya`, ちゃ = `cha` or `tya`, じゃ = `ja`, `jya`, `zya` or `dya`

### Chart

`kana-drill chart` prints the complete table — all 46 basic kana, the 25
dakuten/handakuten forms, and the 33 yoon combinations, in hiragana and
katakana — for quick lookup while you study.

## Dataset

104 entries in total: the 46 basic kana of the gojuuon table, 25
dakuten/handakuten kana, and 33 yoon combinations, each in both scripts.

## Library use

The quiz engine is importable and dependency-free:

```js
import { buildPool, sampleQuestions, checkAnswer, summarize } from 'kana-drill';

const pool = buildPool({ script: 'hiragana', groups: ['basic', 'dakuten'] });
const questions = sampleQuestions(pool, 10);
checkAnswer(questions[0].entry, 'shi'); // → true/false
```

## Tests

```sh
npm test
```

## Limitations

- Terminal quiz only: no printable writing-practice sheets and no vocabulary
  flashcard (TSV) export yet.
- No missed-only review mode and no saved progress/streaks — each run starts
  fresh (use `--seed` for a reproducible question order).
- Romaji answers accept the common Hepburn/Kunrei variants listed above;
  other romanisation schemes are marked wrong.

## License

MIT © 2026 Nguyen Duy Duc
