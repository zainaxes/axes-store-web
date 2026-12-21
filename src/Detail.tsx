import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Bookmark,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CodeXml,
  Download,
  Ellipsis,
  Globe,
  HardDrive,
  Heart,
  Link2,
  Package,
  Shield,
  X,
  type LucideIcon,
} from 'lucide-react'
import { catalog, pick, type Product } from './catalog'
import { Age, Cost, Icon, SectionTitle, Stars, Strip, useStrip } from './Cards'
import { Action, useLibrary, useNav } from './store'

function More({ p }: { p: Product }) {
  const { saved, toggleSaved } = useLibrary()
  const [open, set] = useState(false)
  const [copied, mark] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const isSaved = saved.includes(p.id)
  useEffect(() => {
    if (!open) return
    const close = () => set(false)
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('pointerdown', away)
    window.addEventListener('scroll', close, true)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('pointerdown', away)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('keydown', escape)
    }
  }, [open])
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href)
      mark(true)
    } catch {
      window.prompt('Copy link', location.href)
    }
  }
  return (
    <div className="more" ref={ref}>
      <button
        className="moreButton"
        aria-label="More options"
        aria-expanded={open}
        onClick={() => {
          set(!open)
          mark(false)
        }}
      >
        <Ellipsis size={21} />
      </button>
      {open && (
        <div className="menu">
          <button
            onClick={() => {
              toggleSaved(p.id)
              set(false)
            }}
          >
            <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
            {isSaved ? 'Remove from wish list' : 'Add to wish list'}
          </button>
          <button onClick={copy}>
            {copied ? <Check size={16} /> : <Link2 size={16} />}
            {copied ? 'Link copied' : 'Copy link'}
          </button>
        </div>
      )}
    </div>
  )
}
function ProductHeader({ p }: { p: Product }) {
  const { collection } = useNav()
  const ref = useRef<HTMLDivElement>(null)
  const [pinned, set] = useState(false)
  useEffect(() => {
    const canvas = document.getElementById('canvas')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.boundingClientRect.height) return
        set(!entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 48) + 1)
      },
      { root: canvas, threshold: 0 },
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  const count = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 0 }).format(
    p.count,
  )
  return (
    <>
      <div className={'stickyBar' + (pinned ? ' pinned' : '')} inert={!pinned} aria-hidden={!pinned}>
        <Icon p={p} size={40} />
        <div className="grow">
          <strong>{p.title}</strong>
          <span className="muted">{p.publisher}</span>
        </div>
        <Action p={p} />
        <More p={p} />
      </div>
      <header className={'detailHero' + (p.kind === 'App' ? ' appHero' : '')}>
        <img className="backdrop" src={p.hero} alt="" />
        <div className="heroInfo">
          <div className="identity">
            <Icon p={p} size={88} />
            <div>
              <h1>{p.title}</h1>
              <button
                className="link"
                onClick={() =>
                  collection(
                    p.publisher,
                    catalog.filter((x) => x.publisher === p.publisher),
                  )
                }
              >
                {p.publisher}
              </button>
            </div>
          </div>
          <div className="ratingPill">
            <Stars p={p} />
            <span>{count} ratings</span>
            <span>{p.category}</span>
          </div>
          <div className="ctaLine" ref={ref}>
            <Action p={p} />
            <More p={p} />
            {p.price > 0 && <Cost p={p} />}
          </div>
          <p>{p.intro}</p>
          <Age p={p} />
        </div>
      </header>
    </>
  )
}
function Gallery({ p }: { p: Product }) {
  const [index, set] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const { ref, left, right } = useStrip()
  function move(amount: number) {
    set((i) => (i + amount + p.shots.length) % p.shots.length)
  }
  return (
    <section className="panel">
      <h2>Screenshots</h2>
      <div className="galleryWrap">
        <div className="strip gallery" ref={ref}>
          {p.shots.map((src, i) => (
            <button
              key={src}
              onClick={() => {
                set(i)
                dialog.current?.showModal()
              }}
              aria-label={'View screenshot ' + (i + 1)}
            >
              <img src={src} alt={p.title + ' screenshot ' + (i + 1)} />
            </button>
          ))}
        </div>
        {left && (
          <button className="round prev" onClick={left} aria-label="Previous screenshots">
            <ChevronLeft />
          </button>
        )}
        {right && (
          <button className="round next" onClick={right} aria-label="Next screenshots">
            <ChevronRight />
          </button>
        )}
      </div>
      <dialog
        className="lightbox"
        ref={dialog}
        aria-label={p.title + ' screenshots'}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1)
          if (e.key === 'ArrowLeft') move(-1)
        }}
      >
        <button className="closeView" aria-label="Close viewer" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <button className="prev" aria-label="Previous screenshot" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <img src={p.shots[index]} key={index} alt={p.title + ' screenshot ' + (index + 1)} />
        <button className="next" aria-label="Next screenshot" onClick={() => move(1)}>
          <ChevronRight />
        </button>
        <span aria-live="polite">
          {index + 1} / {p.shots.length}
        </span>
      </dialog>
    </section>
  )
}
function Expandable({ children }: { children: ReactNode }) {
  const [open, set] = useState(false)
  return (
    <>
      <div className={'expand' + (open ? ' expanded' : '')} inert={!open}>
        <div>{children}</div>
      </div>
      <button className="link toggle" aria-expanded={open} onClick={() => set(!open)}>
        {open ? 'Show less' : 'Show more'}
        <ChevronDown size={14} />
      </button>
    </>
  )
}
function Requirements({ p }: { p: Product }) {
  const spec = { OS: 'Windows 10 or later', Architecture: 'x64', Memory: '4 GB', ...p.spec, Storage: p.size }
  return (
    <section className="panel textBlock">
      <h2>System Requirements</h2>
      <div className="compatibility">
        <CircleCheck size={17} fill="#107c10" color="white" />
        This product should work on your device
      </div>
      <Expandable>
        <table>
          <thead>
            <tr>
              <th>Component</th>
              <th>Minimum</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(spec)
              .filter(([, v]) => v !== 'Not specified')
              .map(([name, value]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{value}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </Expandable>
    </section>
  )
}
function Additional({ p }: { p: Product }) {
  const { collection } = useNav()
  const info: [LucideIcon, string, ReactNode][] = [
    [Package, 'Developed by', p.developer],
    [
      CodeXml,
      'Published by',
      <button
        className="link"
        onClick={() =>
          collection(
            p.publisher,
            catalog.filter((a) => a.publisher === p.publisher),
          )
        }
      >
        {p.publisher}
      </button>,
    ],
    [CalendarDays, 'Release date', new Date(p.date + 'T00:00').toLocaleDateString('en-US')],
    [
      Bookmark,
      'Category',
      <button
        className="link"
        onClick={() =>
          collection(
            p.category,
            catalog.filter((a) => a.category === p.category),
          )
        }
      >
        {p.category}
      </button>,
    ],
    [HardDrive, 'Approximate size', p.size],
    [Download, 'Installation', 'Available on Windows PC'],
    [
      Shield,
      'Permissions',
      p.kind === 'Theme'
        ? 'Personalization settings'
        : p.category === 'Social'
          ? 'Internet, camera and microphone'
          : 'Internet access, local storage',
    ],
    [Globe, 'Supported languages', p.languages],
  ]
  return (
    <section className="panel textBlock">
      <h2>Additional information</h2>
      <dl>
        {info.map(([Mark, name, value]) => (
          <div key={name}>
            <dt>
              <Mark size={16} />
              {name}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
export function Detail({ p }: { p: Product }) {
  const { detail } = useNav()
  const pool = catalog.filter((x) => x !== p && !p.bundle.includes(x.id))
  const related = pool.sort(
    (a, b) =>
      Number(b.kind === p.kind) - Number(a.kind === p.kind) ||
      Number(b.category === p.category) - Number(a.category === p.category),
  )
  return (
    <div className="detail">
      <ProductHeader p={p} />
      <div className="detailGrid">
        <div className="stack">
          {!!p.bundle.length && <Strip bundle name="In this bundle" items={pick(...p.bundle)} />}
          <Gallery p={p} />
          <section className="panel textBlock">
            <h2>Description</h2>
            <p>{p.intro}</p>
            <Expandable>
              {p.details.split('\n').map((t) => (
                <p key={t}>{t}</p>
              ))}
            </Expandable>
          </section>
          <Requirements p={p} />
          <Additional p={p} />
        </div>
        <aside className="discover">
          <SectionTitle name="Discover more" items={related.slice(0, 15)} />
          {related.slice(0, 7).map((item) => (
            <button key={item.id} className="panel compact" onClick={() => detail(item)}>
              <Icon p={item} size={48} />
              <div className="grow">
                <strong>{item.title}</strong>
                <Cost p={item} />
              </div>
            </button>
          ))}
        </aside>
      </div>
    </div>
  )
}
