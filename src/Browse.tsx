import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  Brush,
  Camera,
  ChevronLeft,
  ChevronRight,
  CodeXml,
  Crosshair,
  Crown,
  Film,
  Gamepad2,
  Gift,
  Headphones,
  Layers,
  MessagesSquare,
  Monitor,
  Palette,
  Puzzle,
  Rocket,
  Sparkles,
  Swords,
  Trophy,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import {
  ai,
  backgrounds,
  best,
  byId,
  deals,
  games,
  passGames,
  pick,
  software,
  type Id,
  type Product,
} from './catalog'
import { Grid, Icon, SectionTitle, Strip, Trending, useStrip } from './Cards'
import { useNav } from './store'

type Department = 'Home' | 'Gaming' | 'Apps' | 'AI Hub' | 'Themes'
type Slide = [Id | 'sale', string, string?]
const slides: Record<Department, Slide[]> = {
  Home: [
    ['sale', 'Save up to 60%', 'Games Countdown Sale'],
    ['forza', 'Race across the open roads of Mexico'],
    ['minecraft', 'Build your world, block by block', 'Minecraft: Java & Bedrock'],
    ['chatgpt', 'Do more with the app'],
    ['silksong', 'Ascend a kingdom of silk and song'],
    ['arc', 'Survive the surface together'],
  ],
  Apps: [
    ['chatgpt', 'Do more with the app'],
    ['spotify', 'Music and podcasts for every moment'],
    ['figma', 'Design together in real time'],
    ['vscode', 'Code, build and debug'],
    ['discord', 'Your place to talk and hang out'],
  ],
  Gaming: [
    ['minecraft', 'Explore a world of endless possibilities', 'Minecraft: Java & Bedrock'],
    ['arc', 'Raid the surface. Make it back alive.'],
    ['forza', 'Your ultimate Horizon adventure'],
    ['silksong', 'A new journey with Hornet'],
    ['sale', 'Save up to 60%', 'Games Countdown Sale'],
  ],
  'AI Hub': [
    ['copilot', 'Your everyday AI companion'],
    ['chatgpt', 'Explore ideas and get answers'],
    ['claude', 'Work with long documents and code'],
  ],
  Themes: [
    ['natgeo', 'Landscapes for your desktop'],
    ['ocean', 'Find your stretch of coastline'],
    ['winter', 'A playful take on winter'],
  ],
}

