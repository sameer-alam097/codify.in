import { useMemo, useRef, useState } from 'react'
import { createProblem } from '../../services/problemService.js'
import { parseInserts, toProblemPayload, EXAMPLE_SQL, TOPICS } from '../../utils/bulkProblemParser.js'

const svgProps = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
const Svg = ({ className = 'h-4 w-4', children }) => <svg className={className} {...svgProps}>{children}</svg>
const IconFile = (p) => <Svg {...p}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></Svg>
const IconOk = (p) => <Svg {...p}><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></Svg>
const IconAlert = (p) => <Svg {...p}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></Svg>
const IconCheck = (p) => <Svg {...p}><path d="M20 6 9 17l-5-5" /></Svg>
const IconX = (p) => <Svg {...p}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Svg>
const IconUpload = (p) => <Svg {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" /></Svg>
const IconPlay = (p) => <Svg {...p}><path d="M6 3l14 9-14 9z" /></Svg>
const IconStop = (p) => <Svg {...p}><rect width="14" height="14" x="5" y="5" rx="2" /></Svg>
const IconSpark = (p) => <Svg {...p}><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z" /></Svg>
const IconTrash = (p) => <Svg {...p}><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></Svg>
const IconDb = (p) => <Svg {...p}><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5" /><path d="M3 12a9 3 0 0 0 18 0" /></Svg>
const IconList = (p) => <Svg {...p}><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" /></Svg>
const IconBook = (p) => <Svg {...p}><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" /></Svg>

const LEVEL = {
  EASY: 'border-blue-400/50 text-blue-400',
  MEDIUM: 'border-yellow-400/50 text-yellow-400',
  HARD: 'border-red-400/50 text-red-400',
}

const tag = 'rounded-full border border-neutral-700 px-2.5 py-0.5 text-[11px] font-medium text-neutral-400'
const ghost = 'inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 px-3.5 py-2 text-sm text-neutral-200 transition hover:border-blue-400/60 disabled:cursor-not-allowed disabled:opacity-40'

function Stat({ icon, value, label, tone }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
      <span className={`grid h-11 w-11 place-items-center rounded-xl [&>svg]:h-5 [&>svg]:w-5 ${tone}`}>{icon}</span>
      <div>
        <p className="text-2xl font-bold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>{value}</p>
        <p className="text-xs text-neutral-500">{label}</p>
      </div>
    </div>
  )
}

