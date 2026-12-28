// All data access lives here. Every record carries `updatedAt`, so a sync
// service (for example Supabase) can later be added with newest-wins merging.
import { useSyncExternalStore } from 'react'

export type Stamped = { updatedAt: number }
export type Goal = Stamped & { title: string; deadline: string; [field: string]: string | number }
export type Cell = Stamped & { text: string }
export type Routine = Stamped & { id: string; title: string; from?: string; createdOn: string; deleted?: boolean }
export type Check = Stamped & { done: boolean }
export type Diary = Stamped & { good: string; improve: string; tomorrow: string; mood: number }
export type Question = Stamped & { id: string; text: string; deleted?: boolean }
export type Assessment = Stamped & { id: string; date: string; answers: number[]; custom?: Record<string, number> }

export type Review = Stamped & { worked: string; change: string; focus: string }
export type Data = {
  version: 1
  goal: Goal
  cells: Record<string, Cell>          // "p0".."p7" pillars, "a0-0".."a7-7" actions
  routines: Record<string, Routine>
  checks: Record<string, Check>        // "YYYY-MM-DD|routineId"
  diary: Record<string, Diary>         // "YYYY-MM-DD"
  assessments: Record<string, Assessment>
  reviews: Record<string, Review>      // keyed by the Monday of the week
  questions: Record<string, Question>  // the owner's own self-check statements
}

const KEY = 'harada.data.v1'
export const empty = (): Data => ({ version: 1, goal: { title: '', deadline: '', updatedAt: 0 }, cells: {}, routines: {}, checks: {}, diary: {}, assessments: {}, questions: {}, reviews: {} })

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...empty(), ...JSON.parse(raw) }
  } catch { /* storage blocked or damaged: start empty */ }
  return empty()
}

let data = load()
export let saveFailed = false
const listeners = new Set<() => void>()
function commit(next: Data) {
  data = next
  try { localStorage.setItem(KEY, JSON.stringify(data)); saveFailed = false } catch { saveFailed = true }
  listeners.forEach(f => f())
}
if (typeof window !== 'undefined') window.addEventListener('storage', e => { if (e.key === KEY) { data = load(); listeners.forEach(f => f()) } })

export const useData = () => useSyncExternalStore(f => { listeners.add(f); return () => listeners.delete(f) }, () => data)

const now = () => Date.now()
export const uid = () => Math.random().toString(36).slice(2, 10) + now().toString(36)

export const setGoal = (patch: Record<string, string>) => commit({ ...data, goal: { ...data.goal, ...patch, updatedAt: now() } })
export function setCell(id: string, text: string) {
  const routines = { ...data.routines }
  if (text) for (const r of Object.values(routines)) if (r.from === id && !r.deleted) routines[r.id] = { ...r, title: text, updatedAt: now() }
  commit({ ...data, routines, cells: { ...data.cells, [id]: { text, updatedAt: now() } } })
}
export function addRoutine(title: string, from?: string) {
  const id = uid()
  commit({ ...data, routines: { ...data.routines, [id]: { id, title, from, createdOn: today(), updatedAt: now() } } })
}
export const removeRoutine = (id: string) => commit({ ...data, routines: { ...data.routines, [id]: { ...data.routines[id], deleted: true, updatedAt: now() } } })
export const restoreRoutine = (id: string) => commit({ ...data, routines: { ...data.routines, [id]: { ...data.routines[id], deleted: false, updatedAt: now() } } })
export const setCheck = (date: string, id: string, done: boolean) => commit({ ...data, checks: { ...data.checks, [`${date}|${id}`]: { done, updatedAt: now() } } })
export function setDiary(date: string, patch: Partial<Diary>) {
  const prev = data.diary[date] ?? { good: '', improve: '', tomorrow: '', mood: 0, updatedAt: 0 }
  commit({ ...data, diary: { ...data.diary, [date]: { ...prev, ...patch, updatedAt: now() } } })
}
export function addAssessment(answers: number[], custom: Record<string, number>) {
  const id = uid()
  commit({ ...data, assessments: { ...data.assessments, [id]: { id, date: today(), answers, custom, updatedAt: now() } } })
}
export function addQuestion(text: string) {
  const id = uid()
  commit({ ...data, questions: { ...data.questions, [id]: { id, text, updatedAt: now() } } })
}
export const removeQuestion = (id: string) => commit({ ...data, questions: { ...data.questions, [id]: { ...data.questions[id], deleted: true, updatedAt: now() } } })

export function setReview(week: string, patch: Partial<Review>) {
  const prev = data.reviews[week] ?? { worked: '', change: '', focus: '', updatedAt: 0 }
  commit({ ...data, reviews: { ...data.reviews, [week]: { ...prev, ...patch, updatedAt: now() } } })
}
/** Replaces the chart only. Diary, routines and results are left alone. */
export function fillChart(title: string, cells: Record<string, string>) {
  const t = now()
  commit({ ...data, goal: { ...data.goal, title, updatedAt: t }, cells: Object.fromEntries(Object.entries(cells).map(([k, text]) => [k, { text, updatedAt: t }])) })
}
export const replaceAll = (next: Data) => commit(next)

/** Newest record wins. Used by backup restore, and later by sync. */
export function merge(incoming: unknown) {
  const x = incoming as Data
  const isObj = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v)
  if (!isObj(x) || x.version !== 1 || !isObj(x.goal) || !isObj(x.cells)) throw new Error('Not a Harada planner backup')
  const pick = <T extends Stamped>(a: Record<string, T>, b: Record<string, T> = {}) => {
    const out = { ...a }
    for (const [k, v] of Object.entries(b)) if (!out[k] || v.updatedAt > out[k].updatedAt) out[k] = v
    return out
  }
  commit({
    version: 1,
    goal: x.goal.updatedAt > data.goal.updatedAt ? x.goal : data.goal,
    cells: pick(data.cells, x.cells), routines: pick(data.routines, x.routines), checks: pick(data.checks, x.checks),
    diary: pick(data.diary, x.diary), assessments: pick(data.assessments, x.assessments), questions: pick(data.questions, x.questions), reviews: pick(data.reviews, x.reviews),
  })
}

// ---- dates (local time) ----
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const today = () => iso(new Date())
export const addDays = (date: string, n: number) => { const [y, m, d] = date.split('-').map(Number); return iso(new Date(y, m - 1, d + n)) }
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
export const pretty = (date: string) => { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) }

export const monday = (date: string) => { const [y, m, d] = date.split('-').map(Number); return addDays(date, -((new Date(y, m - 1, d).getDay() + 6) % 7)) }
export const activeRoutines = (d: Data) => Object.values(d.routines).filter(r => !r.deleted)
/** Routines that belonged to a given day, including ones removed later. */
export const routinesOn = (d: Data, date: string) => Object.values(d.routines).filter(r =>
  d.checks[`${date}|${r.id}`]?.done || (r.createdOn <= date && (!r.deleted || iso(new Date(r.updatedAt)) > date)))
export function streak(d: Data, id: string) {
  const done = (date: string) => d.checks[`${date}|${id}`]?.done
  let day = done(today()) ? today() : addDays(today(), -1)
  let n = 0
  while (done(day)) { n++; day = addDays(day, -1) }
  return n
}
