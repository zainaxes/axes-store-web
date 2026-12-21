import { useState } from 'react'
import { Pause, Play, X } from 'lucide-react'
import { byId, software, type Product } from './catalog'
import { Action, progress, useLibrary, useNav } from './store'
import { Grid, Icon, SectionTitle } from './Cards'

function Entry({ p }: { p: Product }) {
  const { jobs, pause, cancel } = useLibrary()
  const { detail } = useNav()
  const job = jobs[p.id]
  const percent = job ? progress(job) : 0
  const active = job && percent < 100
  return (
    <div className="panel entry">
      <button className="line grow" onClick={() => detail(p)}>
        <Icon p={p} size={48} />
        <div className="grow">
          <strong>{p.title}</strong>
          <span className="muted">{p.publisher}</span>
        </div>
      </button>
      <span className="muted size">{p.size}</span>
      {active ? (
        <>
          <div className="transfer">
            <span>
              {job.paused ? 'Paused' : 'Downloading'} {percent}%
            </span>
            <progress value={percent} max="100" />
          </div>
          <button className="plain" aria-label={job.paused ? 'Resume' : 'Pause'} onClick={() => pause(p.id)}>
            {job.paused ? <Play /> : <Pause />}
          </button>
          <button className="plain" aria-label="Cancel download" onClick={() => cancel(p.id)}>
            <X />
          </button>
        </>
      ) : (
        <Action p={p} small />
      )}
    </div>
  )
}
export function Library({ downloads }: { downloads: boolean }) {
  const { acquired, jobs, saved } = useLibrary()
  const [filter, set] = useState('All')
  const [query, search] = useState('')
  const list = (filter === 'Wish list' ? saved.map((id) => byId[id]) : acquired).filter(
    (p) =>
      (['Wish list', 'All'].includes(filter) || filter === p.kind + 's') &&
      p.title.toLowerCase().includes(query.toLowerCase()),
  )
  const active = acquired.filter((p) => progress(jobs[p.id]!) < 100)
  const done = acquired.filter((p) => progress(jobs[p.id]!) === 100)
  const suggestions = software.filter((item) => !jobs[item.id]).slice(0, 6)
  return (
    <>
      <h1>{downloads ? 'Downloads' : 'Library'}</h1>
      {!downloads && (
        <div className="filters">
          {['All', 'Apps', 'Games', 'Themes', 'Wish list'].map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
              {f}
            </button>
          ))}
          <input
            type="search"
            placeholder="Search your library"
            aria-label="Search your library"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
      )}
      {downloads ? (
        <>
          <h2>Download queue</h2>
          {active.length ? (
            active.map((p) => <Entry key={p.id} p={p} />)
          ) : (
            <div className="panel quiet">No downloads in progress</div>
          )}
          {!!done.length && (
            <>
              <h2 className="subheading">Recently installed</h2>
              {done.map((p) => (
                <Entry key={p.id} p={p} />
              ))}
            </>
          )}
        </>
      ) : list.length ? (
        list.map((p) => <Entry key={p.id} p={p} />)
      ) : (
        <div className="panel quiet">
          {query
            ? 'No matches in your library'
            : filter === 'Wish list'
              ? 'Your wish list is empty'
              : filter === 'All'
                ? 'Apps and games you get will appear here.'
                : 'No ' + filter.toLowerCase() + ' in your library'}
        </div>
      )}
      {!!suggestions.length && (
        <section className="group">
          <SectionTitle name="Recommended apps" items={software} />
          <Grid items={suggestions} />
        </section>
      )}
    </>
  )
}
