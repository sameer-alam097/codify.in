import { useEffect, useRef, useState } from 'react'

const CODE = {
  Java: `import java.util.Scanner;

public class Main {
    static long add(long a, long b) {
        return a + b;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long x = sc.nextLong();
        long y = sc.nextLong();
        System.out.println(add(x, y));
    }
}`,
  Python: `import sys

def add(a, b):
    return a + b

def solve():
    data = sys.stdin.read().split()
    x = int(data[0])
    y = int(data[1])
    print(add(x, y))

# O(1) time, O(1) space
solve()`,
  'C++': `#include <bits/stdc++.h>
using namespace std;

long long add(long long a, long long b) {
    return a + b;
}

int main() {
    ios::sync_with_stdio(false);
    long long x, y;
    cin >> x >> y;
    cout << add(x, y) << endl;
    return 0;
}`,
}
const TABS = Object.keys(CODE)
const KW = /^(import|public|class|static|void|int|long|new|return|using|namespace|print|while|for|in|def|nullptr)$/
const FN = /^(main|println|nextInt|nextLong|close|map|read|split|cin|cout|add|solve|range|append|sync_with_stdio|tie)$/

// Tiny syntax highlighter -> React nodes (no innerHTML)
function highlight(src) {
  const out = []
  let buf = ''
  let k = 0
  const flush = () => { if (buf) { out.push(buf); buf = '' } }
  const span = (cls, text) => { flush(); out.push(<span key={k++} className={cls}>{text}</span>) }
  const re = /(#.*|\/\/.*)|(\b[A-Za-z_]\w*\b)|(\b\d+\b)|([\s\S])/g
  let m
  while ((m = re.exec(src))) {
    const [, c, w, n, o] = m
    if (c) {
      if (/^#include/.test(c)) { span('co-k', '#include'); buf += c.slice(8) } else span('co-c', c)
    } else if (w) {
      if (KW.test(w)) span('co-k', w)
      else if (FN.test(w)) span('co-f', w)
      else buf += w
    } else if (n) span('co-n', n)
    else buf += o
  }
  flush()
  return out
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function HeroEditor() {
  const [lang, setLang] = useState('Java')
  const [text, setText] = useState('')
  const [status, setStatus] = useState('Typing…')
  const [passed, setPassed] = useState(0)
  const [verdict, setVerdict] = useState(false)
  const job = useRef(0)
  const timers = useRef(new Set())
  const edRef = useRef(null)

  const later = (fn, ms, id) => {
    const t = setTimeout(() => { timers.current.delete(t); if (id === job.current) fn() }, ms)
    timers.current.add(t)
  }
  const reset = () => { setPassed(0); setVerdict(false) }

  const run = () => {
    const id = job.current
    const rm = reduced()
    setStatus('Running…')
    ;[0, 1, 2].forEach((k) => later(() => setPassed(k + 1), rm ? 0 : 450 * (k + 1), id))
    later(() => { setVerdict(true); setStatus('Done') }, rm ? 0 : 450 * 4, id)
  }

  const type = (l) => {
    const id = ++job.current
    const src = CODE[l]
    reset()
    if (reduced()) { setText(src); setStatus('Ready'); run(); return }
    setText('')
    setStatus('Typing…')
    let i = 0
    const step = () => {
      if (id !== job.current) return
      i += 2
      setText(src.slice(0, i))
      if (i < src.length) later(step, 22, id)
      else { setStatus('Ready'); later(run, 700, id) }
    }
    step()
  }

  useEffect(() => {
    type('Java')
    const pending = timers.current
    return () => { job.current += 1; pending.forEach(clearTimeout); pending.clear() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pick = (l) => { setLang(l); type(l) }
  const onMove = (e) => {
    if (reduced() || !edRef.current) return
    const r = edRef.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    edRef.current.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`
  }
  const onLeave = () => { if (edRef.current) edRef.current.style.transform = '' }

  return (
    <div ref={edRef} className="co-ed" aria-label="Live code editor demo" onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="co-eh">
        <span className="co-dot" /><span className="co-dot" /><span className="co-dot" />
        <div className="co-tabs">
          {TABS.map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => pick(l)}>{l}</button>
          ))}
        </div>
      </div>
      <div className="co-pt">Sum of Two Numbers <small>Easy · 10 pts</small></div>
      <pre className="co-pre"><code>{highlight(text)}<span className="co-caret" /></code></pre>
      <div className={`co-verdict${verdict ? ' on' : ''}`}>
        <svg className="co-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
        {' '}Accepted — 3/3 test cases passed in 14 ms
      </div>
      <div className="co-run">
        <button type="button" onClick={() => { job.current += 1; reset(); run() }}>Run code</button>
        <span className="co-rs">{status}</span>
        <div className="co-cases">
          {[1, 2, 3].map((n) => <span key={n} className={`co-cs${passed >= n ? ' ok' : ''}`}>Case {n}</span>)}
        </div>
      </div>
    </div>
  )
}