// Founder tool: paste any number of "INSERT INTO problems ..." statements and add them all at once.
function BulkAddProblemsPage() {
  const [sql, setSql] = useState('')
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [log, setLog] = useState([])
  const [finished, setFinished] = useState(false)
  const [dragging, setDragging] = useState(false)
  const stopRef = useRef(false)
  const fileRef = useRef(null)

  const parsed = useMemo(() => parseInserts(sql), [sql])
  const checks = useMemo(() => parsed.rows.map((r) => ({ ...r, result: toProblemPayload(r) })), [parsed])
  const ready = checks.filter((c) => c.result.payload)
  const broken = checks.filter((c) => c.result.error)
  const problemsInText = parsed.errors.length + broken.length
  const added = log.filter((l) => l.status === 'ok').length
  const failed = log.filter((l) => l.status === 'error').length
  const hasText = sql.trim().length > 0

  function resetRun() { setLog([]); setFinished(false); setProgress(0) }

  async function runImport() {
    stopRef.current = false
    setRunning(true)
    setFinished(false)
    setLog([])
    setProgress(0)
    const entries = []
    for (let i = 0; i < ready.length; i++) {
      if (stopRef.current) break
      const c = ready[i]
      try {
        await createProblem(c.result.payload)
        entries.push({ label: c.label, status: 'ok', message: c.result.warning ? `Added (${c.result.warning})` : 'Added' })
      } catch (err) {
        entries.push({ label: c.label, status: 'error', message: err.message || 'Failed' })
      }
      setProgress(i + 1)
      setLog([...entries])
    }
    setRunning(false)
    setFinished(true)
  }

  function readFile(file) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { setSql(String(reader.result || '')); resetRun() }
    reader.readAsText(file)
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>Bulk Add Problems</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Paste any number of <code className="rounded bg-neutral-800 px-1.5 py-0.5 font-mono text-xs text-blue-400">INSERT INTO problems</code> statements, check the preview, then import them all at once.
        </p>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={<IconFile />} value={checks.length} label="Problems found" tone="bg-sky-400/10 text-sky-400" />
        <Stat icon={<IconOk />} value={ready.length} label="Ready to import" tone="bg-blue-400/10 text-blue-400" />
        <Stat icon={<IconAlert />} value={problemsInText} label="Need fixing" tone="bg-red-400/10 text-red-400" />
        <Stat icon={<IconCheck />} value={added} label="Imported" tone="bg-violet-400/10 text-violet-400" />
      </div>

      <div className="grid items-stretch gap-4 xl:grid-cols-[1.15fr_1fr]">
        {/* input */}
        <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900">
          <div className="flex items-center gap-2.5 border-b border-neutral-800 px-4 py-3.5">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white"><IconDb className="h-4 w-4 text-blue-400" />SQL input</h3>
            <span className="flex-1" />
            <button type="button" onClick={() => fileRef.current?.click()} disabled={running} className={ghost}><IconUpload />Upload .sql</button>
            <input ref={fileRef} type="file" accept=".sql,.txt" className="hidden" onChange={(e) => { readFile(e.target.files?.[0]); e.target.value = '' }} />
          </div>

          <div
            className="relative flex min-h-[420px] flex-1"
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); readFile(e.dataTransfer.files?.[0]) }}
          >
            <textarea
              value={sql}
              onChange={(e) => { setSql(e.target.value); resetRun() }}
              spellCheck={false}
              placeholder="INSERT INTO problems (title, topic, difficulty, ...) VALUES ('...', '...', 'EASY', ...);"
              className="min-h-[420px] w-full flex-1 resize-none whitespace-pre-wrap break-words bg-transparent p-4 font-mono text-[12.5px] leading-relaxed text-neutral-200 placeholder:text-neutral-600 focus:outline-none"
            />
            {dragging && (
              <div className="pointer-events-none absolute inset-2.5 grid place-items-center rounded-2xl border-2 border-dashed border-blue-400 bg-neutral-950/85 font-semibold text-blue-400">Drop your .sql file here</div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-neutral-800 px-4 py-3">
            <button type="button" onClick={() => { setSql(EXAMPLE_SQL); resetRun() }} disabled={running} className={ghost}><IconSpark />Load example</button>
            <button type="button" onClick={() => { setSql(''); resetRun() }} disabled={running} className={ghost}><IconTrash />Clear</button>
            <span className="flex-1" />
            {hasText && <span className="text-xs text-neutral-500">{sql.split('\n').length} lines</span>}
          </div>
        </section>

        {/* preview */}
        <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900">
          <div className="flex items-center gap-2.5 border-b border-neutral-800 px-4 py-3.5">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-white"><IconList className="h-4 w-4 text-blue-400" />Preview</h3>
            <span className="flex-1" />
            {hasText && (
              <span className="flex gap-3.5 text-[13px]">
                <span className="text-blue-400">{ready.length} ready</span>
                {problemsInText > 0 && <span className="text-red-400">{problemsInText} need fixing</span>}
              </span>
            )}
          </div>

          {(running || finished) && (
            <div className="px-4 pt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-neutral-800">
                <div className="h-full rounded-full bg-blue-400 transition-all" style={{ width: `${ready.length ? (progress / ready.length) * 100 : 0}%` }} />
              </div>
            </div>
          )}

          <ul className="grid max-h-[520px] flex-1 content-start gap-1.5 overflow-y-auto p-2">
            {!hasText && (
              <li className="m-auto max-w-xs px-6 py-10 text-center text-sm text-neutral-500">
                <span className="mx-auto mb-3.5 grid h-14 w-14 place-items-center rounded-2xl bg-neutral-800 text-blue-400"><IconFile className="h-6 w-6" /></span>
                <b className="mb-1 block text-white">Nothing to preview yet</b>
                Paste your INSERT statements on the left, upload a .sql file, or load the example.
              </li>
            )}

            {parsed.errors.map((e, i) => (
              <li key={`p${i}`} className="flex items-start gap-3 rounded-xl border border-red-400/40 bg-neutral-950 p-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-red-400/15 text-red-400"><IconAlert className="h-3.5 w-3.5" /></span>
                <div><p className="text-sm font-semibold text-white">Could not read this part</p><p className="mt-1 text-xs text-red-400">{e}</p></div>
              </li>
            ))}

            {checks.map((c, i) => {
              const r = c.result
              const p = r.payload
              const idx = ready.indexOf(c)
              const entry = idx >= 0 ? log[idx] : null
              let tone = 'border-neutral-800'
              let box = 'bg-blue-400/15 text-blue-400'
              let Icon = IconOk
              if (r.error) { tone = 'border-red-400/40'; box = 'bg-red-400/15 text-red-400'; Icon = IconX }
              else if (entry?.status === 'ok') { box = 'bg-blue-400 text-black'; Icon = IconCheck }
              else if (entry?.status === 'error') { box = 'bg-red-400 text-white'; Icon = IconX }
              else if (running) { box = 'bg-neutral-800 text-neutral-500' }
              return (
                <li key={i} className={`flex items-start gap-3 rounded-xl border bg-neutral-950 p-3 ${tone}`}>
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg ${box}`}><Icon className="h-3.5 w-3.5" /></span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{c.label}</p>
                    {p && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className={tag}>{p.topic}</span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${LEVEL[p.difficulty]}`}>{p.difficulty}</span>
                        <span className={tag}>{p.points} pts</span>
                        <span className={tag}>{p.timeLimitSeconds}s</span>
                        <span className={tag}>{p.testCases.trim() ? p.testCases.trim().split('\n').length : 0} tests</span>
                      </div>
                    )}
                    {r.error && <p className="mt-1.5 text-xs text-red-400">{r.error}</p>}
                    {r.warning && <p className="mt-1.5 text-xs text-yellow-400">{r.warning}</p>}
                    {entry?.status === 'error' && <p className="mt-1.5 text-xs text-red-400">{entry.message}</p>}
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-neutral-800 px-4 py-3">
            <button
              type="button"
              onClick={runImport}
              disabled={running || ready.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-400 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-blue-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconPlay className="h-3.5 w-3.5" />
              {running ? `Importing ${progress} / ${ready.length}…` : `Import ${ready.length || ''} ${ready.length === 1 ? 'problem' : 'problems'}`.replace('  ', ' ')}
            </button>
            {running && <button type="button" onClick={() => { stopRef.current = true }} className={ghost}><IconStop className="h-3.5 w-3.5" />Stop</button>}
            <span className="flex-1" />
            {finished && (
              <span className="text-sm font-semibold">
                <span className="text-blue-400">{added} added</span>
                {failed > 0 && <span className="text-red-400"> · {failed} failed</span>}
                {stopRef.current && <span className="font-normal text-neutral-400"> · stopped early</span>}
              </span>
            )}
          </div>
        </section>
      </div>

      <details className="group mt-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 text-sm text-neutral-300">
        <summary className="flex cursor-pointer list-none items-center gap-2.5 font-semibold text-white [&::-webkit-details-marker]:hidden">
          <IconBook className="h-4 w-4 text-blue-400" />Format guide
          <Svg className="ml-auto h-4 w-4 transition-transform group-open:rotate-180"><path d="m6 9 6 6 6-6" /></Svg>
        </summary>
        <div className="mt-4 grid gap-3.5 md:grid-cols-3">
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-3.5 text-[13px] text-neutral-400">
            <b className="mb-1.5 block text-white">Required columns</b>title, topic, difficulty (EASY / MEDIUM / HARD)
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-3.5 text-[13px] text-neutral-400">
            <b className="mb-1.5 block text-white">Optional columns</b>description, constraints, sample_input, sample_output, explanation, hint, editorial, test_cases, time_limit_seconds (default 1), points (default 10)
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-3.5 text-[13px] text-neutral-400">
            <b className="mb-1.5 block text-white">test_cases</b>One per line as <code className="text-blue-400">input =&gt; output</code>. Text can contain commas, brackets, semicolons and new lines. Write a quote inside text as two quotes (<code>it''s</code>). Lines starting with <code>--</code> are ignored.
          </div>
        </div>
        <div className="mt-4">
          <b className="text-xs text-white">topic can be any name. Existing ones:</b>
          <div className="mt-2 flex flex-wrap gap-1.5">{TOPICS.map((t) => <span key={t} className={tag}>{t}</span>)}</div>
        </div>
      </details>
    </div>
  )
}

export default BulkAddProblemsPage
