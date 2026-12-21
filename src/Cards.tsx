import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { type Product } from './catalog'
import { Action, useNav, useLibrary, progress } from './store'

export function Icon({ p, size = 64 }: { p: Product; size?: number }) {
  return (
    <img
      className={'appIcon icon-' + p.id}
      src={p.icon}
      alt=""
      width={size}
      height={size}
      draggable={false}
    />
  )
}
export function Age({ p }: { p: Product }) {
  const label: Record<string, string> = { E: 'Everyone', 'E10+': 'Everyone 10+', T: 'Teen', M: 'Mature 17+' }
  return (
    <div className="age">
      <div className="ratingMark">
        <b data-long={p.age.length > 1 ? '' : undefined}>{p.age}</b>
        <small>ESRB</small>
      </div>
      <div>
        <strong>{label[p.age] || p.age}</strong>
        <span>{p.advice}</span>
      </div>
    </div>
  )
}
export function Stars({ p }: { p: Product }) {
  return (
    <span className="stars">
      {p.rating.toFixed(1)} <Star size={12} strokeWidth={1.2} fill="currentColor" />
    </span>
  )
}
export function Cost({ p }: { p: Product }) {
  const job = useLibrary().jobs[p.id]
  if (job)
    return (
      <span className="price">
        {progress(job) === 100 ? 'Installed' : job.paused ? 'Paused' : progress(job) + '%'}
      </span>
    )
  return (
    <span className="price">
      {!!p.discount && (
        <>
          <b>−{p.discount}%</b>
          <s>${p.price.toFixed(2)}</s>
        </>
      )}
      {p.cost}
    </span>
  )
}
export function SectionTitle({
  name,
  items,
  children,
}: {
  name: string
  items: Product[]
  children?: ReactNode
}) {
  const { collection } = useNav()
  return (
    <div className="titleRow">
      <h2>
        <button className="titleLink" onClick={() => collection(name, items)}>
          {name}
          <ChevronRight size={17} strokeWidth={2.2} />
        </button>
      </h2>
      {children}
    </div>
  )
}

