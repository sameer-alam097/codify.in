// Bulk Add Problems: parses pasted SQL-style INSERT statements, the same idea as
// the Bulk Add Center in the Codify portal.
//
//   INSERT INTO problems (title, topic, difficulty, ...) VALUES ('...', '...', 'EASY', ...);
//   INSERT INTO problems (...) VALUES (...), (...), (...);     <- many rows in one statement also works
//
// Handles quotes, '' and \' escapes, commas / brackets / semicolons INSIDE text,
// multi-line text, NULL, -- comments, and statements without a final ';'.

// Keep in sync with topicList in pages/admin/AdminProblemsPage.jsx
export const TOPICS = [
  'Basics — Math & Patterns',
  'Basics — Recursion',
  'Basics — Hashing',
  'Sorting Techniques',
  'Arrays',
  'Strings',
  'Hashing',
  'Binary Search',
  'Recursion',
  'Linked List',
  'Stack & Queue',
  'Sliding Window & Two Pointers',
]

const ESCAPES = { n: '\n', t: '\t', r: '\r', '0': '' }

function skipJunk(text, pos) {
  for (;;) {
    while (pos < text.length && /[\s;]/.test(text[pos])) pos++
    if (text.startsWith('--', pos) || text[pos] === '#') {
      while (pos < text.length && text[pos] !== '\n') pos++
    } else if (text.startsWith('/*', pos)) {
      const end = text.indexOf('*/', pos + 2)
      pos = end === -1 ? text.length : end + 2
    } else {
      return pos
    }
  }
}

// Reads one quoted string starting at the opening quote. Returns [value, nextPos] or null if unterminated.
function readQuoted(text, pos) {
  const quote = text[pos]
  let out = ''
  let i = pos + 1
  while (i < text.length) {
    const ch = text[i]
    if (ch === '\\' && i + 1 < text.length) {
      const nx = text[i + 1]
      out += Object.prototype.hasOwnProperty.call(ESCAPES, nx) ? ESCAPES[nx] : nx
      i += 2
      continue
    }
    if (ch === quote) {
      if (text[i + 1] === quote) { out += quote; i += 2; continue } // '' -> '
      return [out, i + 1]
    }
    out += ch
    i++
  }
  return null
}

// Parses "( v1, v2, ... )" starting at '('. Returns { values, next } or { error }.
function readTuple(text, pos) {
  const values = []
  let i = pos + 1
  for (;;) {
    while (i < text.length && /\s/.test(text[i])) i++
    if (i >= text.length) return { error: 'Unexpected end of text inside VALUES ( ... )' }
    if (text[i] === "'" || text[i] === '"') {
      const res = readQuoted(text, i)
      if (!res) return { error: 'A quoted text value is missing its closing quote' }
      values.push(res[0])
      i = res[1]
    } else {
      let j = i
      while (j < text.length && text[j] !== ',' && text[j] !== ')') j++
      const token = text.slice(i, j).trim()
      values.push(token.toUpperCase() === 'NULL' ? null : token)
      i = j
    }
    while (i < text.length && /\s/.test(text[i])) i++
    if (text[i] === ',') { i++; continue }
    if (text[i] === ')') return { values, next: i + 1 }
    return { error: `Expected "," or ")" but found "${(text[i] ?? 'end of text')}"` }
  }
}

