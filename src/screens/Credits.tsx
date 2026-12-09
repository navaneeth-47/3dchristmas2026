import { CatalystMarkColor } from '../components/Catalyst'
import { clayAsset } from '../components/clayAsset'

export default function Credits({ onBack }: { onBack: () => void }) {
  return (
    <div className="relative h-full overflow-y-auto bg-navy-deep">
      <div className="fixed inset-0 opacity-40">
        <img src={clayAsset('start-bg')} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="relative mx-auto max-w-xl px-5 py-12 text-white">
        <h1 className="font-display text-4xl font-bold">Credits</h1>
        <p className="mt-4 text-lg text-white/85">
          <strong>The Last Light of Christmas</strong> — an original Christmas detective adventure. The characters, scenes and illustrations were made for
          this game. Two photographs are used as backgrounds: the family photo (credited below) and Zoho’s campus on Santa’s postcard. Music is an original music-box theme of bells and soft chords, synthesised in your browser.
        </p>
        <h2 className="mt-8 font-display text-2xl font-semibold text-gold">Built on Catalyst</h2>
        <p className="mt-2 flex items-start gap-3 text-white/85">
          <CatalystMarkColor width={26} height={30} className="mt-1 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]" />
          <span>
            This app is entirely hosted and run on the <strong>Catalyst</strong> platform: the game is served by Catalyst Slate, and the
            leaderboard runs on Catalyst Functions and Data Store.
          </span>
        </p>
        <p className="mt-4 text-white/85">
          Designed and developed by the <strong>Catalyst team</strong>.
        </p>
        <button type="button" className="btn btn-red mt-10" onClick={onBack}>
          ← Back
        </button>
        {/* Required by the photo’s CC BY 2.0 licence: credit the photographer. */}
        <p className="mt-8 text-xs text-white/45">
          Family photo background: photo by flightlog,{' '}
          <a className="underline" href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">
            CC BY 2.0
          </a>
          , via{' '}
          <a
            className="underline"
            href="https://commons.wikimedia.org/wiki/File:Santa_Claus_Village_in_Rovaniemi_20120209_01.jpg"
            target="_blank"
            rel="noreferrer"
          >
            Wikimedia Commons
          </a>
          , adapted.
        </p>
      </div>
    </div>
  )
}
