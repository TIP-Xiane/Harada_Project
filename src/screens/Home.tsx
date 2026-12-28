import Help from '../Help'
import { useData } from '../store'

const AROUND = ['Stamina', 'Speed', 'Strength', 'Recovery', 'Food', 'Mind', 'Gear', 'Support']
const CELLS = [...AROUND.slice(0, 4), 'Half marathon', ...AROUND.slice(4)]

export default function Home() {
  const { goal } = useData()
  return (
    <section>
      <div className="hero">
        <div>
          <h1>One goal, written out into 64 actions</h1>
          <p className="lead">The Harada Method, created by Japanese coach Takashi Harada, turns a big goal into things you can do today. Shohei Ohtani's high school chart made it famous.</p>
          <p className="row">
            <a className="btn" href="#chart">{goal.title ? 'Open my chart' : 'Start my chart'}</a>
            <a className="btn quiet" href={goal.title ? '#today' : '#goal'}>{goal.title ? "Tick today's routines" : 'Write my goal first'}</a>
          </p>
          {goal.title && <p className="muted">Your goal: {goal.title}</p>}
        </div>
        <figure>
          <div className="demo" aria-hidden="true">
            {CELLS.map((c, i) => <span key={c} className={i === 4 ? 'mid' : ''} style={{ animationDelay: `${i === 4 ? 0 : 0.5 + i * 0.18}s` }}>{c}</span>)}
          </div>
          <figcaption className="muted">Example: the centre of a runner's chart</figcaption>
        </figure>
      </div>
      <Help id="home"><li>Press “Start my chart” to begin, or “Write my goal first”.</li><li>Open “Guide” in the menu for the daily, weekly and monthly steps.</li></Help>
      <h2>How the chart works</h2>
      <ol className="how">
        <li><b>Write your goal in the centre.</b> Make it specific and give it a date.</li>
        <li><b>Surround it with 8 pillars.</b> These are the areas that support the goal.</li>
        <li><b>Give each pillar 8 actions.</b> Each one should be something you can actually do. That makes 64.</li>
      </ol>
      <h2>Then use it every day</h2>
      <dl className="tools">
        <div><dt><a href="#today">Today</a></dt><dd>Stamp the routines you completed and write a short diary.</dd></div>
        <div><dt><a href="#history">History</a></dt><dd>Look back at past days, streaks, diary entries and self-check scores.</dd></div>
        <div><dt><a href="#check">Self-check</a></dt><dd>Once a month, see which habits are strong and which to work on.</dd></div>
      </dl>
    </section>
  )
}
