import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { playSfx } from '../audio/sound'
import { CatalystMark } from '../components/Catalyst'
import { useFindLogo } from '../components/CatalystEggs'
import { celebrate, fumble } from '../state/celebrate'
import { normalize } from '../components/PuzzleContainer'

export const WAREHOUSE_ADDRESS = '24 Frost Road, Rovaniemi Industrial District'

export function isPlate(v: string) {
  return normalize(v) === 'np4827'
}
export function isCompany(v: string) {
  const n = normalize(v)
  return n.startsWith('northstar') && (n === 'northstar' || n.startsWith('northstarlogistic'))
}

function ResultCard() {
  const rows: [string, string][] = [
    ['Company', 'North Star Logistics'],
    ['Vehicle', 'NP-4827'],
    ['Destination', 'North Star Warehouse'],
    ['Address', WAREHOUSE_ADDRESS],
    ['Status', 'Arrived'],
  ]
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [])
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-5 overflow-hidden rounded-xl border-2 border-[#16A34A]/30 bg-white"
    >
      <div className="flex items-center gap-2 bg-[#16A34A] px-4 py-2.5 font-body text-sm font-extrabold tracking-[0.2em] text-white uppercase">
        <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-xs text-[#16A34A]">✓</span>
        Vehicle found
      </div>
      <dl className="divide-y divide-slate-100 font-body text-[0.95rem]">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-2.5">
            <dt className="font-bold text-slate-500">{k}</dt>
            <dd className={`font-bold ${k === 'Status' ? 'text-[#16A34A]' : 'text-slate-800'}`}>{v}</dd>
          </div>
        ))}
      </dl>
    </motion.div>
  )
}

/** The fictional lookup site, shown inside a browser window on the security-room computer. */
function FindLogisticsSite({ onFound, found }: { onFound: () => void; found: boolean }) {
  const [plate, setPlate] = useState('')
  const [company, setCompany] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [shake, setShake] = useState(0)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (found || loading) return
    if (!plate.trim() || !company.trim()) {
      setError('Please fill in both fields.')
      setShake((s) => s + 1)
      playSfx('error')
      return
    }
    setLoading(true)
    setError(null)
    playSfx('beep')
    setTimeout(() => {
      setLoading(false)
      if (isPlate(plate) && isCompany(company)) {
        celebrate()
        onFound()
      } else {
        setError('No vehicle found. Check the details and try again.')
        setShake((s) => s + 1)
        playSfx('error')
        fumble()
      }
    }, 700)
  }

  return (
    <div className="bg-[#F5F7FA] px-4 py-6 font-body text-slate-800 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-md">
        <div className="flex items-center gap-2.5">
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
            <rect width="34" height="34" rx="9" fill="#0F4C81" />
            <path d="M7 21 h13 v-8 h4 l4 4 v4 h-2" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="11" cy="23" r="2.5" fill="#FDB833" />
            <circle cx="24" cy="23" r="2.5" fill="#FDB833" />
          </svg>
          <div className="text-xl font-extrabold tracking-[0.12em] text-[#0F4C81]">FIND LOGISTICS</div>
        </div>
        <p className="mt-1 text-sm font-semibold text-slate-500">Vehicle and delivery information</p>

        <form
          onSubmit={submit}
          key={shake}
          className={`mt-5 space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 ${error ? 'shake' : ''}`}
        >
          <label className="block">
            <span className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">Vehicle Registration</span>
            <input
              className="mt-1 w-full rounded-lg border-2 border-slate-200 px-3 py-2.5 font-bold text-slate-800 outline-none focus:border-[#0F4C81]"
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              placeholder="e.g. AB-1234"
              autoComplete="off"
              spellCheck={false}
              disabled={found}
            />
          </label>
          <label className="block">
            <span className="text-xs font-extrabold tracking-wider text-slate-500 uppercase">Logistics Company</span>
            <input
              className="mt-1 w-full rounded-lg border-2 border-slate-200 px-3 py-2.5 font-bold text-slate-800 outline-none focus:border-[#0F4C81]"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company name"
              autoComplete="off"
              spellCheck={false}
              disabled={found}
            />
          </label>
          <button
            type="submit"
            disabled={found}
            className="w-full cursor-pointer rounded-lg bg-[#0F4C81] py-3 text-sm font-extrabold tracking-[0.2em] text-white transition hover:bg-[#0C3D68] disabled:opacity-60"
          >
            {loading ? 'SEARCHING…' : 'GET DETAILS'}
          </button>
          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm font-bold text-[#DC2626]">
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </form>
        {found && <ResultCard />}
        <p className="mt-6 text-center text-[0.7rem] font-semibold text-slate-400">© Find Logistics · Fleet tracking for the North</p>
      </div>
      <div className="-mb-2 mt-3 flex items-center justify-end gap-1.5 text-[0.65rem] font-semibold tracking-wide text-slate-400/80 sm:-mb-4">
        <CatalystMark className="h-3 w-auto" />
        Powered by Catalyst Slate
      </div>
    </div>
  )
}

