const STEPS: [string, string, string, string][] = [
  ['goal', 'Write your goal', 'Open Goal and fill in what you want and by when.', 'Once, then when it changes'],
  ['chart', 'Build your chart', 'Name 8 pillars around the goal. Tap a square to type. Add actions a few at a time; you do not need all 64 today.', 'Over your first week'],
  ['chart', 'Pick a few routines', 'Tap an action, then "Save and add to daily routine". Start with 3 to 5.', 'Start small'],
  ['today', 'Stamp and write', 'Tap the circle when a routine is done. Write a short diary and a plan for tomorrow.', 'Every day'],
  ['review', 'Review the week', 'See what you completed and choose one focus for next week.', 'Every week'],
  ['check', 'Check yourself', 'Rate the statements and see which area to work on.', 'Every month'],
]

export default function Guide() {
  return (
    <section className="narrow">
      <h1>User guide</h1>
      <ol className="how">
        {STEPS.map(([to, title, text, when]) => <li key={title}><a href={'#' + to}><b>{title}</b></a> <small>{when}</small><br />{text}</li>)}
      </ol>
      <h2>Looking back</h2>
      <p>History shows past days, diary entries and self-check scores. Tap a day in the calendar to open it.</p>
      <h2>Keeping your data safe</h2>
      <p>Everything is saved in this browser only. Clearing browser data erases it, so download a backup in <a href="#settings">Settings</a> now and then. Restore that file to use your data on another device.</p>
    </section>
  )
}
