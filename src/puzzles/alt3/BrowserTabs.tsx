import { useState } from 'react'
import { AnswerForm, normalize } from '../../components/PuzzleContainer'

// Flow 3, Level 3: Santa's computer is still on, with three tabs: what he searched, a social page
// with Nicholas's posts, and a map with a route to the lake. Typing the destination shown on the map solves the level.
type Tab = 'search' | 'feed' | 'map'

const TABS: { id: Tab; label: string }[] = [
  { id: 'search', label: 'Search' },
  { id: 'feed', label: 'SnowFeed' },
  { id: 'map', label: 'Maps' },
]

function SearchPage() {
  const results = [
    ['missing toys north pole', 'Reports of missing toys across the northern workshops'],
    ['toys disappearing from workshop overnight', 'Why do crates go missing? Common causes and what to check'],
    ['how to track a missing parcel', 'Parcel tracking: steps to take when a delivery disappears'],
    ['who takes christmas presents', 'The Great Present Mystery: theories from readers'],
  ]
  return (
    <div className="p-4">
      <div className="mb-4 flex items-center gap-2 rounded-full border border-navy/15 bg-white px-4 py-2 text-sm shadow-sm">
        <span aria-hidden>🔍</span>
        <span className="font-semibold text-navy">missing toys</span>
      </div>
      <ul className="space-y-3">
        {results.map(([t, d]) => (
          <li key={t}>
            <div className="text-xs text-navy/45">search history</div>
            <div className="font-display text-[0.95rem] font-semibold text-[#2b59c3]">{t}</div>
            <div className="text-sm text-navy/65">{d}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function FeedPage() {
  const posts = [
    { who: 'Nicholas', when: '2 days ago', text: 'Another crate of toys gone from the workshop overnight. That is the fourth this week. Something is not right.' },
    { who: 'Nicholas', when: 'Yesterday', text: 'I need some quiet to think. Heading somewhere with a view of the ice.' },
  ]
  return (
    <div className="space-y-3 p-4">
      {posts.map((p) => (
        <div key={p.when} className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-navy/10">
          <div className="mb-1 flex items-center gap-2 text-sm">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#8bcdf2] font-display font-bold text-navy">N</span>
            <span className="font-semibold text-navy">{p.who}</span>
            <span className="text-xs text-navy/45">{p.when}</span>
          </div>
          <p className="text-sm text-navy/80">{p.text}</p>
        </div>
      ))}
      <div className="ml-6 rounded-xl bg-[#eef3fb] p-3 text-sm ring-1 ring-navy/10">
        <span className="font-semibold text-navy">Santa</span>
        <span className="text-navy/80"> · Nicholas, where are you? I have read all your messages.</span>
      </div>
    </div>
  )
}

const STEPS = [
  ['Head north on Lab Road', '0.6 km'],
  ['Turn right onto Route 78', '1.2 km'],
  ['Continue on Route 78 past the pine forest', '7.4 km'],
  ['Turn left onto Lakeshore Drive', '1.5 km'],
  ['Arrive at Frozen Lake, on the right', ''],
]

/** A maps page in the style of a web maps app: search panel with directions, and a detailed street map. */
function MapPage() {
  const route = 'M70 262 L70 232 L150 232 L150 206 L262 206 L262 176 L338 176 L338 150 L392 150'
  return (
    <div className="flex flex-col sm:flex-row">
      {/* directions panel */}
      <div className="w-full shrink-0 border-b border-navy/10 bg-white p-3 sm:w-[210px] sm:border-r sm:border-b-0">
        <div className="mb-2 flex items-center gap-1.5 rounded-full bg-[#f1f3f4] px-3 py-1.5 text-[0.72rem] shadow-inner">
          <span aria-hidden className="text-[#1a73e8]">◉</span>
          <span className="truncate font-semibold text-navy">Arctic Research Lab</span>
        </div>
        <div className="mb-2 flex items-center gap-1.5 rounded-full bg-[#f1f3f4] px-3 py-1.5 text-[0.72rem] shadow-inner">
          <span aria-hidden className="text-[#d93025]">📍</span>
          <span className="truncate font-semibold text-navy">Frozen Lake</span>
        </div>
        <div className="mb-2 flex gap-1.5 text-[0.65rem] font-semibold">
          {[
            ['🚗', '18 min', true],
            ['🚶', '2 h 20', false],
            ['🚲', '48 min', false],
          ].map(([ic, t, on]) => (
            <span key={String(t)} className={`rounded-full px-2 py-1 ${on ? 'bg-[#e8f0fe] text-[#1a73e8]' : 'bg-[#f1f3f4] text-navy/55'}`}>
              {ic} {t}
            </span>
          ))}
        </div>
        <div className="mb-1 border-t border-navy/10 pt-2 text-[0.72rem]">
          <span className="font-bold text-[#188038]">18 min</span> <span className="text-navy/55">(11.2 km)</span>
          <div className="text-[0.62rem] text-navy/45">via Route 78 · fastest route</div>
        </div>
        <ol className="mt-1 space-y-1.5 text-[0.66rem] text-navy/75">
          {STEPS.map(([s, d], i) => (
            <li key={s} className="flex items-start gap-1.5">
              <span className="mt-[1px] grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full bg-[#e8f0fe] text-[0.5rem] font-bold text-[#1a73e8]">{i + 1}</span>
              <span className="flex-1">{s}</span>
              <span className="shrink-0 text-navy/40">{d}</span>
            </li>
          ))}
        </ol>
      </div>
      {/* the map */}
      <div className="relative min-h-[260px] flex-1 overflow-hidden bg-[#f2efe9]">
        <svg viewBox="0 0 480 330" className="h-full w-full" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Street map with the route from the Arctic Research Lab to the Frozen Lake">
          <rect width="480" height="330" fill="#f2efe9" />
          {/* parks and forest */}
          <g fill="#cde6c0">
            <path d="M0 0 H130 V90 Q80 100 40 80 Q10 60 0 70 Z" />
            <path d="M170 262 Q220 244 262 262 L270 330 H160 Z" />
            <path d="M330 0 H420 V40 Q380 60 340 40 Z" />
          </g>
          <g fill="#7fb36b" opacity="0.55">
            {[
              [20, 20], [44, 34], [70, 18], [96, 36], [28, 56], [60, 62], [100, 64], [190, 286], [214, 272], [240, 292], [226, 308], [352, 14], [380, 26], [404, 12],
            ].map(([x, y]) => (
              <path key={`${x}${y}`} d={`M${x} ${y + 8} l5 -12 l5 12 Z`} />
            ))}
          </g>
          {/* lake, shore and stream */}
          <path d="M340 90 q40 -34 90 -14 q40 22 22 64 q-26 40 -78 30 q-52 -10 -46 -50 Z" fill="#aadaff" stroke="#8cc5f0" strokeWidth="2" />
          <path d="M404 170 C 410 200, 396 236, 420 270 S 440 310, 438 330" fill="none" stroke="#aadaff" strokeWidth="6" strokeLinecap="round" />
          {/* minor streets */}
          <g stroke="#dcd7cd" strokeWidth="6.5" fill="none" strokeLinecap="round">
            <path d="M30 262 H330 M30 232 H260 M110 120 V330 M190 150 V330 M300 120 V330 M60 190 H350 M0 120 H300" />
          </g>
          <g stroke="#ffffff" strokeWidth="4.5" fill="none" strokeLinecap="round">
            <path d="M30 262 H330 M30 232 H260 M110 120 V330 M190 150 V330 M300 120 V330 M60 190 H350 M0 120 H300" />
          </g>
          {/* main road (Route 78) */}
          <path d="M-10 232 L150 232 L150 206 L262 206 L262 176 L338 176 L338 150 L480 150" fill="none" stroke="#e5b95f" strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-10 232 L150 232 L150 206 L262 206 L262 176 L338 176 L338 150 L480 150" fill="none" stroke="#fcd581" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* buildings */}
          <g fill="#e0dcd2" stroke="#d3cec2" strokeWidth="0.8">
            {[[44, 270], [58, 270], [44, 282], [76, 276], [124, 244], [138, 244], [124, 258], [210, 246], [224, 240], [270, 250], [286, 250], [214, 196], [228, 196], [118, 160], [132, 166], [310, 200], [324, 204]].map(([x, y]) => (
              <rect key={`${x}${y}`} x={x} y={y} width="11" height="9" rx="1.5" />
            ))}
          </g>
          {/* route */}
          <path d={route} fill="none" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          <path d={route} fill="none" stroke="#4285f4" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          {/* labels */}
          <g fontFamily="Roboto, Nunito, sans-serif" fontSize="8" fill="#5f6368" fontWeight="600">
            <text x="196" y="228" transform="rotate(-2 196 228)">Route 78</text>
            <text x="22" y="258" fontSize="7">Lab Road</text>
            <text x="268" y="172" fontSize="7">Lakeshore Drive</text>
            <text x="38" y="52" fill="#4c7a3c" fontSize="8">Pine Forest</text>
            <text x="196" y="312" fill="#4c7a3c" fontSize="8">Spruce Park</text>
          </g>
          <text x="404" y="112" textAnchor="middle" fontFamily="Roboto, Nunito, sans-serif" fontSize="11" fontWeight="700" fill="#3e6f97" fontStyle="italic">
            Frozen Lake
          </text>
          {/* origin and destination */}
          <circle cx="70" cy="262" r="8.5" fill="#fff" stroke="#1a73e8" strokeWidth="3.5" />
          <text x="82" y="290" fontFamily="Roboto, Nunito, sans-serif" fontSize="8.5" fontWeight="700" fill="#202124">Arctic Research Lab</text>
          <path d="M392 150 m-9 -24 a9 9 0 1 1 18 0 c0 9 -9 24 -9 24 s-9 -15 -9 -24 Z" fill="#ea4335" stroke="#b3261e" strokeWidth="1" />
          <circle cx="392" cy="126" r="3.4" fill="#fff" />
          {/* monitoring station beside the lake */}
          <g transform="translate(246 108)">
            <rect x="0" y="0" width="9" height="9" rx="2" fill="#7e57c2" />
            <text x="12" y="8" fontFamily="Roboto, Nunito, sans-serif" fontSize="6.5" fontWeight="600" fill="#5f6368">
              Monitoring Station
            </text>
          </g>
          {/* trip time bubble */}
          <g transform="translate(236 160)">
            <rect x="-22" y="-10" width="44" height="16" rx="8" fill="#fff" stroke="#4285f4" strokeWidth="1.5" />
            <text x="0" y="1.5" textAnchor="middle" fontFamily="Roboto, Nunito, sans-serif" fontSize="8" fontWeight="700" fill="#1a73e8">18 min</text>
          </g>
          {/* scale + compass */}
          <g fontFamily="Roboto, Nunito, sans-serif" fontSize="7" fill="#5f6368">
            <path d="M104 316 h46" stroke="#5f6368" strokeWidth="1.5" />
            <path d="M104 312 v8 M150 312 v8" stroke="#5f6368" strokeWidth="1.5" />
            <text x="156" y="319">2 km</text>
          </g>
        </svg>
        {/* zoom controls and layers chip, like a maps app */}
        <div className="absolute top-2 right-2 flex flex-col overflow-hidden rounded-lg bg-white text-sm font-bold text-navy/70 shadow-md" aria-hidden>
          <span className="grid h-7 w-7 place-items-center border-b border-navy/10">+</span>
          <span className="grid h-7 w-7 place-items-center">−</span>
        </div>
        <div className="absolute bottom-2 left-2 rounded-md bg-white/95 px-2 py-1 text-[0.62rem] font-semibold text-navy/70 shadow" aria-hidden>
          🗺 Map
        </div>
        <div className="absolute right-2 bottom-2 grid h-7 w-7 place-items-center rounded-full bg-white text-[#1a73e8] shadow-md" aria-hidden>
          ➤
        </div>
      </div>
    </div>
  )
}

/** The destination on the map: the frozen lake. */
export function isLakeDestination(v: string) {
  return normalize(v).includes('lake')
}

const URLS: Record<Tab, string> = {
  search: 'search.northpole/results?q=missing+toys',
  feed: 'snowfeed.northpole/nicholas',
  map: 'maps.northpole/directions',
}
const ICON: Record<Tab, string> = { search: '🔍', feed: '❄️', map: '📍' }

/** The three-tab browser. On the map tab the player types the destination to solve the level. */
export function BrowserTabs({ solved = false, onSolved }: { solved?: boolean; onSolved: () => void }) {
  const [tab, setTab] = useState<Tab>('search')
  const [found, setFound] = useState(solved)
  return (
    <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl bg-[#e3e9f4] text-navy shadow-[0_22px_40px_-14px_rgba(0,0,0,0.7)] ring-1 ring-black/20">
      {/* window bar + tabs */}
      <div className="flex items-end gap-1 bg-gradient-to-b from-[#d3dbea] to-[#c4cee2] px-3 pt-2">
        <div className="mr-2 mb-2 flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ee6a5f]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#f5bd4f]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#61c454]" />
        </div>
        <div className="flex min-w-0 flex-1 gap-1" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-t-xl px-3 py-2 text-left font-display text-[0.8rem] font-semibold transition-colors ${
                tab === t.id ? 'bg-[#f6f8fc] text-navy' : 'bg-[#b9c4db]/70 text-navy/60 hover:bg-[#cfd8ea]'
              }`}
            >
              <span aria-hidden>{ICON[t.id]}</span>
              <span className="truncate">{t.label}</span>
            </button>
          ))}
        </div>
      </div>
      {/* address bar */}
      <div className="flex items-center gap-2 border-b border-navy/10 bg-[#f6f8fc] px-3 py-1.5 text-navy/50">
        <span aria-hidden>‹</span>
        <span aria-hidden>›</span>
        <span aria-hidden className="text-xs">⟳</span>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-[#e7ecf6] px-3 py-1 text-[0.72rem] text-navy/70">
          <span aria-hidden className="text-[0.62rem]">🔒</span>
          <span className="truncate">{URLS[tab]}</span>
        </div>
      </div>
      <div className="min-h-[300px] bg-[#f6f8fc]">
        {tab === 'search' && <SearchPage />}
        {tab === 'feed' && <FeedPage />}
        {tab === 'map' && <MapPage />}
      </div>
      {/* the question stays at the bottom of the browser on every tab */}
      <div className="border-t border-navy/10 bg-[#eef2f9] px-4 pt-3 pb-2">
        {found ? (
          <div className="rounded-xl bg-evergreen px-4 py-3 text-center font-display font-bold text-white">He went to the Frozen Lake</div>
        ) : (
          <AnswerForm
            label="Where did he go?"
            placeholder="Type where he went"
            check={isLakeDestination}
            onCorrect={() => {
              setFound(true)
              setTimeout(onSolved, 1200)
            }}
            wrongText="That isn't where he went."
            successText="That's where he went!"
          />
        )}
      </div>
    </div>
  )
}
