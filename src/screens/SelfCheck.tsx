import Help from '../Help'
import { useState } from 'react'
import { useData, addAssessment, addQuestion, removeQuestion, addRoutine, activeRoutines, pretty } from '../store'
import { THEMES, QUESTIONS, INSIGHTS } from '../content'

const DRAFT = 'harada.draft.check.v2'
type Draft = Record<string, number>  // built-in statements use "b0".."b32", own ones their id
const readDraft = (): Draft => { try { return JSON.parse(localStorage.getItem(DRAFT)!) ?? {} } catch { return {} } }
const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length
export const score = (a: number[]) => Math.round(((avg(a) - 1) / 4) * 100)
const level = (s: number) => (s >= 70 ? 'strong' : s >= 45 ? 'growing' : 'start')
const LABEL = { strong: 'Strong', growing: 'Growing', start: 'Starting out' }

export default function SelfCheck() {
  const data = useData()
  const results = Object.values(data.assessments).sort((a, b) => b.updatedAt - a.updatedAt)
  const own = Object.values(data.questions).filter(q => !q.deleted)
  const [draft, setDraft] = useState(readDraft)
  const [open, setOpen] = useState(() => results.length === 0 || Object.keys(draft).length > 0)
  const [text, setText] = useState('')
  const keys = [...QUESTIONS.map((_, i) => 'b' + i), ...own.map(q => q.id)]
  const count = keys.filter(k => draft[k]).length
  const save = (next: Draft) => { setDraft(next); try { localStorage.setItem(DRAFT, JSON.stringify(next)) } catch { /* draft is optional */ } }
  const finish = () => {
    addAssessment(QUESTIONS.map((_, i) => draft['b' + i]), Object.fromEntries(own.map(q => [q.id, draft[q.id]])))
    setDraft({}); setOpen(false); scrollTo(0, 0)
    try { localStorage.removeItem(DRAFT) } catch { /* ignore */ }
  }
  const statement = (k: string, q: string) => (
    <fieldset className="q" key={k}>
      <legend>{q}</legend>
      {[1, 2, 3, 4, 5].map(v => <label key={v}><input type="radio" id={`${k}-${v}`} name={k} checked={draft[k] === v} onChange={() => save({ ...draft, [k]: v })} /><span>{v}</span></label>)}
    </fieldset>
  )

  const [latest, previous] = results
  let from = 0
  const themes = latest ? THEMES.map(t => {
    const a = from; from += t.items.length
    const s = score(latest.answers.slice(a, from))
    return { name: t.name, s, diff: previous ? s - score(previous.answers.slice(a, from)) : 0 }
  }) : []
  const sorted = [...themes].sort((a, b) => b.s - a.s)
  const best = sorted[0], focus = sorted[sorted.length - 1]
  const mine = Object.values(latest?.custom ?? {})
  const taken = new Set(activeRoutines(data).map(r => r.title))

  return (
    <section className="narrow">
      <h1>Self-reliance check</h1>
      <Help id="check"><li>Rate each statement from 1 (rarely) to 5 (almost always). Answer honestly.</li><li>Press “See my results” at the bottom.</li><li>Work on the area it suggests, then check again in a month.</li></Help>
      <p className="lead">Rate each statement from 1 (rarely) to 5 (almost always). Repeat it monthly to see change.</p>
      {latest && !open && <>
        <p className="score">{score(latest.answers)}<small> out of 100, {pretty(latest.date)}</small></p>
        <p className="lead">{best.s === focus.s ? 'Your five areas are even. Pick the one that matters most for your goal.' : <>Your strongest area is <b>{best.name}</b>. The best place to work next is <b>{focus.name}</b>.</>}</p>
        {themes.map(t => {
          const info = INSIGHTS[t.name], lv = level(t.s)
          return (
            <article className="result" key={t.name}>
              <div className="bar"><h3>{t.name}</h3><meter min={0} max={100} value={t.s} aria-label={`${t.name} score`} /><span>{t.s}{t.diff !== 0 && <small> {t.diff > 0 ? '+' : ''}{t.diff}</small>}</span></div>
              <p><b>{LABEL[lv]}.</b> {info[lv]}</p>
              <p className="muted">{info.research} <a href={info.url} target="_blank" rel="noreferrer">{info.source}</a></p>
              {t.name === focus.name && (taken.has(info.step)
                ? <p className="muted">Added to your daily routines: {info.step}</p>
                : <button className="btn" onClick={() => addRoutine(info.step)}>Add routine: {info.step}</button>)}
            </article>
          )
        })}
        {mine.length > 0 && <p>Your own statements: <b>{score(mine)}</b> out of 100.</p>}
        <p className="muted">This is a reflection tool, not a tested psychological measure. The studies support the behaviours, not this score. The levels (70 and above is strong, 45 to 69 is growing) are a simple guide chosen for this app.</p>
        <button className="btn" onClick={() => { setOpen(true); scrollTo(0, 0) }}>Take the check again</button>
        {results.length > 1 && <><h2>Past scores</h2><table><tbody>{results.map(r => <tr key={r.id}><td>{pretty(r.date)}</td><td>{score(r.answers)}</td></tr>)}</tbody></table></>}
      </>}
      {open && <>
        {(() => { let n = 0; return THEMES.map(t => <div key={t.name}><h2>{t.name}</h2>{t.items.map(q => statement('b' + n++, q))}</div>) })()}
        <h2>My own statements</h2>
        <p className="muted">Add statements of your own, for example ones from a Harada Method book you own. They get their own score.</p>
        {own.map(q => <div key={q.id}>{statement(q.id, q.text)}<button className="link" onClick={() => removeQuestion(q.id)}>Remove this statement</button></div>)}
        <form className="row" onSubmit={e => { e.preventDefault(); if (text.trim()) { addQuestion(text.trim()); setText('') } }}>
          <input id="own-q" className="grow" aria-label="New statement" placeholder="Type a statement" value={text} maxLength={200} onChange={e => setText(e.target.value)} />
          <button className="btn quiet">Add statement</button>
        </form>
        <div className="row sticky">
          <button className="btn" disabled={count < keys.length} onClick={finish}>See my results</button>
          <span className="muted">{count} of {keys.length} answered</span>
          {results.length > 0 && <button className="btn quiet" onClick={() => setOpen(false)}>Back to results</button>}
        </div>
      </>}
    </section>
  )
}
