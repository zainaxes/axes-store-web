import metadata from './metadata.json'

export type Id = keyof typeof metadata
export type Kind = 'App' | 'Game' | 'Theme'
type Listing = [
  title: string,
  category: string,
  intro: string,
  details: string,
  price?: number,
  discount?: number,
  pass?: boolean,
]

const listings: Record<Id, Listing> = {
  roblox: [
    'Roblox - Windows',
    'Action & adventure',
    'Jump into a new world with friends or build one of your own.',
    'Race across obstacle courses, run a restaurant or explore a city built by the community. Customize your avatar and bring it along as you move between experiences.',
  ],
  launcher: [
    'Minecraft Launcher',
    'Action & adventure',
    'One place to launch your Minecraft games on PC.',
    'Switch between Java and Bedrock, change installations and read the latest release notes. Use your Microsoft account to access the games you own.',
    0,
    0,
    true,
  ],
  fortnite: [
    'Fortnite',
    'Action & adventure',
    'Drop into Battle Royale, build a world or take the stage with friends.',
    'Squad up across platforms and choose from thousands of islands. Gather resources, find your favorite loadout and stay ahead of the storm.',
    0,
    0,
    true,
  ],
  minecraft: [
    'Minecraft: Java & Bedrock Edition for PC',
    'Action & adventure',
    'Build whatever you can imagine in an infinite world that’s unique in every playthrough.',
    'Explore caves, mountains and oceans as you gather resources and craft tools. Play Survival for a challenge or choose Creative for unlimited building materials.\nSwitch between Java and Bedrock from one launcher. Join friends playing Bedrock on consoles and mobile, or try community mods on Java.',
    29.99,
    25,
    true,
  ],
  bedrock: [
    'Minecraft for Windows',
    'Action & adventure',
    'Mine, craft and explore together across devices in the Bedrock edition.',
    'Invite friends into a shared world, battle the Ender Dragon or discover maps, texture packs and skins in Marketplace.',
    0,
    0,
    true,
  ],
  java: [
    'Minecraft: Java Edition',
    'Action & adventure',
    'Shape a world of blocks with classic Java gameplay on PC.',
    'Create redstone machines, explore procedurally generated terrain and connect to community servers. Customize your experience with resource packs and mods.',
    0,
    0,
    true,
  ],
  forza: [
    'Forza Horizon 5',
    'Racing & flying',
    'Explore the vibrant open world of Mexico behind the wheel of hundreds of incredible cars.',
    'Drive from lush jungles to a snow-capped volcano. Take on seasonal championships, chase speed records and design custom races with EventLab.\nCollect and tune cars in your garage, then bring your convoy together for a cross-country road trip.',
    59.99,
    60,
    true,
  ],
  silksong: [
    'Hollow Knight: Silksong',
    'Platformer',
    'As Hornet, climb through a kingdom ruled by silk and song.',
    'Weave between enemies in acrobatic combat, craft tools and follow a trail of secrets from the mossy depths to the shining citadel.',
    19.99,
    0,
    true,
  ],
  arc: [
    'ARC Raiders',
    'Shooter',
    'Venture above ground in a world watched by deadly machines.',
    'Leave the underground city of Speranza on a scavenging run. Work together or go solo, choose when to fight and make it back with the gear you found.',
    39.99,
    20,
  ],
  cod: [
    'Call of Duty: Modern Warfare 4',
    'Shooter',
    'Take on tactical missions and compete in fast-paced multiplayer matches.',
    'Assemble a squad, customize your weapons and switch strategies as objectives change across close-quarters maps and open terrain.',
    69.99,
    30,
  ],
  among: [
    'Among Us',
    'Strategy',
    'Complete tasks aboard a spaceship and find the impostors among your crew.',
    'Watch for suspicious behavior, report what you see and vote during emergency meetings. As an impostor, sabotage key systems and blend in with the crew.',
    4.99,
    40,
    true,
  ],
  flight: [
    'Microsoft Flight Simulator 2024',
    'Simulation',
    'Fly across the globe, from small airfields to the world’s busiest airports.',
    'Learn the instruments in a light aircraft, plan long-haul routes or take on a career in aerial rescue. Live weather changes how each flight unfolds.',
    69.99,
    25,
    true,
  ],
  expedition: [
    'Clair Obscur: Expedition 33',
    'Role-playing',
    'Lead an expedition to end the Paintress’s cycle of destruction.',
    'Explore a surreal world inspired by Belle Époque France. Combine turn-based planning with real-time dodges, parries and carefully timed attacks.',
    49.99,
    33,
    true,
  ],
  sea: [
    'Sea of Thieves',
    'Action & adventure',
    'Set sail with a pirate crew and search for treasure across an open sea.',
    'Chart a course, trim the sails and keep watch for rival ships. Follow story-driven voyages, fish off the deck and bring your loot safely into port.',
    39.99,
    50,
    true,
  ],
  age: [
    'Age of Empires IV',
    'Strategy',
    'Build a civilization from a small settlement into a medieval empire.',
    'Balance resources, research technologies and lead armies through historical campaigns. Test your strategy against friends in online skirmishes.',
    39.99,
    50,
    true,
  ],
  ori: [
    'Ori and the Will of the Wisps',
    'Platformer',
    'Guide a little spirit through the hand-painted forests of Niwen.',
    'Master new movement abilities as you dash through overgrown ruins, escape towering creatures and help the forest’s inhabitants find a home.',
    29.99,
    60,
    true,
  ],
  hades: [
    'Hades',
    'Role-playing',
    'Fight your way out of the Greek underworld as the son of Hades.',
    'Choose an infernal weapon and combine boons from the Olympians. Each return to the House of Hades reveals new conversations and a chance to grow stronger.',
    24.99,
    50,
  ],
  stardew: [
    'Stardew Valley',
    'Simulation',
    'Turn your grandfather’s overgrown farm into a thriving homestead.',
    'Plant crops with the seasons, raise animals and get to know the people of Pelican Town. Explore the mines or share the work with friends in co-op.',
    14.99,
    0,
    true,
  ],
  dungeons: [
    'Minecraft Dungeons II',
    'Action & adventure',
    'Gather a party and face a new threat in the world of Minecraft.',
    'Delve into dungeons, dodge traps and collect powerful gear. Experiment with different weapons and abilities to find the right build for your party.',
    39.99,
    33,
    true,
  ],
  halo: [
    'Halo Infinite',
    'Shooter',
    'Step into Spartan armor for arena matches and large-scale team battles.',
    'Capture the flag, control key zones and coordinate vehicle assaults. Explore custom maps and game modes made by the Forge community.',
  ],
  knight: [
    'Hollow Knight',
    'Platformer',
    'Descend into Hallownest, a ruined kingdom hidden beneath the surface.',
    'Map winding paths, discover forgotten stations and challenge the creatures that guard ancient secrets. Equip charms that change the way you fight.',
    14.99,
    30,
    true,
  ],

  whatsapp: [
    'WhatsApp',
    'Social',
    'Send messages, share files and make private voice and video calls from your PC.',
    'Link your phone to keep conversations in sync. Organize group plans, record voice messages and share documents straight from your desktop.',
  ],
  discord: [
    'Discord',
    'Social',
    'Talk, play and hang out with friends in voice, video and text channels.',
    'Create a server for your group and organize conversations by topic. Join voice channels, stream a game or share your screen while you work together.',
  ],
  tiktok: [
    'TikTok',
    'Entertainment',
    'Discover short videos from creators around the world.',
    'Browse your personalized feed, follow favorite accounts and save clips to watch again. Upload your own videos from your computer.',
  ],
  chatgpt: [
    'ChatGPT',
    'Productivity',
    'Ask questions, draft a message or work through a problem with ChatGPT.',
    'Bring a document or screenshot into the conversation and ask follow-up questions. Use the companion window to get help while you write, study or code.',
  ],
  vscode: [
    'Visual Studio Code',
    'Developer Tools',
    'Edit, debug and run code in a lightweight workspace.',
    'Navigate a project with symbol search, review changes with Git and run commands in the integrated terminal. Add language support, themes and tools through extensions.',
  ],
  figma: [
    'Figma',
    'Creativity',
    'Design interfaces, make interactive prototypes and work together in real time.',
    'Create reusable components and responsive layouts. Share a prototype for review, leave comments on the canvas and inspect design details during development.',
  ],
  spotify: [
    'Spotify',
    'Music',
    'Listen to music, discover podcasts and build playlists for any mood.',
    'Browse new releases and personalized mixes. Start a collaborative playlist with friends or switch playback between your PC, phone and speakers.',
  ],
  blender: [
    'Blender',
    'Creativity',
    'Model, sculpt, animate and render 3D scenes in one open-source application.',
    'Build geometry with procedural nodes, paint textures and rig characters. Preview lighting in Eevee or render a final shot with Cycles.',
  ],
  copilot: [
    'Microsoft Copilot',
    'Productivity',
    'Talk through an idea, plan your day or get help writing a first draft.',
    'Ask follow-up questions, explore a topic and turn notes into an outline. Share an image for context or start a conversation with your voice.',
  ],
  claude: [
    'Claude',
    'Productivity',
    'Read documents, brainstorm and write code with Claude.',
    'Bring files into a conversation to compare sources or pull out key ideas. Iterate on writing, diagrams and code in a separate workspace.',
  ],
  designer: [
    'Microsoft Designer',
    'Photo & Video',
    'Create invitations, edit photos and design social posts with AI.',
    'Describe a visual idea or start from a template. Remove backgrounds, adjust the layout and resize your design for different formats.',
  ],
  canva: [
    'Canva',
    'Creativity',
    'Create presentations, videos and graphics with a drag-and-drop editor.',
    'Combine photos, type and illustrations on a shared canvas. Invite collaborators to edit a project, then export it for print or the web.',
  ],
  capcut: [
    'CapCut',
    'Photo & Video',
    'Edit video with a multitrack timeline, effects and automatic captions.',
    'Trim clips, match cuts to music and adjust color. Turn a landscape recording into a vertical short and export it for your favorite platform.',
  ],
  powertoys: [
    'Microsoft PowerToys',
    'Utilities',
    'Customize Windows with window layouts, quick search and keyboard shortcuts.',
    'Arrange apps with FancyZones, rename groups of files and sample colors from anywhere on screen. Turn individual utilities on or off as you need them.',
  ],
  office: [
    'Microsoft 365 Personal',
    'Productivity',
    'Bring Word, Excel, PowerPoint and OneDrive together on your PC.',
    'Draft documents, analyze data and present your work. Sync files between devices and share projects with collaborators through OneDrive.',
    99.99,
    30,
  ],

  natgeo: [
    'World National Parks',
    'Nature',
    'Explore sweeping mountain ranges and quiet wilderness from your desktop.',
    'This collection brings together landscape photographs from national parks. Browse the gallery to choose a background.',
  ],
  ocean: [
    'Beach Time',
    'Nature',
    'Bring clear water and sunlit coastlines to your desktop.',
    'Choose a secluded cove, a sandy beach or a pastel sunset. The collection pairs panoramic ocean views with close-ups of the shoreline.',
  ],
  winter: [
    'Remix 3D Winterscapes',
    'Art',
    'Decorate your desktop with a playful winter scene.',
    'A collection of illustrated wallpapers featuring snowy landscapes, cheerful snowmen and penguins on ice.',
  ],
  thieves: [
    'Sea of Thieves Official Theme',
    'Gaming',
    'Set your desktop on a course for the Sea of Thieves.',
    'Choose from pirate portraits, battles at sea and lantern-lit adventures in this collection of official game artwork.',
  ],
}

