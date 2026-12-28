import { useEffect, useState } from 'react'
import Home from './screens/Home'
import Guide from './screens/Guide'
import Review from './screens/Review'
import Chart from './screens/Chart'
import Today from './screens/Today'
import GoalSheet from './screens/Goal'
import History from './screens/History'
import SelfCheck from './screens/SelfCheck'
import Settings from './screens/Settings'
import { useData, saveFailed, daysBetween, today } from './store'

const PAGES = { home: ['Home', Home], chart: ['Chart', Chart], today: ['Today', Today], goal: ['Goal', GoalSheet], review: ['Review', Review], history: ['History', History], check: ['Self-check', SelfCheck], guide: ['Guide', Guide], settings: ['Settings', Settings] } as const
type Page = keyof typeof PAGES
const fromHash = (): Page => { const h = location.hash.slice(1); return h in PAGES ? (h as Page) : 'home' }

const THEME = 'harada.theme'
function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    let saved: string | null = null
    try { saved = localStorage.getItem(THEME) } catch { /* use system */ }
    if (saved) document.documentElement.dataset.theme = saved
    const current = document.documentElement.dataset.theme
    return current ? current === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  })
  const flip = () => {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem(THEME, next) } catch { /* not remembered */ }
    setDark(!dark)
  }
  return <button className="toggle" role="switch" aria-checked={dark} onClick={flip}><i aria-hidden="true" />Dark mode</button>
}

export default function App() {
  const [page, setPage] = useState<Page>(fromHash)
  const [menu, setMenu] = useState(false)
  const { goal } = useData()
  useEffect(() => { const f = () => { setPage(fromHash()); setMenu(false); window.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const Screen = PAGES[page][1]
  const left = goal.deadline ? daysBetween(today(), goal.deadline) : null
  return (
    <>
      <header>
        <a className="brand" href="#home">Harada planner</a>
        <button className="menu" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>Menu</button>
        <nav id="nav" aria-label="Main" className={menu ? 'open' : ''}>
          {Object.entries(PAGES).map(([k, [label]]) => <a key={k} href={'#' + k} aria-current={k === page ? 'page' : undefined}>{label}</a>)}
        </nav>
        <ThemeToggle />
      </header>
      <main>
        {saveFailed && <p className="warn" role="alert">This browser is not saving your changes. Download a backup in Settings.</p>}
        {left !== null && page !== 'settings' && page !== 'home' && <p className="countdown">{left > 0 ? `${left} ${left === 1 ? 'day' : 'days'} to your goal` : left === 0 ? 'Your goal date is today' : `Goal date passed ${-left} ${left === -1 ? 'day' : 'days'} ago`}</p>}
        <div className="page" key={page}><Screen /></div>
      </main>
    </>
  )
}
