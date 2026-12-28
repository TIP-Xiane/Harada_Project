import Help from '../Help'
import { useState } from 'react'
import { useData, merge, replaceAll, empty, today } from '../store'
import { loadExample } from './Chart'

const PHRASE = 'Harada Gone'

export default function Settings() {
  const data = useData()
  const [msg, setMsg] = useState('')
  const [confirm, setConfirm] = useState<'erase' | 'example' | null>(null)
  const [phrase, setPhrase] = useState('')
  const close = () => { setConfirm(null); setPhrase('') }
  const json = () => JSON.stringify(data, null, 2)
  const download = () => {
    const url = URL.createObjectURL(new Blob([json()], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: url, download: `harada-backup-${today()}.json` }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const restore = async (file?: File) => {
    if (!file) return
    try { merge(JSON.parse(await file.text())); setMsg('Backup restored. Where both had the same item, the newer one was kept.') }
    catch { setMsg('That file could not be read. Choose a backup made with this app.') }
  }
  return (
    <section className="narrow">
      <h1>Settings</h1>
      <Help id="settings"><li>Press “Download backup” now and then and keep the file safe.</li><li>To move to another device, restore that file there.</li><li>Only use “Erase all data” to start again from nothing.</li></Help>
      <h2>Backup</h2>
      <p>Your data is stored in this browser only. To move it to another device, download a backup there and restore it here.</p>
      <div className="row">
        <button className="btn" onClick={download}>Download backup</button>
        <button className="btn quiet" onClick={() => navigator.clipboard.writeText(json()).then(() => setMsg('Backup copied.'), () => setMsg('Copying is blocked in this browser. Use Download backup.'))}>Copy backup</button>
      </div>
      <div className="field"><label htmlFor="restore">Restore a backup file</label><input id="restore" type="file" accept=".json,application/json" onChange={e => { restore(e.target.files?.[0]); e.target.value = '' }} /></div>
      <p role="status">{msg}</p>
      <h2>Start over</h2>
      {confirm === 'erase' && <form onSubmit={e => {
        e.preventDefault()
        if (phrase.trim() !== PHRASE) return
        replaceAll(empty()); try { localStorage.removeItem('harada.draft.check.v2') } catch { /* ignore */ }
        close(); setMsg('All data erased.')
      }}>
        <p>This permanently erases your chart, goal, routines, diary, reviews and results. Download a backup first if you may want them back.</p>
        <div className="field"><label htmlFor="phrase">Type “{PHRASE}” to confirm</label><input id="phrase" autoComplete="off" autoFocus value={phrase} onChange={e => setPhrase(e.target.value)} /></div>
        <div className="row"><button className="btn danger" disabled={phrase.trim() !== PHRASE}>Erase everything</button><button type="button" className="btn quiet" onClick={close}>Keep my data</button></div>
      </form>}
      {confirm === 'example' && <div className="row"><span>This replaces your chart. Diary, routines and results stay.</span>
        <button className="btn" onClick={() => { loadExample(); close(); setMsg('Example chart loaded.') }}>Replace my chart</button>
        <button className="btn quiet" onClick={close}>Keep my chart</button></div>}
      {!confirm && <div className="row"><button className="btn quiet" onClick={() => setConfirm('example')}>Load example chart</button><button className="btn quiet" onClick={() => setConfirm('erase')}>Erase all data</button></div>}
    </section>
  )
}