const themes: Id[] = ['natgeo', 'ocean', 'winter', 'thieves']
const apps: Id[] = [
  'whatsapp',
  'discord',
  'tiktok',
  'chatgpt',
  'vscode',
  'figma',
  'spotify',
  'blender',
  'copilot',
  'claude',
  'designer',
  'canva',
  'capcut',
  'powertoys',
  'office',
]
const sites: Partial<Record<Id, string>> = {
  chatgpt: 'chatgpt.com',
  whatsapp: 'web.whatsapp.com',
  discord: 'discord.com/app',
  spotify: 'open.spotify.com',
  tiktok: 'www.tiktok.com',
  figma: 'www.figma.com',
  blender: 'www.blender.org',
  vscode: 'vscode.dev',
  copilot: 'copilot.microsoft.com',
  claude: 'claude.ai',
  designer: 'designer.microsoft.com',
  canva: 'www.canva.com',
  capcut: 'www.capcut.com',
  office: 'www.microsoft365.com',
  minecraft: 'www.minecraft.net',
  roblox: 'www.roblox.com',
  fortnite: 'www.fortnite.com',
}
export const asset = (id: Id, part: string) => '/media/' + id + '/' + part + '.webp'
function makeProduct(id: Id) {
  const [title, category, intro, details, price = 0, discount = 0, pass = false] = listings[id]
  const kind: Kind = apps.includes(id) ? 'App' : themes.includes(id) ? 'Theme' : 'Game'
  const info = metadata[id]
  const icon = id === 'figma' || id === 'roblox' ? '/' + id + '.svg' : asset(id, 'icon')
  const shots = [0, 1, 2, 3].map((n) => asset(id, 's' + n))
  const bundle: Id[] = id === 'minecraft' ? ['bedrock', 'java', 'launcher'] : []
  const hero =
    (kind === 'App' && !['blender', 'spotify', 'office'].includes(id)) || id === 'java'
      ? shots[0]
      : asset(id, 'hero')
  const link = 'https://' + (sites[id] || 'apps.microsoft.com/detail/' + info.storeID)
  return {
    ...info,
    id,
    kind,
    title,
    category,
    intro,
    details,
    price,
    discount,
    pass,
    icon,
    shots,
    hero,
    bundle,
    link,
    poster: kind === 'Game' ? asset(id, 'poster') : hero,
    cost: price ? '$' + ((price * (100 - discount)) / 100).toFixed(2) : 'Free',
  }
}
export type Product = ReturnType<typeof makeProduct>
export const catalog = (Object.keys(listings) as Id[]).map(makeProduct)
export const byId = Object.fromEntries(catalog.map((item) => [item.id, item])) as Record<Id, Product>
export const pick = (...ids: Id[]) => ids.map((id) => byId[id])
export const games = catalog.filter((p) => p.kind === 'Game')
export const software = pick(...apps)
export const backgrounds = pick(...themes)
export const ai = pick('chatgpt', 'copilot', 'claude', 'designer', 'canva', 'capcut')
export const deals = games.filter((p) => p.discount).sort((a, b) => b.discount - a.discount)
export const best = pick(
  'roblox',
  'fortnite',
  'minecraft',
  'arc',
  'cod',
  'silksong',
  'forza',
  'expedition',
  'among',
  'sea',
  'ori',
  'stardew',
  'dungeons',
  'hades',
  'flight',
  'age',
)
export const passGames = games.filter((p) => p.pass)
export const normalized = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')
export function findProducts(query: string) {
  const q = normalized(query)
  if (!q) return []
  return catalog
    .filter((p) =>
      [p.title, p.id, p.category, p.publisher, p.kind + 's', ai.includes(p) ? 'ai' : ''].some((s) =>
        normalized(s).includes(q),
      ),
    )
    .sort((a, b) => Number(normalized(b.title).startsWith(q)) - Number(normalized(a.title).startsWith(q)))
}
