import Help from '../Help'
import { useState } from 'react'
import { useData, routinesOn, setReview, monday, today, addDays, pretty } from '../store'

export default function Review() {
  const data = useData()
  const current = monday(today())
  const [week, setWeek] = useState(current)
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i)).filter(d => d <= today())
  const tally: Record<string, { title: string; done: number; of: number }> = {}
  for (const d of days) for (const r of routinesOn(data, d)) {
    const t = (tally[r.id] ??= { title: r.title, done: 0, of: 0 })
    t.of++; if (data.checks[`${d}|${r.id}`]?.done) t.done++
  }
  const rows = Object.values(tally)
  const done = rows.reduce((a, r) => a + r.done, 0), of = rows.reduce((a, r) => a + r.of, 0)
  const wins = days.filter(d => data.diary[d]?.good)
  const last = data.reviews[addDays(week, -7)]?.focus
  const entry = data.reviews[week]
  return (
    <section className="narrow">
      <h1>Weekly review</h1>
      <Help id="review"><li>Once a week, look at how many times you did each routine.</li><li>Answer the three questions at the bottom.</li><li>Your “one focus” will show on the next week’s review.</li></Help>
      <p className="row">
        <button className="btn quiet" onClick={() => setWeek(addDays(week, -7))}>Previous week</button>
        <button className="btn quiet" disabled={week >= current} onClick={() => setWeek(addDays(week, 7))}>Next week</button>
        <span className="muted">{pretty(week)} to {pretty(addDays(week, 6))}</span>
      </p>
      {last && <p className="plan"><b>Your focus for this week:</b> {last}</p>}
      <h2>What happened</h2>
      {of === 0 ? <p>No routines tracked this week.</p> : <>
        <p>{done} of {of} routine stamps.</p>
        <table><tbody>{rows.map((r, i) => <tr key={i}><td>{r.title}</td><td>{r.done} of {r.of} days</td></tr>)}</tbody></table>
      </>}
      {wins.length > 0 && <ul>{wins.map(d => <li key={d}><b>{pretty(d)}:</b> {data.diary[d].good}</li>)}</ul>}
      <h2>Look ahead</h2>
      {([['worked', 'What worked'], ['change', 'What to change'], ['focus', 'One focus for next week']] as const).map(([k, label]) => (
        <div className="field" key={k}>
          <label htmlFor={k}>{label}</label>
          <textarea id={k} className="ruled" rows={2} value={entry?.[k] ?? ''} onChange={e => setReview(week, { [k]: e.target.value })} />
        </div>
      ))}
      <p className="muted">Saved as you type.</p>
    </section>
  )
}
