import Help from '../Help'
import { useState } from 'react'
import { useData, activeRoutines, setCheck, addRoutine, removeRoutine, restoreRoutine, setDiary, streak, today, addDays, pretty } from '../store'

export default function Today() {
  const data = useData()
  const [date, setDate] = useState(today)
  const [title, setTitle] = useState('')
  const [removed, setRemoved] = useState<{ id: string; title: string } | null>(null)
  const routines = activeRoutines(data)
  const plan = data.diary[addDays(date, -1)]?.tomorrow
  const done = routines.filter(r => data.checks[`${date}|${r.id}`]?.done).length
  const entry = data.diary[date]
  return (
    <section>
      <div className="row between">
        <h1>{date === today() ? 'Today' : pretty(date)}</h1>
        <div className="row">
          <button className="btn quiet" onClick={() => setDate(addDays(date, -1))}>Previous day</button>
          <button className="btn quiet" disabled={date >= today()} onClick={() => setDate(addDays(date, 1))}>Next day</button>
        </div>
      </div>
      {plan && <p className="plan"><b>Planned the day before:</b> {plan}</p>}
      <p className="muted"><a href="#review">Do your weekly review</a></p>
      <Help id="today"><li>Press the circle beside a routine when you have done it. Press it again to undo.</li><li>At the end of the day, pick a mood and write a line or two.</li><li>Write tomorrow’s plan. It shows at the top of this page the next day.</li></Help>
      <div className="two">
        <div>
          <h2>Routines</h2>
          {routines.length > 0 && <p className="muted">{done} of {routines.length} done</p>}
          {routines.length === 0 && <p>No routines yet. Add one here, or open an action on the <a href="#chart">chart</a> and add it.</p>}
          <ul className="routines">
            {routines.map(r => {
              const on = !!data.checks[`${date}|${r.id}`]?.done, n = streak(data, r.id)
              return (
                <li key={r.id}>
                  <button className="hanko" aria-pressed={on} aria-label={`${r.title}: ${on ? 'done' : 'not done'}`} onClick={() => setCheck(date, r.id, !on)}><span>済</span></button>
                  <span className="grow">{r.title}{n > 0 && <small>{n} day streak</small>}</span>
                  <button className="link" onClick={() => { removeRoutine(r.id); setRemoved(r) }} aria-label={`Remove ${r.title}`}>Remove</button>
                </li>
              )
            })}
          </ul>
          {removed && <p className="row" role="status"><span>Removed “{removed.title}”.</span><button className="btn quiet" onClick={() => { restoreRoutine(removed.id); setRemoved(null) }}>Undo</button></p>}
          <form className="row" onSubmit={e => { e.preventDefault(); if (title.trim()) { addRoutine(title.trim()); setTitle('') } }}>
            <input id="new-routine" className="grow" aria-label="New routine" placeholder="New routine" value={title} maxLength={80} onChange={e => setTitle(e.target.value)} />
            <button className="btn">Add routine</button>
          </form>
        </div>
        <div>
          <h2>Diary</h2>
          <p className="muted">Saved as you type.</p>
          <fieldset className="mood">
            <legend>How was the day?</legend>
            {['Hard', 'Low', 'Okay', 'Good', 'Great'].map((m, i) => <button type="button" key={m} aria-pressed={entry?.mood === i + 1} onClick={() => setDiary(date, { mood: i + 1 })}>{m}</button>)}
          </fieldset>
          {([['good', 'What went well'], ['improve', 'What to improve'], ['tomorrow', 'Plan for tomorrow']] as const).map(([k, label]) => (
            <div key={k} className="field">
              <label htmlFor={k}>{label}</label>
              <textarea id={k} className="ruled" rows={3} value={entry?.[k] ?? ''} onChange={e => setDiary(date, { [k]: e.target.value })} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
