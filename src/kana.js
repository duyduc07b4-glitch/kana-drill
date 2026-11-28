// kana-drill core — kana dataset, quiz engine, scoring and chart rendering.
// Zero dependencies. Pure functions; randomness is injectable for tests.

// Each entry: [hiragana, katakana, romaji, variants[]]
// Variants are widely used Hepburn/Kunrei alternatives that must be accepted.
const BASIC_ROWS = [
  ['vowels', [
    ['あ', 'ア', 'a', []], ['い', 'イ', 'i', []], ['う', 'ウ', 'u', []],
    ['え', 'エ', 'e', []], ['お', 'オ', 'o', []],
  ]],
  ['k', [
    ['か', 'カ', 'ka', []], ['き', 'キ', 'ki', []], ['く', 'ク', 'ku', []],
    ['け', 'ケ', 'ke', []], ['こ', 'コ', 'ko', []],
  ]],
  ['s', [
    ['さ', 'サ', 'sa', []], ['し', 'シ', 'shi', ['si']], ['す', 'ス', 'su', []],
    ['せ', 'セ', 'se', []], ['そ', 'ソ', 'so', []],
  ]],
  ['t', [
    ['た', 'タ', 'ta', []], ['ち', 'チ', 'chi', ['ti']], ['つ', 'ツ', 'tsu', ['tu']],
    ['て', 'テ', 'te', []], ['と', 'ト', 'to', []],
  ]],
  ['n', [
    ['な', 'ナ', 'na', []], ['に', 'ニ', 'ni', []], ['ぬ', 'ヌ', 'nu', []],
    ['ね', 'ネ', 'ne', []], ['の', 'ノ', 'no', []],
  ]],
  ['h', [
    ['は', 'ハ', 'ha', []], ['ひ', 'ヒ', 'hi', []], ['ふ', 'フ', 'fu', ['hu']],
    ['へ', 'ヘ', 'he', []], ['ほ', 'ホ', 'ho', []],
  ]],
  ['m', [
    ['ま', 'マ', 'ma', []], ['み', 'ミ', 'mi', []], ['む', 'ム', 'mu', []],
    ['め', 'メ', 'me', []], ['も', 'モ', 'mo', []],
  ]],
  ['y', [
    ['や', 'ヤ', 'ya', []], ['ゆ', 'ユ', 'yu', []], ['よ', 'ヨ', 'yo', []],
  ]],
  ['r', [
    ['ら', 'ラ', 'ra', []], ['り', 'リ', 'ri', []], ['る', 'ル', 'ru', []],
    ['れ', 'レ', 're', []], ['ろ', 'ロ', 'ro', []],
  ]],
  ['w', [
    ['わ', 'ワ', 'wa', []], ['を', 'ヲ', 'wo', ['o']],
  ]],
  ['nn', [
    ['ん', 'ン', 'n', ['nn']],
  ]],
];

const DAKUTEN_ROWS = [
  ['g', [
    ['が', 'ガ', 'ga', []], ['ぎ', 'ギ', 'gi', []], ['ぐ', 'グ', 'gu', []],
    ['げ', 'ゲ', 'ge', []], ['ご', 'ゴ', 'go', []],
  ]],
  ['z', [
    ['ざ', 'ザ', 'za', []], ['じ', 'ジ', 'ji', ['zi']], ['ず', 'ズ', 'zu', []],
    ['ぜ', 'ゼ', 'ze', []], ['ぞ', 'ゾ', 'zo', []],
  ]],
  ['d', [
    ['だ', 'ダ', 'da', []], ['ぢ', 'ヂ', 'ji', ['di', 'zi']],
    ['づ', 'ヅ', 'zu', ['du']], ['で', 'デ', 'de', []], ['ど', 'ド', 'do', []],
  ]],
  ['b', [
    ['ば', 'バ', 'ba', []], ['び', 'ビ', 'bi', []], ['ぶ', 'ブ', 'bu', []],
    ['べ', 'ベ', 'be', []], ['ぼ', 'ボ', 'bo', []],
  ]],
  ['p', [
    ['ぱ', 'パ', 'pa', []], ['ぴ', 'ピ', 'pi', []], ['ぷ', 'プ', 'pu', []],
    ['ぺ', 'ペ', 'pe', []], ['ぽ', 'ポ', 'po', []],
  ]],
];

const YOON_ROWS = [
  ['ky', [
    ['きゃ', 'キャ', 'kya', []], ['きゅ', 'キュ', 'kyu', []], ['きょ', 'キョ', 'kyo', []],
  ]],
  ['sh', [
    ['しゃ', 'シャ', 'sha', ['sya']], ['しゅ', 'シュ', 'shu', ['syu']],
    ['しょ', 'ショ', 'sho', ['syo']],
  ]],
  ['ch', [
    ['ちゃ', 'チャ', 'cha', ['tya', 'cya']], ['ちゅ', 'チュ', 'chu', ['tyu', 'cyu']],
    ['ちょ', 'チョ', 'cho', ['tyo', 'cyo']],
  ]],
  ['ny', [
    ['にゃ', 'ニャ', 'nya', []], ['にゅ', 'ニュ', 'nyu', []], ['にょ', 'ニョ', 'nyo', []],
  ]],
  ['hy', [
    ['ひゃ', 'ヒャ', 'hya', []], ['ひゅ', 'ヒュ', 'hyu', []], ['ひょ', 'ヒョ', 'hyo', []],
  ]],
  ['my', [
    ['みゃ', 'ミャ', 'mya', []], ['みゅ', 'ミュ', 'myu', []], ['みょ', 'ミョ', 'myo', []],
  ]],
  ['ry', [
    ['りゃ', 'リャ', 'rya', []], ['りゅ', 'リュ', 'ryu', []], ['りょ', 'リョ', 'ryo', []],
  ]],
  ['gy', [
    ['ぎゃ', 'ギャ', 'gya', []], ['ぎゅ', 'ギュ', 'gyu', []], ['ぎょ', 'ギョ', 'gyo', []],
  ]],
  ['j', [
    ['じゃ', 'ジャ', 'ja', ['jya', 'zya', 'dya']],
    ['じゅ', 'ジュ', 'ju', ['jyu', 'zyu', 'dyu']],
    ['じょ', 'ジョ', 'jo', ['jyo', 'zyo', 'dyo']],
  ]],
  ['by', [
    ['びゃ', 'ビャ', 'bya', []], ['びゅ', 'ビュ', 'byu', []], ['びょ', 'ビョ', 'byo', []],
  ]],
  ['py', [
    ['ぴゃ', 'ピャ', 'pya', []], ['ぴゅ', 'ピュ', 'pyu', []], ['ぴょ', 'ピョ', 'pyo', []],
  ]],
];

