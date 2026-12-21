import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, Copy, Minus, Search, Square, UserRound, X } from 'lucide-react'
import { byId, findProducts, software, type Product } from './catalog'
import { LibraryProvider, NavigationProvider, tabs, useLibrary, useNav } from './store'
import { Browse, WhatsNew } from './Browse'
import { Grid, Icon } from './Cards'
import { Detail } from './Detail'
import { Library } from './Library'
import './styles.css'

function SearchBox() {
  const { route, collection, detail } = useNav()
  const [text, set] = useState(route.query || '')
  const [focused, focus] = useState(false)
  const [selected, select] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.ctrlKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  useEffect(() => {
    set(route.query || '')
    select(-1)
    focus(false)
  }, [route])
  const matches = findProducts(text)
  const hits = matches.slice(0, 6)
  const show = focused && !!text.trim()
  function submit(p?: Product) {
    if (!text.trim()) {
      input.current?.focus()
      return
    }
    input.current?.blur()
    if (p) detail(p)
    else collection('Search results for “' + text.trim() + '”', matches, text.trim())
  }
  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        submit(hits[selected])
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          focus(false)
          select(-1)
        }
      }}
    >
      <input
        ref={input}
        aria-label="Search apps, games, and more"
        autoComplete="off"
        placeholder="Search apps, games, and more"
        value={text}
        onFocus={() => focus(true)}
        onChange={(e) => {
          set(e.target.value)
          select(-1)
          focus(true)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            input.current?.blur()
            set('')
          }
          if (!show || !hits.length) return
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            select(
              e.key === 'ArrowDown'
                ? (selected + 1) % hits.length
                : selected <= 0
                  ? hits.length - 1
                  : selected - 1,
            )
          }
        }}
      />
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            set('')
            select(-1)
            input.current?.focus()
          }}
        >
          <X size={14} />
        </button>
      )}
      <button aria-label="Search">
        <Search size={15} strokeWidth={1.6} />
      </button>
      {show && (
        <div className="suggestions menu">
          {hits.map((p, i) => (
            <button
              type="button"
              className={selected === i ? 'current' : ''}
              key={p.id}
              onClick={() => submit(p)}
            >
              <Icon p={p} size={32} />
              <strong>{p.title}</strong>
              <span className="muted">{p.kind}</span>
            </button>
          ))}
          {hits.length ? (
            <button type="button" className="link" onClick={() => submit()}>
              See all results ({matches.length})
            </button>
          ) : (
            <p>No results found</p>
          )}
        </div>
      )}
    </form>
  )
}
function Titlebar({ hide }: { hide: (closed: boolean) => void }) {
  const { route, back, tab } = useNav()
  const { acquired, saved } = useLibrary()
  const [account, open] = useState(false)
  const [max, toggle] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const sync = () => toggle(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  async function maximize() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      toggle(false)
    }
  }
  return (
    <header className="titlebar">
      <div className="brand">
        <button className="plain" aria-label="Back" disabled={!route.item && !route.heading} onClick={back}>
          <ArrowLeft size={17} />
        </button>
        <img src="/store.svg" width={16} height={16} alt="" />
        <span>Axes Store</span>
      </div>
      <SearchBox />
      <div className="controls">
        <div
          className="user"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) open(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') open(false)
          }}
        >
          <button
            className="avatar"
            aria-expanded={account}
            aria-label="Profile"
            onClick={() => open(!account)}
          >
            <UserRound size={16} />
          </button>
          {account && (
            <div className="menu">
              <strong>Local profile</strong>
              <span className="muted">
                {acquired.length} in library · {saved.length} saved
              </span>
              <button
                onClick={() => {
                  tab('Library')
                  open(false)
                }}
              >
                Library
              </button>
              <button
                onClick={() => {
                  tab('Downloads')
                  open(false)
                }}
              >
                Downloads
              </button>
            </div>
          )}
        </div>
        <div className="windowActions">
          <button aria-label="Minimize" onClick={() => hide(false)}>
            <Minus />
          </button>
          <button aria-label={max ? 'Restore' : 'Maximize'} onClick={maximize}>
            {max ? <Copy /> : <Square />}
          </button>
          <button aria-label="Close" onClick={() => hide(true)}>
            <X />
          </button>
        </div>
      </div>
    </header>
  )
}
const marks = ['home', 'apps', 'gaming', 'ai', 'themes', 'news', 'downloads', 'library']
function Rail() {
  const { route, tab } = useNav()
  const [read, mark] = useState(false)
  const rail = useRef<HTMLElement>(null)
  const [y, move] = useState(18)
  useLayoutEffect(() => {
    const el = rail.current!
    const sync = () => move((el.querySelector('[aria-current]') as HTMLElement).offsetTop + 18)
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [route.tab])
  return (
    <nav ref={rail} aria-label="Store">
      {tabs.map((t, i) => {
        const active = route.tab === t
        return (
          <button
            key={t}
            aria-label={t}
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              tab(t)
              if (i === 5) mark(true)
            }}
          >
            <img
              src={'/rail/' + marks[i] + (active ? '-filled' : '-regular') + '.svg'}
              width={20}
              height={20}
              alt=""
            />
            <span>{t}</span>
            {i === 5 && !read && <i />}
          </button>
        )
      })}
      <div className="indicator" style={{ transform: 'translateY(' + y + 'px)' }} />
    </nav>
  )
}
function Skeleton() {
  return (
    <div className="skeleton" aria-hidden="true">
      <div className="bento">
        <div />
        <div className="promos">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="skTitle" />
      <div className="skCards">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </div>
  )
}
function Content() {
  const { route } = useNav()
  if (route.item) return <Detail p={byId[route.item]} />
  if (route.results)
    return (
      <>
        <h1>{route.heading}</h1>
        {route.results.length ? (
          <Grid items={route.results.map((id) => byId[id])} />
        ) : (
          <>
            <p>No matches found. Try a different name or category.</p>
            <h2 className="subheading">Popular apps</h2>
            <Grid items={software.slice(0, 6)} />
          </>
        )}
      </>
    )
  switch (route.tab) {
    case "What's New":
      return <WhatsNew />
    case 'Library':
    case 'Downloads':
      return <Library downloads={route.tab === 'Downloads'} />
    default:
      return <Browse dept={route.tab} />
  }
}
function Page() {
  const { route } = useNav()
  const [loading, set] = useState(!route.item && !route.heading && !route.scroll)
  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => set(false), 410)
    return () => clearTimeout(t)
  }, [loading])
  return (
    <>
      {loading && <Skeleton />}
      <div className={'page' + (loading ? ' loading' : '')}>
        <Content />
      </div>
    </>
  )
}
function Shell() {
  const { route, back, tab } = useNav()
  const { wallpaper } = useLibrary()
  const [hidden, set] = useState<'closed' | 'minimized' | null>(null)
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.altKey && e.key === 'ArrowLeft' && (route.item || route.heading)) {
        e.preventDefault()
        back()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [back, route])
  return (
    <div
      className={'desktop' + (wallpaper ? ' themed' : '')}
      style={{ '--wallpaper': 'url("' + (wallpaper || byId.natgeo.shots[0]) + '")' } as CSSProperties}
    >
      {hidden && (
        <button
          className="restoreApp"
          aria-label="Restore Axes Store"
          onClick={() => {
            if (hidden === 'closed') tab('Home')
            set(null)
          }}
        >
          <img src="/store.svg" alt="" />
        </button>
      )}
      <div className="shell" hidden={!!hidden}>
        <Titlebar hide={(closed) => set(closed ? 'closed' : 'minimized')} />
        <Rail />
        <main id="canvas" tabIndex={-1}>
          <Page key={route.key} />
        </main>
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <NavigationProvider>
    <LibraryProvider>
      <Shell />
    </LibraryProvider>
  </NavigationProvider>,
)