/** Returns { rows: [{ table, row, label }], errors: [string] } */
export function parseInserts(text) {
  const rows = []
  const errors = []
  const header = /INSERT\s+(?:INTO\s+)?[`"]?(\w+)[`"]?\s*\(([^)]*)\)\s*VALUES?\s*/iy
  let pos = 0
  let n = 0

  while (pos < text.length) {
    pos = skipJunk(text, pos)
    if (pos >= text.length) break
    header.lastIndex = pos
    const m = header.exec(text)
    if (!m) {
      const snippet = text.slice(pos, pos + 40).replace(/\s+/g, ' ')
      errors.push(`Could not read this part (expected INSERT INTO ...): "${snippet}…"`)
      const nl = text.indexOf('\n', pos)
      pos = nl === -1 ? text.length : nl + 1
      continue
    }
    const table = m[1].toLowerCase()
    const columns = m[2].split(',').map((c) => c.replace(/[`"\s]/g, '').toLowerCase()).filter(Boolean)
    pos = header.lastIndex

    for (;;) {
      pos = skipJunk(text, pos)
      if (text[pos] !== '(') { errors.push(`Row ${n + 1}: expected "(" to start the values`); break }
      const tuple = readTuple(text, pos)
      if (tuple.error) { errors.push(`Row ${n + 1}: ${tuple.error}`); pos = text.length; break }
      n++
      if (tuple.values.length !== columns.length) {
        errors.push(`Row ${n}: ${columns.length} columns but ${tuple.values.length} values — check for a missing or extra comma/quote`)
      } else {
        const row = {}
        columns.forEach((c, i) => { row[c] = tuple.values[i] })
        rows.push({ table, row, label: row.title || row.name || `Row ${n}` })
      }
      pos = tuple.next
      let k = pos
      while (k < text.length && /\s/.test(text[k])) k++
      if (text[k] === ',') { pos = k + 1; continue }  // another row in the same INSERT
      break
    }
  }
  return { rows, errors }
}

const canon = (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '')
const norm = (s) => s.toLowerCase().replace(/[—–]/g, '-').replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ').trim()
const TOPIC_MAP = Object.fromEntries(TOPICS.map((t) => [norm(t), t]))
const ALIASES = { timelimit: 'timelimitseconds', timelimitsec: 'timelimitseconds', testcase: 'testcases', samplein: 'sampleinput', sampleout: 'sampleoutput' }

/** Turns a parsed row into the JSON the backend expects. Returns { payload, warning } or { error }. */
export function toProblemPayload({ table, row }) {
  if (table !== 'problems' && table !== 'problem') {
    return { error: `Unsupported table "${table}" — use INSERT INTO problems` }
  }
  const r = {}
  Object.entries(row).forEach(([k, v]) => {
    const c = canon(k)
    r[ALIASES[c] ?? c] = v == null ? '' : String(v)
  })

  if (!r.title?.trim()) return { error: 'title is required' }
  if (!r.topic?.trim()) return { error: 'topic is required' }
  // Any topic is allowed: a known one is matched by name, a new one is used exactly as typed
  const topic = TOPIC_MAP[norm(r.topic)] || r.topic.trim()

  const difficulty = (r.difficulty || '').trim().toUpperCase()
  if (!['EASY', 'MEDIUM', 'HARD'].includes(difficulty)) return { error: 'difficulty must be EASY, MEDIUM or HARD' }

  const points = r.points?.trim() ? Number(r.points) : 10
  const timeLimitSeconds = r.timelimitseconds?.trim() ? Number(r.timelimitseconds) : 1
  if (!Number.isFinite(points) || points < 0) return { error: 'points must be a number' }
  if (!Number.isFinite(timeLimitSeconds) || timeLimitSeconds <= 0) return { error: 'time_limit_seconds must be a number above 0' }

  const testCases = (r.testcases || '').replace(/\r/g, '')
  const badLine = testCases.split('\n').map((l, i) => [l.trim(), i + 1]).find(([l]) => l && !l.includes('=>'))
  if (badLine) return { error: `test_cases line ${badLine[1]} has no "=>" (format: input => output)` }

  return {
    payload: {
      title: r.title.trim(), topic, difficulty,
      description: r.description || '', constraints: r.constraints || '',
      sampleInput: r.sampleinput || '', sampleOutput: r.sampleoutput || '',
      explanation: r.explanation || '', hint: r.hint || '', editorial: r.editorial || '',
      testCases, timeLimitSeconds, points,
    },
    warning: testCases.trim() ? '' : 'no test cases added',
  }
}

export const EXAMPLE_SQL = `-- You can paste as many problems as you like. One INSERT can hold one row or many rows.
INSERT INTO problems
(title, topic, difficulty, description, constraints, sample_input, sample_output, explanation, hint, test_cases, time_limit_seconds, points)
VALUES
(
'Add Two Numbers',
'Basics — Math & Patterns',
'EASY',
'Read two integers a and b and print their sum.',
'-1000 <= a, b <= 1000',
'2 3',
'5',
'2 + 3 = 5',
'Use a + b',
'2 3 => 5
10 20 => 30
-4 4 => 0',
1,
10
),
(
'Reverse a String',
'Strings',
'MEDIUM',
'Print the given string reversed.',
'1 <= length <= 100000',
'hello',
'olleh',
'',
'Loop from the last character to the first',
'hello => olleh
abc => cba',
1,
20
);`