export function Arrows({ left, right, label }: { left?: () => void; right?: () => void; label: string }) {
  return (
    <div className="arrows">
      <button onClick={left} disabled={!left} aria-label={'Previous ' + label}>
        <ChevronLeft size={14} />
      </button>
      <button onClick={right} disabled={!right} aria-label={'Next ' + label}>
        <ChevronRight size={14} />
      </button>
    </div>
  )
}
export function useStrip() {
  const ref = useRef<HTMLDivElement>(null)
  const [ends, set] = useState([true, false])
  useEffect(() => {
    const el = ref.current!
    function refresh() {
      set([el.scrollLeft < 2, el.scrollWidth - el.scrollLeft - el.clientWidth < 2])
    }
    const ro = new ResizeObserver(refresh)
    ro.observe(el)
    el.addEventListener('scroll', refresh)
    refresh()
    return () => {
      ro.disconnect()
      el.removeEventListener('scroll', refresh)
    }
  }, [])
  const shift = (dir: number) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: 'smooth' })
  return { ref, left: ends[0] ? undefined : () => shift(-1), right: ends[1] ? undefined : () => shift(1) }
}
type Anchor = { rect: DOMRect; x: number; y: number }
function Preview({
  p,
  anchor,
  poster,
  close,
}: {
  p: Product
  anchor: Anchor
  poster: boolean
  close: () => void
}) {
  const { detail } = useNav()
  const ref = useRef<HTMLDivElement>(null)
  const { rect, x, y } = anchor
  const width = Math.min(innerWidth - 12, poster ? 300 : rect.width + 16)
  const left = Math.max(
    6,
    Math.min(innerWidth - width - 6, Math.max(x - width + 6, rect.x + (rect.width - width) / 2)),
  )
  useLayoutEffect(() => {
    const el = ref.current!
    function position() {
      const h = el.offsetHeight
      const preferred = rect.y - (poster ? 28 : p.pass ? 33 : 9)
      const top = Math.max(49, Math.min(innerHeight - h - 6, Math.max(y - h + 8, preferred)))
      el.style.top = top + 'px'
      el.style.transformOrigin = x - left + 'px ' + (y - top) + 'px'
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(el)
    return () => observer.disconnect()
  }, [rect, x, y, left, poster, p.pass])
  return createPortal(
    <div
      ref={ref}
      className={'preview ' + (poster ? 'posterPreview' : 'rowPreview')}
      style={{ width, left }}
      onPointerLeave={close}
      onClick={() => detail(p)}
    >
      {poster ? (
        <>
          <div className="previewImage">
            <img alt="" src={p.hero} />
            {p.pass && <span className="tag">Axes Pass</span>}
          </div>
          <div className="previewBody">
            <div className="line">
              <strong>{p.title}</strong>
              <button className="neutral">More info</button>
            </div>
            <span className="publisher">{p.publisher}</span>
            <div className="muted inline">
              <Stars p={p} />
              {p.category}
            </div>
            <p>{p.intro}</p>
          </div>
        </>
      ) : (
        <>
          {p.pass && <div className="passBar">Axes Pass Premium • Ultimate • PC</div>}
          <div className="previewBody">
            <div className="line">
              <Icon p={p} size={56} />
              <div className="grow">
                <strong>{p.title}</strong>
                <div className="muted inline">
                  <Stars p={p} />
                  {p.category}
                </div>
              </div>
              <div className="previewAction">
                <Action p={p} small preview />
                {p.kind === 'Game' && <small>In-app purchases</small>}
              </div>
            </div>
            <p>{p.intro}</p>
            <Age p={p} />
          </div>
        </>
      )}
    </div>,
    document.body,
  )
}
function usePreview(p: Product, poster: boolean) {
  const [anchor, set] = useState<Anchor>()
  const source = useRef<HTMLButtonElement>(null)
  const timer = useRef<number>(undefined)
  const clear = () => clearTimeout(timer.current)
  const close = () => {
    clear()
    set(undefined)
  }
  useEffect(() => {
    const button = source.current!
    let x = 0,
      y = 0
    function track(e: PointerEvent) {
      x = e.clientX
      y = e.clientY
    }
    function enter(e: PointerEvent) {
      if (e.pointerType === 'touch') return
      track(e)
      clear()
      timer.current = window.setTimeout(() => {
        if (!button.matches(':hover')) return
        set({ rect: button.getBoundingClientRect(), x, y })
      }, 280)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    button.addEventListener('pointerenter', enter)
    button.addEventListener('pointermove', track)
    button.addEventListener('pointerleave', clear)
    button.addEventListener('pointercancel', close)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    window.addEventListener('blur', close)
    window.addEventListener('keydown', escape)
    return () => {
      clear()
      button.removeEventListener('pointerenter', enter)
      button.removeEventListener('pointermove', track)
      button.removeEventListener('pointerleave', clear)
      button.removeEventListener('pointercancel', close)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('blur', close)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  return { source, preview: anchor && <Preview p={p} anchor={anchor} poster={poster} close={close} /> }
}
export function ListCard({ p }: { p: Product }) {
  const { detail } = useNav()
  const { source, preview } = usePreview(p, false)
  return (
    <>
      <button ref={source} className="listCard" onClick={() => detail(p)}>
        <span className="iconWrap">
          <Icon p={p} />
          {p.pass && <span className="tag">Axes Pass</span>}
        </span>
        <span className="grow">
          <strong>{p.title}</strong>
          <span className="muted">{p.category}</span>
        </span>
        <Cost p={p} />
      </button>
      {preview}
    </>
  )
}
export function Trending({ name, items }: { name: string; items: Product[] }) {
  const [page, set] = useState(0)
  return (
    <section className="panel trending">
      <SectionTitle name={name} items={items}>
        <Arrows
          label={name}
          left={page ? () => set(page - 1) : undefined}
          right={page * 3 + 3 < items.length ? () => set(page + 1) : undefined}
        />
      </SectionTitle>
      <div className="rows" key={page}>
        {items.slice(Math.min(page * 3, Math.max(0, items.length - 3)), page * 3 + 3).map((p) => (
          <ListCard p={p} key={p.id} />
        ))}
      </div>
    </section>
  )
}
export function Poster({ p }: { p: Product }) {
  const { detail } = useNav()
  const { source, preview } = usePreview(p, true)
  return (
    <>
      <button className="poster" ref={source} onClick={() => detail(p)} aria-label={p.title}>
        <img src={p.poster} alt="" />
        {p.pass && <span className="tag">Axes Pass</span>}
        <span className="posterLabel">
          <strong>{p.title}</strong>
          <Cost p={p} />
        </span>
      </button>
      {preview}
    </>
  )
}
export function Strip({ name, items, bundle = false }: { name: string; items: Product[]; bundle?: boolean }) {
  const { ref, left, right } = useStrip()
  return (
    <section className={bundle ? 'panel bundle' : 'posterSection'}>
      {bundle ? (
        <h2>{name}</h2>
      ) : (
        <SectionTitle name={name} items={items}>
          <Arrows label={name} left={left} right={right} />
        </SectionTitle>
      )}
      <div className="posters strip" ref={ref}>
        {items.map((p) => (
          <Poster key={p.id} p={p} />
        ))}
      </div>
    </section>
  )
}
export function Grid({ items }: { items: Product[] }) {
  const { detail } = useNav()
  if (items.every((p) => p.kind === 'Game'))
    return (
      <div className="gameGrid">
        {items.map((p) => (
          <Poster key={p.id} p={p} />
        ))}
      </div>
    )
  if (items.every((p) => p.kind === 'Theme'))
    return (
      <div className="themeGrid">
        {items.map((p) => (
          <button className="panel themeCard" key={p.id} onClick={() => detail(p)}>
            <img src={p.shots[0]} alt="" />
            <div className="line">
              <strong>{p.title}</strong>
              <Cost p={p} />
            </div>
          </button>
        ))}
      </div>
    )
  return (
    <div className="appGrid">
      {items.map((p) => (
        <div className="panel" key={p.id}>
          <ListCard p={p} />
        </div>
      ))}
    </div>
  )
}
