import Help from '../Help'
import { useEffect, useRef, useState } from 'react'
import { useData, setCell, setGoal, addRoutine, activeRoutines, fillChart } from '../store'
import { EXAMPLE, EXAMPLE_GOAL } from '../content'

// Position 0..8 inside a 3x3 block; 4 is the centre.
const AROUND = [0, 1, 2, 3, 5, 6, 7, 8]
/** Cell id for block b (4 = centre block) at position i. */
function idAt(b: number, i: number) {
  if (b === 4) return i === 4 ? 'goal' : `p${AROUND.indexOf(i)}`
  const p = AROUND.indexOf(b)
  return i === 4 ? `p${p}` : `a${p}-${AROUND.indexOf(i)}`
}

export function loadExample() {
  const cells: Record<string, string> = {}
  EXAMPLE.forEach(([name, actions], p) => { cells[`p${p}`] = name; actions.forEach((text, i) => (cells[`a${p}-${i}`] = text)) })
  fillChart(EXAMPLE_GOAL, cells)
}

export default function Chart() {
  const data = useData()
  const [focus, setFocus] = useState(4)
  const [editing, setEditing] = useState<string | null>(null)
  const text = (id: string) => (id === 'goal' ? data.goal.title : data.cells[id]?.text ?? '')
  const filled = Array.from({ length: 8 }, (_, p) => Array.from({ length: 8 }, (_, i) => text(`a${p}-${i}`)).filter(Boolean).length).reduce((a, b) => a + b, 0)
  const isEmpty = !data.goal.title && !Object.values(data.cells).some(c => c.text)
  const inRoutine = new Set(activeRoutines(data).map(r => r.from))

  const block = (b: number) => (
    <div key={b} className={`block ${b === 4 ? 'core' : ''} ${b === focus ? 'focus' : ''}`}>
      {Array.from({ length: 9 }, (_, i) => {
        const id = idAt(b, i), t = text(id)
        const kind = id === 'goal' ? 'goal' : id[0] === 'p' ? 'pillar' : 'action'
        return (
          <button key={i} className={`cell ${kind} ${t ? '' : 'blank'}`} onClick={() => setEditing(id)}>
            <span>{t || (kind === 'goal' ? 'Your goal' : kind === 'pillar' ? 'Pillar' : '+')}</span>
            {inRoutine.has(id) && <i aria-label="in daily routine" />}
          </button>
        )
      })}
    </div>
  )

  return (
    <section>
      <h1>Open Window 64</h1>
      <Help id="chart"><li>Tap the centre square and write your main goal.</li><li>Tap the 8 squares around it to name your pillars. On a phone, use the buttons above the chart to open each pillar.</li><li>Tap an empty square and write one action. For actions you will repeat daily, choose “Save and add to daily routine”. Start with 3 to 5.</li></Help>
      <p className="lead">Put your goal in the centre, name 8 pillars that support it, then give each pillar 8 actions. {filled} of 64 actions filled.</p>
      {isEmpty && <p><button className="btn" onClick={loadExample}>Fill with an example</button> <span className="muted">or tap the centre square to start your own.</span></p>}
      <div className="pillar-tabs" role="group" aria-label="Show part of the chart">
        <button aria-pressed={focus === 4} onClick={() => setFocus(4)}>Centre</button>
        {AROUND.map((b, p) => <button key={b} aria-pressed={focus === b} onClick={() => setFocus(b)}>{text(`p${p}`) || `Pillar ${p + 1}`}</button>)}
      </div>
      <div className="mandala">{Array.from({ length: 9 }, (_, b) => block(b))}</div>
      {editing && <Editor id={editing} initial={text(editing)} added={inRoutine.has(editing)} onClose={() => setEditing(null)} />}
    </section>
  )
}

function Editor({ id, initial, added, onClose }: { id: string; initial: string; added: boolean; onClose: () => void }) {
  const [value, setValue] = useState(initial)
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  const label = id === 'goal' ? 'Main goal' : id[0] === 'p' ? 'Supporting pillar' : 'Action'
  const save = () => { const v = value.trim(); if (v !== initial) id === 'goal' ? setGoal({ title: v }) : setCell(id, v) }
  return (
    <dialog ref={ref} onClose={onClose}>
      <form method="dialog" onSubmit={save}>
        <label htmlFor="cell-text">{label}</label>
        <textarea id="cell-text" rows={3} autoFocus value={value} maxLength={id === 'goal' ? 120 : 60} onChange={e => setValue(e.target.value)} />
        <div className="row">
          <button className="btn">Save</button>
          <button type="button" className="btn quiet" onClick={() => ref.current?.close()}>Cancel</button>
          {id[0] === 'a' && (added
            ? <span className="muted">In your daily routine</span>
            : <button type="button" className="btn quiet" disabled={!value.trim()} onClick={() => { save(); addRoutine(value.trim(), id); ref.current?.close() }}>Save and add to daily routine</button>)}
        </div>
      </form>
    </dialog>
  )
}
