import { useState, type ReactNode } from 'react'

/** "What to do here" box. Stays closed once the owner closes it. */
export default function Help({ id, children }: { id: string; children: ReactNode }) {
  const key = 'harada.help.' + id
  const [open] = useState(() => { try { return localStorage.getItem(key) !== 'closed' } catch { return true } })
  return (
    <details className="help" open={open} onToggle={e => { try { localStorage.setItem(key, e.currentTarget.open ? 'open' : 'closed') } catch { /* not remembered */ } }}>
      <summary>What to do here</summary>
      <ol>{children}</ol>
    </details>
  )
}
