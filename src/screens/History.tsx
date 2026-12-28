import Help from '../Help'
import { useState } from 'react'
import { useData, activeRoutines, routinesOn, streak, today, addDays, pretty, type Data } from '../store'
import { THEMES } from '../content'
import { score } from './SelfCheck'

const MOODS = ['', 'Hard', 'Low', 'Okay', 'Good', 'Great']

function Day({ data, date }: { data: Data; date: string }) {
  const list = routinesOn(data, date), e = data.diary[date]
  return (
    <article className="day" aria-live="polite">
      <h3>{pretty(date)} {e?.mood ? <small>{MOODS[e.mood]}</small> : null}</h3>
      {list.length === 0 ? <p className="muted">No routines on this day.</p> :
        <ul>{list.map(r => { const on = data.checks[`${date}|${r.id}`]?.done; return <li key={r.id} className={on ? 'on' : ''}>{on ? '済' : '○'} {r.title} <small>{on ? 'done' : 'not done'}</small></li> })}</ul>}
      {e?.good && <p><b>Went well:</b> {e.good}</p>}
      {e?.improve && <p><b>To improve:</b> {e.improve}</p>}
      {e?.tomorrow && <p><b>Plan:</b> {e.tomorrow}</p>}
    </article>
  )
}

export default function History() {
  const data = useData()
  const [tab, setTab] = useState<'routines' | 'diary' | 'check'>('routines')
  const [end, setEnd] = useState(today)
  const [picked, setPicked] = useState(today)
  const days = Array.from({ length: 35 }, (_, i) => addDays(end, i - 34))
  const week = days.slice(-7)
  const routines = activeRoutines(data)
  const entries = Object.entries(data.diary).filter(([, e]) => e.good || e.improve || e.tomorrow || e.mood).sort(([a], [b]) => b.localeCompare(a))
  const results = Object.values(data.assessments).sort((a, b) => b.updatedAt - a.updatedAt)
  const move = (n: number) => { const next = addDays(end, n) > today() ? today() : addDays(end, n); setEnd(next); setPicked(next) }
  return (
    <section className="narrow">
      <h1>History</h1>
      <Help id="history"><li>Routines: tap a day to see what you did.</li><li>Diary: read your past entries.</li><li>Self-check: tap a date to see that result.</li></Help>
      <div className="tabs" role="group" aria-label="History view">
        {([['routines', 'Routines'], ['diary', 'Diary'], ['check', 'Self-check']] as const).map(([k, l]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'routines' && <>
        <h2>{pretty(days[0])} to {pretty(end)}</h2>
        <p className="muted">A deeper colour means more routines done. Tap a day to see it.</p>
        <div className="heat">
          {days.map(d => {
            const list = routinesOn(data, d), n = list.filter(r => data.checks[`${d}|${r.id}`]?.done).length
            return <button key={d} aria-pressed={d === picked} aria-label={`${pretty(d)}: ${n} of ${list.length} done`} onClick={() => setPicked(d)} style={{ ['--level' as string]: list.length ? n / list.length : 0 }}>{Number(d.slice(8))}</button>
          })}
        </div>
        <p className="row"><button className="btn quiet" onClick={() => move(-35)}>Earlier</button><button className="btn quiet" disabled={end >= today()} onClick={() => move(35)}>Later</button></p>
        <Day data={data} date={picked} />
        <h2>7 days by routine</h2>
        {routines.length === 0 ? <p>Add a routine on <a href="#today">Today</a> to start tracking.</p> :
          <table className="week">
            <thead><tr><th>Routine</th>{week.map(d => <th key={d}>{Number(d.slice(8))}</th>)}<th>Streak</th></tr></thead>
            <tbody>{routines.map(r => <tr key={r.id}><td>{r.title}</td>{week.map(d => { const on = data.checks[`${d}|${r.id}`]?.done; return <td key={d} className={on ? 'on' : ''} aria-label={on ? 'done' : 'not done'}>{on ? '●' : '○'}</td> })}<td>{streak(data, r.id)}</td></tr>)}</tbody>
          </table>}
      </>}

      {tab === 'diary' && <>
        {entries.length === 0 && <p>Your diary entries will appear here. <a href="#today">Write today's entry</a>.</p>}
        {entries.map(([d]) => <Day key={d} data={data} date={d} />)}
      </>}

      {tab === 'check' && <>
        {results.length === 0 && <p>No results yet. <a href="#check">Take the self-check</a>.</p>}
        {results.map((r, i) => {
          let from = 0
          return (
            <details key={r.id} open={i === 0}>
              <summary><span>{pretty(r.date)} {r.date.slice(0, 4)}</span><b>{score(r.answers)}</b></summary>
              {THEMES.map(t => { const a = from; from += t.items.length; const s = score(r.answers.slice(a, from)); return <div className="bar" key={t.name}><span>{t.name}</span><meter min={0} max={100} value={s} aria-label={t.name} /><span>{s}</span></div> })}
              {Object.values(r.custom ?? {}).length > 0 && <p className="muted">Your own statements: {score(Object.values(r.custom!))}</p>}
            </details>
          )
        })}
      </>}
    </section>
  )
}