function flatten(rows, group) {
  const out = [];
  for (const [row, entries] of rows) {
    for (const [hira, kata, romaji, variants] of entries) {
      out.push({ hira, kata, romaji, variants, group, row });
    }
  }
  return out;
}

/** Full dataset: 46 basic + 25 dakuten + 33 yoon entries. */
export const KANA = [
  ...flatten(BASIC_ROWS, 'basic'),
  ...flatten(DAKUTEN_ROWS, 'dakuten'),
  ...flatten(YOON_ROWS, 'yoon'),
];

export const GROUPS = ['basic', 'dakuten', 'yoon'];
export const SCRIPTS = ['hiragana', 'katakana', 'mixed'];

/** Normalize a typed romaji answer for comparison. */
export function normalizeAnswer(input) {
  return String(input ?? '').trim().toLowerCase().replace(/\s+/g, '');
}

/** All accepted spellings for an entry, normalized. */
export function acceptedAnswers(entry) {
  return [entry.romaji, ...entry.variants].map(normalizeAnswer);
}

/** True when the typed answer matches the entry's romaji or a known variant. */
export function checkAnswer(entry, input) {
  const given = normalizeAnswer(input);
  if (!given) return false;
  return acceptedAnswers(entry).includes(given);
}

/** Deterministic RNG (mulberry32) for reproducible quizzes and tests. */
export function seededRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Build the question pool.
 * script: 'hiragana' | 'katakana' | 'mixed' (each entry appears in both scripts)
 * groups: subset of ['basic', 'dakuten', 'yoon']
 */
export function buildPool({ script = 'mixed', groups = ['basic'] } = {}) {
  if (!SCRIPTS.includes(script)) throw new Error(`unknown script: ${script}`);
  for (const g of groups) {
    if (!GROUPS.includes(g)) throw new Error(`unknown group: ${g}`);
  }
  const pool = [];
  for (const entry of KANA) {
    if (!groups.includes(entry.group)) continue;
    if (script === 'hiragana' || script === 'mixed') {
      pool.push({ char: entry.hira, script: 'hiragana', entry });
    }
    if (script === 'katakana' || script === 'mixed') {
      pool.push({ char: entry.kata, script: 'katakana', entry });
    }
  }
  return pool;
}

/** Sample n items from the pool without replacement (n is capped at pool size). */
export function sampleQuestions(pool, n, rng = Math.random) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.max(0, Math.min(n, copy.length)));
}

/** Grade a list of {question, given} into per-question results. */
export function gradeAnswers(pairs) {
  return pairs.map(({ question, given }) => ({
    question,
    given: String(given ?? ''),
    correct: checkAnswer(question.entry, given),
  }));
}

/** Summarize graded results: totals, percent, and per-character mistake stats. */
export function summarize(results) {
  const total = results.length;
  const correct = results.filter((r) => r.correct).length;
  const byChar = new Map();
  for (const r of results) {
    if (r.correct) continue;
    const key = r.question.char;
    if (!byChar.has(key)) {
      byChar.set(key, {
        char: r.question.char,
        script: r.question.script,
        romaji: r.question.entry.romaji,
        wrong: 0,
        givenAnswers: [],
      });
    }
    const stat = byChar.get(key);
    stat.wrong += 1;
    stat.givenAnswers.push(r.given);
  }
  const mistakes = [...byChar.values()].sort(
    (a, b) => b.wrong - a.wrong || a.char.localeCompare(b.char),
  );
  return {
    total,
    correct,
    wrong: total - correct,
    percent: total === 0 ? 0 : Math.round((correct / total) * 100),
    mistakes,
  };
}

/** Render a plain-text kana chart for the requested script(s) and groups. */
export function formatChart({ script = 'mixed', groups = ['basic', 'dakuten', 'yoon'] } = {}) {
  const rowsByGroup = { basic: BASIC_ROWS, dakuten: DAKUTEN_ROWS, yoon: YOON_ROWS };
  const titles = { basic: 'Basic (46)', dakuten: 'Dakuten / Handakuten (25)', yoon: 'Yoon — combinations (33)' };
  const lines = [];
  for (const group of groups) {
    lines.push(`== ${titles[group]} ==`);
    for (const [, entries] of rowsByGroup[group]) {
      const cells = entries.map(([hira, kata, romaji]) => {
        if (script === 'hiragana') return `${hira} ${romaji}`;
        if (script === 'katakana') return `${kata} ${romaji}`;
        return `${hira}/${kata} ${romaji}`;
      });
      lines.push(cells.join('   '));
    }
    lines.push('');
  }
  return lines.join('\n').trimEnd();
}