/** A mock Catalyst Slate product page, open in the second browser tab for curious players. */
function CatalystSlateSite() {
  const features: [string, string][] = [
    ['Git-based deploys', 'Connect a repository. Every push builds and goes live on its own.'],
    ['Preview deploys', 'Check a change on its own preview link before it reaches everyone.'],
    ['Any framework', 'React, Next.js, Vue, Angular, Svelte, Astro and more, or plain HTML.'],
  ]
  return (
    <div className="bg-[#0B0C10] font-body text-white">
      <div className="flex items-center justify-between px-5 py-3 sm:px-8">
        <div className="flex items-center gap-2">
          <CatalystMark className="h-5 w-auto" />
          <span className="font-display text-base font-semibold tracking-wide">Catalyst</span>
        </div>
        <div className="flex gap-4 text-xs font-semibold text-white/60">
          <span>Products</span>
          <span>Docs</span>
          <span>Pricing</span>
        </div>
      </div>
      <div className="relative overflow-hidden px-5 pt-6 pb-8 text-center sm:px-8">
        <div
          className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-56 w-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(120,170,255,0.35),transparent)]"
          aria-hidden
        />
        <p className="relative text-[0.7rem] font-extrabold tracking-[0.3em] text-[#9EC3FF] uppercase">Catalyst Slate</p>
        <h3 className="relative mt-2 font-display text-3xl font-bold sm:text-4xl">Your frontend, live in minutes.</h3>
        <p className="relative mx-auto mt-2 max-w-md text-sm text-white/70">
          Push your web app to Git and Slate builds, hosts and serves it. No servers to look after.
        </p>
        <div className="relative mt-5 flex justify-center gap-2 text-sm font-bold">
          <span className="rounded-full bg-white px-4 py-2 text-[#0B0C10]">Start building</span>
          <span className="rounded-full px-4 py-2 text-white/80 ring-1 ring-white/25">Read the docs</span>
        </div>
      </div>
      <div className="grid gap-3 px-5 pb-6 sm:grid-cols-3 sm:px-8">
        {features.map(([t, d]) => (
          <div key={t} className="rounded-xl bg-white/[0.06] p-4 ring-1 ring-white/10">
            <div className="text-sm font-extrabold">{t}</div>
            <p className="mt-1 text-xs leading-relaxed text-white/60">{d}</p>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-2 border-t border-white/10 px-5 py-3 text-xs text-white/55">
        <span aria-hidden>🎄</span> This Christmas mystery is hosted on Catalyst Slate.
      </div>
    </div>
  )
}

function Tab({ active, title, icon, onClick }: { active: boolean; title: string; icon: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-label={title}
      onClick={onClick}
      className={`flex min-w-0 max-w-[12rem] flex-1 cursor-pointer items-center gap-2 rounded-t-lg px-3 py-2 text-left text-[0.8rem] font-bold ${
        active ? 'bg-white text-slate-800' : 'text-slate-600 hover:bg-white/50'
      }`}
    >
      {icon}
      <span className="truncate">{title}</span>
    </button>
  )
}

/** Revisiting the security room: the computer's browser with only the Catalyst Slate page (logo #3). */
export function CatalystSlateBrowser() {
  const find = useFindLogo()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => find('slate'), [])
  return (
    <div className="overflow-hidden rounded-xl bg-[#DEE3EA] shadow-2xl ring-1 ring-black/10">
      <div className="flex items-center gap-2 bg-white px-3 py-2">
        <span className="text-slate-400">‹ ›</span>
        <div className="flex-1 truncate rounded-full bg-slate-100 px-4 py-1.5 font-body text-sm text-slate-500">catalyst.zoho.com/slate</div>
      </div>
      <div className="max-h-[62vh] overflow-y-auto bg-white">
        <CatalystSlateSite />
      </div>
    </div>
  )
}

export function LogisticsPuzzle({ onSolved }: { onSolved: () => void }) {
  const [tab, setTab] = useState<'catalyst' | 'find'>('find')
  const find = useFindLogo()
  const [found, setFound] = useState(false)

  return (
    <div className="overflow-hidden rounded-xl bg-[#DEE3EA] shadow-2xl ring-1 ring-black/10">
      {/* window chrome */}
      <div className="flex items-end gap-1 px-2 pt-2">
        <div className="mr-2 mb-2.5 flex gap-1.5 pl-1">
          <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
          <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
          <span className="h-3 w-3 rounded-full bg-[#28C840]" />
        </div>
        <Tab
          active={tab === 'find'}
          title="Find Logistics"
          icon={<span className="grid h-3.5 w-3.5 place-items-center rounded-[3px] bg-[#0F4C81] text-[8px] text-[#FDB833]">▲</span>}
          onClick={() => {
            playSfx('click')
            setTab('find')
          }}
        />
        <Tab
          active={tab === 'catalyst'}
          title="Catalyst Slate"
          icon={
            <span className="grid h-3.5 w-3.5 place-items-center rounded-[3px] bg-[#0B0C10] text-white">
              <CatalystMark className="h-2.5 w-auto" />
            </span>
          }
          onClick={() => {
            playSfx('click')
            setTab('catalyst')
            find('slate') // hidden Catalyst logo #3: peeking at the Catalyst Slate tab
          }}
        />
      </div>
      <div className="flex items-center gap-2 bg-white px-3 py-2">
        <span className="text-slate-400">‹ ›</span>
        <div className="flex-1 truncate rounded-full bg-slate-100 px-4 py-1.5 font-body text-sm text-slate-500">
          {tab === 'find' ? 'findlogistics.np/vehicle-lookup' : 'catalyst.zoho.com/slate'}
        </div>
      </div>
      <div className="max-h-[62vh] overflow-y-auto bg-white">
        {/* both stay mounted, so switching tabs never loses what was typed */}
        <div hidden={tab !== 'find'}>
          <FindLogisticsSite
            found={found}
            onFound={() => {
              setFound(true)
              setTimeout(onSolved, 3200)
            }}
          />
        </div>
        <div hidden={tab !== 'catalyst'}>
          <CatalystSlateSite />
        </div>
      </div>
    </div>
  )
}
