import Help from '../Help'
import { useState } from 'react'
import { useData, setGoal } from '../store'
import { GOAL_STEPS } from '../content'

export default function GoalSheet() {
  const { goal } = useData()
  const [step, setStep] = useState(0)
  const s = GOAL_STEPS[step]
  return (
    <section className="narrow">
      <h1>Long-term goal sheet</h1>
      <Help id="goal"><li>Answer one step, then press “Next step”.</li><li>Set a date in the first step to see a countdown.</li><li>Everything saves as you type. Short answers are fine.</li></Help>
      <ol className="steps">
        {GOAL_STEPS.map((x, i) => <li key={x.title}><button aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>{x.title}</button></li>)}
      </ol>
      <p className="lead">{s.help}</p>
      {s.fields.map(([key, label, example]) => (
        <div className="field" key={key}>
          <label htmlFor={key}>{label}</label>
          {key === 'deadline'
            ? <input id={key} type="date" value={goal.deadline} onChange={e => setGoal({ deadline: e.target.value })} />
            : <textarea id={key} className="ruled" rows={2} placeholder={example && `Example: ${example}`} value={String(goal[key] ?? '')} onChange={e => setGoal({ [key]: e.target.value })} />}
        </div>
      ))}
      <div className="row">
        <button className="btn quiet" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        {step < GOAL_STEPS.length - 1 ? <button className="btn" onClick={() => setStep(step + 1)}>Next step</button> : <a className="btn" href="#chart">Go to the chart</a>}
        <span className="muted">Saved as you type.</span>
      </div>
    </section>
  )
}