function CoverWall({ pass = false }: { pass?: boolean }) {
  const columns = pass
    ? [
        pick('hades', 'dungeons', 'sea', 'ori'),
        pick('fortnite', 'minecraft', 'forza', 'age'),
        pick('silksong', 'halo', 'flight', 'knight'),
        pick('expedition', 'stardew', 'among', 'launcher'),
      ]
    : [
        pick('forza', 'cod', 'hades', 'age'),
        pick('silksong', 'arc', 'forza', 'sea'),
        pick('hades', 'minecraft', 'expedition', 'knight'),
        pick('bedrock', 'age', 'arc', 'ori'),
      ]
  return (
    <span className={'coverWall' + (pass ? ' passWall' : '')}>
      {columns.map((column, i) => (
        <span key={i}>
          {column.map((p) => (
            <img src={p.poster} alt="" key={p.id} />
          ))}
        </span>
      ))}
    </span>
  )
}
function Featured({ slide }: { slide: Slide }) {
  const [id, subtitle, name] = slide
  const { detail, collection } = useNav()
  const item = id === 'sale' ? null : byId[id]
  const logo = item?.kind === 'App'
  return (
    <button
      className={'slide slide-' + id + (logo ? ' logoSlide' : '')}
      onClick={() => (item ? detail(item) : collection('Games Countdown Sale', deals))}
    >
      {item ? (
        logo ? (
          <span className="featureLogo">
            <Icon p={item} size={164} />
          </span>
        ) : (
          <img src={item.hero} className="featureArt" alt="" />
        )
      ) : (
        <>
          <span className="saleLight" />
          <CoverWall />
        </>
      )}
      <span className="slideText">
        <strong>{name || item?.title}</strong>
        <span>{subtitle}</span>
        <span className="see">See details</span>
      </span>
    </button>
  )
}
function Carousel({ dept }: { dept: Department }) {
  const [index, set] = useState(0)
  const [paused, pause] = useState(false)
  const list = slides[dept]
  const advance = (delta: number) => set((i) => (i + delta + list.length) % list.length)
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      if (!document.hidden) advance(1)
    }, 6000)
    return () => clearInterval(timer)
  }, [paused, list.length, index])
  return (
    <div
      className="carousel"
      aria-label="Featured"
      role="region"
      onMouseEnter={() => pause(true)}
      onMouseLeave={() => pause(false)}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) pause(true)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) pause(false)
      }}
    >
      <div className="slides">
        <Featured key={index} slide={list[index]} />
      </div>
      <button className="round prev" onClick={() => advance(-1)} aria-label="Previous slide">
        <ChevronLeft />
      </button>
      <button className="round next" onClick={() => advance(1)} aria-label="Next slide">
        <ChevronRight />
      </button>
      <div className="dots">
        {list.map(([id], i) => (
          <button
            key={id}
            aria-label={'Slide ' + (i + 1)}
            aria-pressed={i === index}
            onClick={() => set(i)}
          />
        ))}
      </div>
    </div>
  )
}
function Tile({ p, title }: { p: Product; title?: string }) {
  const { detail } = useNav()
  return (
    <button className={'tile tile-' + p.id} onClick={() => detail(p)}>
      {p.kind === 'App' && p.id !== 'office' ? (
        <Icon p={p} size={70} />
      ) : (
        <img className="tileArt" src={p.hero} alt="" />
      )}
      <strong>{title || p.title}</strong>
    </button>
  )
}
function Bento({ dept }: { dept: Department }) {
  const { collection, detail } = useNav()
  const gaming = dept === 'Gaming' || dept === 'Home'
  return (
    <div className="bento">
      <Carousel dept={dept} />
      <div className="promos">
        {gaming ? (
          <>
            <button className="tile passPromo" onClick={() => collection('Axes Pass', passGames)}>
              <CoverWall pass />
              <strong>
                Join Axes Pass: $1
                <br />
                for 14 days
              </strong>
            </button>
            {dept === 'Home' ? (
              <>
                <Tile p={byId.ori} title="Ori and the Will of the Wisps" />
                <Tile p={byId.flight} title="Flight Simulator 2024" />
              </>
            ) : (
              <>
                <Tile p={byId.expedition} title="Expedition 33" />
                <Tile p={byId.forza} />
              </>
            )}
          </>
        ) : dept === 'Themes' ? (
          <>
            <Tile p={byId.ocean} />
            <Tile p={byId.thieves} title="Sea of Thieves" />
            <Tile p={byId.winter} />
          </>
        ) : dept === 'AI Hub' ? (
          <>
            <Tile p={byId.designer} />
            <Tile p={byId.chatgpt} />
            <Tile p={byId.claude} />
          </>
        ) : (
          <>
            <button className="tile office" onClick={() => detail(byId.office)}>
              <img src={byId.office.hero} className="tileArt" alt="" />
              <strong>
                <small>
                  <s>$99.99</s> {byId.office.cost}
                </small>
                Microsoft 365
              </strong>
            </button>
            <Tile p={byId.whatsapp} />
            <Tile p={byId.spotify} />
          </>
        )}
      </div>
    </div>
  )
}

