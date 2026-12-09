import { motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { Portrait } from '../../art/characters'
import { playSfx } from '../../audio/sound'
import { celebrate, fumble } from '../../state/celebrate'
import { normalize } from '../../components/PuzzleContainer'
import { LaptopFrame } from './art'

// Flow 3, Level 1: Santa’s laptop is locked. A sticky note hints at the password (his favourite
// reindeer), which the player looks up. Unlocking shows his ticket booking to Rovaniemi.
export function isPassword(v: string) {
  const n = normalize(v)
  // the name alone, or the whole name ("Rudolph the Red-Nosed Reindeer")
  return n.includes('rudolph') || n.includes('rudolf')
}

/** The sticky note, close up. It hints without naming the reindeer. */
export function StickyNote() {
  return (
    <div className="mx-auto flex max-w-sm justify-center py-4">
      <motion.div
        initial={{ rotate: -8, y: 14, opacity: 0 }}
        animate={{ rotate: -3, y: 0, opacity: 1 }}
        className="relative w-72 bg-[#ffe36b] px-6 pt-9 pb-7 shadow-[0_14px_30px_-10px_rgba(60,40,10,0.55)]"
        style={{ fontFamily: 'Caveat, cursive' }}
      >
        <div className="absolute inset-x-0 top-0 h-6 bg-[#f3cf4a]/80" />
        <p className="text-3xl leading-snug text-[#4a3a0e]">Forgot it again? Same as always. Your favourite reindeer.</p>
      </motion.div>
    </div>
  )
}

/** The laptop screen inside a laptop frame: a lock screen, then a mail app once the password is right. */
export function LaptopScreen({ unlocked, onUnlock, onContinue }: { unlocked: boolean; onUnlock: () => void; onContinue: () => void }) {
  return (
    <LaptopFrame>
      {unlocked ? <MailApp onContinue={onContinue} /> : <LockScreen onUnlock={onUnlock} />}
    </LaptopFrame>
  )
}

function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'success'>('idle')
  const [shake, setShake] = useState(0)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (state === 'success' || !value.trim()) return
    if (isPassword(value)) {
      setState('success')
      celebrate()
      setTimeout(onUnlock, 800)
    } else {
      setState('error')
      setShake((k) => k + 1)
      playSfx('error')
      fumble()
    }
  }
  return (
    <div className="relative flex min-h-[340px] flex-col items-center overflow-hidden bg-gradient-to-b from-[#2f63a8] via-[#27407e] to-[#141d3d] px-6 pt-4 pb-7 text-center text-white">
      {/* northern-lights wallpaper and a few stars */}
      <div className="pointer-events-none absolute -top-12 -left-10 h-52 w-80 rounded-full bg-[#4fe0b8]/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute top-24 -right-12 h-48 w-72 rounded-full bg-[#9d7bff]/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden style={{ backgroundImage: 'radial-gradient(1.2px 1.2px at 12% 22%, #fff, transparent), radial-gradient(1px 1px at 82% 14%, #fff, transparent), radial-gradient(1.4px 1.4px at 66% 34%, #fff, transparent), radial-gradient(1px 1px at 30% 62%, #fff, transparent), radial-gradient(1.2px 1.2px at 90% 70%, #fff, transparent)' }} />
      {/* status bar */}
      <div className="relative z-10 mb-3 flex w-full items-center justify-between text-[0.66rem] font-semibold tracking-wide text-white/70">
        <span>North Pole</span>
        <span className="flex items-center gap-2" aria-hidden>
          <span>📶</span>
          <span>🔋 86%</span>
        </span>
      </div>
      <div className="relative z-10 font-display text-[3.4rem] leading-none font-bold tracking-tight [text-shadow:0_3px_16px_rgba(0,0,0,0.35)]">09:41</div>
      <div className="relative z-10 mt-1 text-sm text-white/75">Thursday, 24 December</div>
      {/* user */}
      <div className="relative z-10 mt-5 mb-2 rounded-full p-1 ring-2 ring-white/50 shadow-[0_8px_20px_-6px_rgba(0,0,0,0.5)]">
        <Portrait who="santa" size={68} mood="neutral" />
      </div>
      <div className="relative z-10 mb-3 font-display text-lg font-semibold">S. Claus</div>
      {/* password pill with the unlock arrow inside it */}
      <form onSubmit={submit} className="relative z-10 w-full max-w-[300px]">
        <div
          key={shake}
          className={`flex items-center gap-2 rounded-full bg-white/15 py-1.5 pr-1.5 pl-4 ring-1 backdrop-blur-md transition-colors ${
            state === 'error' ? 'shake ring-[#ff8a80]' : state === 'success' ? 'ring-[#7be3a8]' : 'ring-white/35 focus-within:ring-white/70'
          }`}
        >
          <span aria-hidden className="text-sm opacity-80">
            🔒
          </span>
          <input
            className="min-w-0 flex-1 bg-transparent py-1.5 text-[0.95rem] text-white outline-none placeholder:text-white/55"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (state === 'error') setState('idle')
            }}
            placeholder="Enter password"
            aria-label="Password"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            disabled={state === 'success'}
          />
          <button
            type="submit"
            aria-label="Unlock"
            disabled={state === 'success'}
            className={`grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full text-lg font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_10px_-3px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 active:scale-95 ${
              state === 'success' ? 'bg-[#2fa26a]' : 'bg-[#d4493d]'
            }`}
          >
            {state === 'success' ? '✓' : '→'}
          </button>
        </div>
        <div className="mt-2 min-h-[1.25rem] text-[0.78rem] font-semibold" aria-live="polite">
          {state === 'error' ? <span className="text-[#ffb3ab]">Wrong password. Try again.</span> : state === 'success' ? <span className="text-[#9ff0c3]">Unlocked</span> : <span className="text-white/45">Enter the password to unlock</span>}
        </div>
      </form>
    </div>
  )
}

