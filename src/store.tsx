import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { byId, type Id, type Product } from './catalog'

export const tabs = [
  'Home',
  'Apps',
  'Gaming',
  'AI Hub',
  'Themes',
  "What's New",
  'Downloads',
  'Library',
] as const
export type Tab = (typeof tabs)[number]
type Screen = { tab: Tab; item?: Id; heading?: string; results?: Id[]; query?: string }
type Route = Screen & { depth: number; key: number; scroll: number }
type Navigation = {
  route: Route
  tab: (tab: Tab) => void
  back: () => void
  detail: (p: Product) => void
  collection: (name: string, items: Product[], query?: string) => void
}
const Routing = createContext<Navigation>(null!)
export const useNav = () => useContext(Routing)
function initialRoute(): Route {
  if (history.state?.axes) return history.state.axes
  const id = location.hash.slice(1) as Id
  return { tab: 'Home', item: Object.hasOwn(byId, id) ? id : undefined, depth: 0, key: Date.now(), scroll: 0 }
}
export function NavigationProvider({ children }: { children: ReactNode }) {
  const [route, change] = useState(initialRoute)
  const previous = useRef(route)
  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    history.replaceState({ axes: route }, '')
    const restore = () => change(initialRoute())
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  useLayoutEffect(() => {
    const canvas = document.getElementById('canvas')
    if (canvas) {
      canvas.scrollTop = route.scroll
      if (previous.current !== route) canvas.focus({ preventScroll: true })
    }
    previous.current = route
  }, [route])
  function go(next: Screen, replace = false) {
    const scroll = document.getElementById('canvas')?.scrollTop ?? 0
    history.replaceState({ axes: { ...route, scroll } }, '')
    const entry = { ...next, depth: replace ? 0 : route.depth + 1, key: Date.now(), scroll: 0 }
    const url = location.pathname + (next.item ? '#' + next.item : '')
    if (replace) history.replaceState({ axes: entry }, '', url)
    else history.pushState({ axes: entry }, '', url)
    change(entry)
  }
  const value: Navigation = {
    route,
    tab: (tab) => go({ tab }, true),
    back: () => (route.depth ? history.back() : go({ tab: route.tab }, true)),
    detail: (product) => go({ tab: route.tab, item: product.id }),
    collection: (heading, items, query) =>
      go({ tab: route.tab, heading, results: items.map((p) => p.id), query }),
  }
  return <Routing.Provider value={value}>{children}</Routing.Provider>
}

type Transfer = { started: number; paused?: number }
type RecordMap = Partial<Record<Id, Transfer>>
const duration = 7500
const finishDelay = 240
export function progress(job: Transfer) {
  return Math.min(100, Math.max(0, Math.floor((((job.paused ?? Date.now()) - job.started) / duration) * 100)))
}
function finished(job: Transfer) {
  return !job.paused && Date.now() - job.started >= duration + finishDelay
}
function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
function useSaved<T>(name: string, initial: T) {
  const key = 'axes.' + name
  const [value, set] = useState<T>(() => read(key, initial))
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  }, [key, value])
  return [value, set] as const
}
function useInventory() {
  const [jobs, setJobs] = useSaved<RecordMap>('downloads', {})
  const [saved, setSaved] = useSaved<Id[]>('saved', [])
  const [wallpaper, setWallpaper] = useSaved('wallpaper', '')
  const [, tick] = useState(0)
  const active = Object.values(jobs).some((job) => !job.paused && !finished(job))
  useEffect(() => {
    if (!active) return
    const timer = setInterval(() => tick((n) => n + 1), 60)
    return () => clearInterval(timer)
  }, [active])
  function download(id: Id) {
    setJobs((prev) => (prev[id] ? prev : { ...prev, [id]: { started: Date.now() } }))
  }
  function pause(id: Id) {
    setJobs((prev) => {
      const job = prev[id]
      if (!job || progress(job) === 100) return prev
      const now = Date.now()
      const next = job.paused ? { started: job.started + now - job.paused } : { ...job, paused: now }
      return { ...prev, [id]: next }
    })
  }
  function cancel(id: Id) {
    setJobs((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }
  function toggleSaved(id: Id) {
    setSaved((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }
  const acquired = (Object.keys(jobs) as Id[])
    .filter((id) => Object.hasOwn(byId, id))
    .sort((a, b) => jobs[b]!.started - jobs[a]!.started)
    .map((id) => byId[id])
  return { jobs, saved, download, pause, cancel, toggleSaved, acquired, wallpaper, setWallpaper }
}
const Inventory = createContext<ReturnType<typeof useInventory>>(null!)
export const useLibrary = () => useContext(Inventory)
export function LibraryProvider({ children }: { children: ReactNode }) {
  return <Inventory.Provider value={useInventory()}>{children}</Inventory.Provider>
}

export function Action({
  p,
  small = false,
  preview = false,
}: {
  p: Product
  small?: boolean
  preview?: boolean
}) {
  const { jobs, download, pause, wallpaper, setWallpaper } = useLibrary()
  const job = jobs[p.id]
  const amount = job ? progress(job) : 0
  const complete = job && finished(job)
  const pass = !job && p.pass && p.price > 0 && !preview
  const theme = p.kind === 'Theme'
  const applied = wallpaper === p.hero
  const label = complete
    ? theme
      ? applied
        ? 'Remove theme'
        : 'Apply theme'
      : 'Open'
    : job
      ? job.paused
        ? 'Resume'
        : 'Downloading ' + amount + '%'
      : pass
        ? 'Play with Axes Pass'
        : 'Get'
  return (
    <button
      className={'action' + (small ? ' small' : '') + (pass ? ' pass' : '')}
      onClick={(e) => {
        e.stopPropagation()
        if (complete) {
          if (theme) setWallpaper(applied ? '' : p.hero)
          else window.open(p.link, '_blank', 'noopener,noreferrer')
        } else if (job) pause(p.id)
        else download(p.id)
      }}
      aria-label={
        job && !job.paused && !complete ? 'Pause download of ' + p.title + ' at ' + amount + '%' : label
      }
    >
      {label}
      {job && !complete && (
        <span className="progress">
          <i style={{ width: amount + '%' }} />
        </span>
      )}
    </button>
  )
}