type Filter = [string, LucideIcon, string, Product[]]
const gameFilters: Filter[] = [
  ['Free Games', Gift, '#088dbf', games.filter((p) => !p.price)],
  ['Axes Pass', Gamepad2, '#107c10', passGames],
  ['Shooter', Crosshair, '#86564a', pick('arc', 'halo', 'cod', 'fortnite')],
  ['Simulation', Monitor, '#976235', pick('flight', 'stardew', 'forza')],
  ['Action & Adventure', Swords, '#d14b19', games.filter((p) => p.category === 'Action & adventure')],
  ['Role-playing', Crown, '#aa6f08', pick('expedition', 'hades', 'stardew')],
  ['Strategy', Layers, '#654ea2', pick('age', 'among')],
  ['Platformer', Puzzle, '#067754', pick('silksong', 'ori', 'knight')],
  ['Racing & flying', Trophy, '#244a8b', pick('flight', 'forza')],
  ['On sale', Rocket, '#c04e00', deals],
]
const appFilters: Filter[] = [
  ['Photo & Video', Camera, '#2179cf', pick('capcut', 'designer', 'canva')],
  ['Productivity', BriefcaseBusiness, '#005ea4', pick('chatgpt', 'office', 'copilot', 'claude')],
  ['Utilities', Wrench, '#b34e46', pick('powertoys', 'vscode')],
  ['Entertainment', Film, '#88538c', pick('tiktok', 'spotify', 'discord')],
  ['Developer Tools', CodeXml, '#0078d4', pick('vscode', 'figma', 'powertoys')],
  ['Business', Monitor, '#865400', pick('office', 'canva', 'figma')],
  ['Music', Headphones, '#b429a9', pick('spotify')],
  ['Creativity', Brush, '#a25720', pick('figma', 'blender', 'canva', 'designer')],
  ['Social', MessagesSquare, '#128045', pick('whatsapp', 'discord', 'tiktok')],
  ['AI apps', Sparkles, '#334dad', ai],
  ['Design', Palette, '#b32525', pick('figma', 'designer', 'canva')],
]
function Categories({ gaming }: { gaming: boolean }) {
  const { collection } = useNav()
  const { ref, left, right } = useStrip()
  return (
    <div className="categoryWrap">
      <div className="categories strip" ref={ref}>
        {(gaming ? gameFilters : appFilters).map(([name, Mark, color, items]) => (
          <button className="panel" key={name} onClick={() => collection(name, items)}>
            <Mark size={16} color={color} />
            {name}
          </button>
        ))}
      </div>
      {left && (
        <button className="round prev" onClick={left} aria-label="Previous categories">
          <ChevronLeft />
        </button>
      )}
      {right && (
        <button className="round next" onClick={right} aria-label="More categories">
          <ChevronRight />
        </button>
      )}
    </div>
  )
}
function Offers() {
  const { detail } = useNav()
  return (
    <div className="offers">
      {pick('dungeons', 'forza', 'minecraft').map((p) => (
        <button className="panel offer" key={p.id} onClick={() => detail(p)}>
          <img src={p.hero} alt="" />
          <div>
            <span>{p.title}</span>
            <strong>Save {p.discount}%</strong>
          </div>
        </button>
      ))}
    </div>
  )
}
function Group({ name, items }: { name: string; items: Product[] }) {
  return (
    <section className="group">
      <SectionTitle name={name} items={items} />
      <Grid items={items} />
    </section>
  )
}
export function Browse({ dept }: { dept: Department }) {
  const home = dept === 'Home',
    gaming = dept === 'Gaming',
    apps = dept === 'Apps'
  return (
    <>
      {!home && !gaming && !apps && <h1>{dept}</h1>}
      <Bento dept={dept} />
      {(apps || gaming) && <Categories gaming={gaming} />}
      {gaming && <Offers />}
      {(home || apps) && (
        <div className="pair">
          <Trending
            name={home ? 'Trending games' : 'Must-have free apps'}
            items={home ? games : software.filter((p) => !p.price)}
          />
          <Trending
            name={home ? 'Trending apps' : 'Top apps'}
            items={home ? software : pick('office', 'spotify', 'chatgpt', 'figma', 'canva', 'blender')}
          />
        </div>
      )}
      {(home || gaming) && <Strip name="Best selling games" items={best} />}
      {home && <Group name="Must-have free apps" items={software.filter((p) => !p.price).slice(3, 9)} />}
      {gaming && (
        <>
          <Strip name="Most popular Axes Pass games" items={passGames} />
          <Strip name="Game deals" items={deals} />
        </>
      )}
      {apps && (
        <>
          <Group
            name="Create and design"
            items={pick('figma', 'canva', 'blender', 'capcut', 'designer', 'vscode')}
          />
          <Group name="AI apps" items={ai} />
        </>
      )}
      {dept === 'AI Hub' && (
        <>
          <Group name="AI assistants" items={ai.slice(0, 3)} />
          <Group name="Create with AI" items={ai.slice(3)} />
        </>
      )}
      {dept === 'Themes' && <Group name="Featured themes" items={backgrounds} />}
    </>
  )
}

export function WhatsNew() {
  const { detail } = useNav()
  return (
    <>
      <h1>What's New</h1>
      <div className="news">
        {pick('fortnite', 'dungeons', 'cod').map((p, i) => (
          <button key={p.id} className="panel newsCard" onClick={() => detail(p)}>
            <img alt="" src={p.hero} />
            <div>
              <span className="muted">{['Seasonal event', 'New release', 'Featured game'][i]}</span>
              <h2>{i === 0 ? 'Winterfest in Fortnite' : p.title}</h2>
              <p>{p.intro}</p>
            </div>
          </button>
        ))}
      </div>
      <Group name="Recently added apps" items={pick('claude', 'copilot', 'designer')} />
      <Strip
        name="New and trending games"
        items={pick(
          'arc',
          'silksong',
          'expedition',
          'flight',
          'dungeons',
          'forza',
          'hades',
          'sea',
          'fortnite',
        )}
      />
    </>
  )
}