const MAILS = [
  { from: 'North Pole Rail', subject: 'Booking confirmed', preview: 'Your train ticket is confirmed…', time: '09:12', unread: true, active: true },
  { from: 'Reindeer Feed Co.', subject: 'Your carrots have shipped', preview: 'Order #4821 is on its way…', time: 'Yesterday', unread: false },
  { from: 'Mrs Claus', subject: 'Don’t forget the cookies', preview: 'Twelve this year, please…', time: 'Yesterday', unread: false },
  { from: 'Elf Payroll', subject: 'Overtime for December', preview: 'Thank you for all your hard…', time: 'Mon', unread: false },
]

const BROWSER_TABS = [
  { icon: '✉️', title: 'Inbox (1) · NP Mail', active: true },
  { icon: '🦌', title: 'Reindeer Feed Co.' },
  { icon: '🛷', title: 'Sleigh Service' },
]
const BOOKMARKS = ['📅 Calendar', '🚆 North Pole Rail', '🍪 Cookie list', '🎁 Gift tracker']

/** The mail web app, shown inside a browser window: tabs, address bar, bookmarks bar, then the page. */
function MailApp({ onContinue }: { onContinue: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex min-h-[340px] flex-col bg-[#f5f7fb] text-navy">
      {/* tab strip */}
      <div className="flex items-end gap-1 bg-gradient-to-b from-[#d6dded] to-[#c6cfe3] px-2 pt-1.5">
        <div className="mr-1.5 mb-1.5 flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ee6a5f]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#f5bd4f]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#61c454]" />
        </div>
        {BROWSER_TABS.map((t) => (
          <div
            key={t.title}
            className={`flex min-w-0 flex-1 items-center gap-1.5 rounded-t-lg px-2.5 py-1.5 text-[0.68rem] font-semibold ${
              t.active ? 'bg-[#f6f8fc] text-navy' : 'bg-[#b9c4db]/60 text-navy/55'
            }`}
          >
            <span aria-hidden className="text-[0.7rem]">
              {t.icon}
            </span>
            <span className="truncate">{t.title}</span>
            <span aria-hidden className="ml-auto text-navy/40">
              ×
            </span>
          </div>
        ))}
        <span aria-hidden className="mb-1 grid h-6 w-6 shrink-0 place-items-center rounded-full text-sm text-navy/50">
          +
        </span>
      </div>
      {/* toolbar: navigation, address bar, star, profile */}
      <div className="flex items-center gap-2 border-b border-navy/10 bg-[#f6f8fc] px-2.5 py-1.5 text-navy/55">
        <span aria-hidden className="text-sm">←</span>
        <span aria-hidden className="text-sm opacity-40">→</span>
        <span aria-hidden className="text-sm">⟳</span>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-[#e7ecf6] px-3 py-1 text-[0.7rem] text-navy/75">
          <span aria-hidden className="text-[0.6rem]">🔒</span>
          <span className="truncate">
            mail.northpole<span className="text-navy/45">/inbox/booking-confirmed</span>
          </span>
          <span aria-hidden className="ml-auto text-[0.8rem] text-navy/45">☆</span>
        </div>
        <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#c9423a] text-[0.62rem] font-bold text-white">
          S
        </span>
        <span aria-hidden className="text-sm">⋮</span>
      </div>
      {/* bookmarks bar */}
      <div className="flex gap-3 overflow-hidden border-b border-navy/10 bg-[#eef2f9] px-3 py-1 text-[0.64rem] font-semibold whitespace-nowrap text-navy/60">
        {BOOKMARKS.map((b) => (
          <span key={b}>{b}</span>
        ))}
      </div>
      {/* the web page: a mail app */}
      <div className="flex items-center gap-3 border-b border-navy/10 bg-white px-3 py-1.5">
        <span className="font-display text-sm font-bold text-[#c9423a]">✉ NP Mail</span>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-[#eef1f7] px-3 py-1 text-[0.68rem] text-navy/45">
          <span aria-hidden>🔍</span>
          <span className="truncate">Search mail</span>
        </div>
        <span className="hidden shrink-0 rounded-full bg-[#c9423a] px-3 py-1 text-[0.66rem] font-bold text-white sm:inline">✎ Compose</span>
      </div>
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[100px] shrink-0 flex-col gap-1 border-r border-navy/10 bg-[#f0f3fa] p-2 text-[0.7rem] font-semibold sm:flex">
          {[
            ['Inbox', '1'],
            ['Starred', ''],
            ['Sent', ''],
            ['Drafts', ''],
            ['Trash', ''],
          ].map(([f, n], i) => (
            <div key={f} className={`flex items-center justify-between rounded-lg px-2 py-1.5 ${i === 0 ? 'bg-[#e0e9ff] text-[#2b59c3]' : 'text-navy/60'}`}>
              <span>{f}</span>
              {n && <span className="rounded-full bg-[#2b59c3] px-1.5 text-[0.6rem] text-white">{n}</span>}
            </div>
          ))}
        </aside>
        <div className="w-[38%] shrink-0 border-r border-navy/10 bg-white">
          {MAILS.map((m) => (
            <div key={m.subject} className={`border-b border-navy/5 px-3 py-2 text-xs ${m.active ? 'bg-[#e8f0ff]' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`truncate ${m.unread ? 'font-bold' : 'font-semibold text-navy/70'}`}>{m.from}</span>
                <span className="shrink-0 text-[0.6rem] text-navy/45">{m.time}</span>
              </div>
              <div className={`truncate ${m.unread ? 'text-navy' : 'text-navy/55'}`}>{m.subject}</div>
              <div className="truncate text-[0.62rem] text-navy/40">{m.preview}</div>
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-1 bg-[#fbfcfe] p-3 sm:p-4">
          <div className="font-display text-base font-bold">Your train ticket is confirmed</div>
          <div className="mt-1 mb-3 flex items-center gap-2 text-[0.68rem] text-navy/55">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#2b59c3] text-[0.6rem] font-bold text-white">N</span>
            <span>
              <span className="font-semibold text-navy/75">North Pole Rail</span> · to S. Claus · 09:12
            </span>
          </div>
          <div className="rounded-xl border border-dashed border-navy/25 bg-white p-3 text-xs shadow-sm">
            <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
              <span className="text-navy/50">Passenger</span>
              <span className="font-semibold">S. Claus</span>
              <span className="text-navy/50">From</span>
              <span className="font-semibold">Helsinki</span>
              <span className="text-navy/50">To</span>
              <span className="font-display text-base font-bold text-evergreen">ROVANIEMI</span>
              <span className="text-navy/50">Departs</span>
              <span className="font-semibold">09:45 · Platform 5</span>
            </div>
          </div>
          <button type="button" className="btn btn-green mt-3 w-full" onClick={onContinue}>
            Follow the trail ›
          </button>
        </div>
      </div>
    </motion.div>
  )
}
