// Recovering from files that fail to load: weak Wi-Fi, a VPN, or a release that removed the files an
// older cached copy of the page still names. Slate caches index.html for a year, so a plain reload can
// bring the same stale page back; a new address (?fresh=…) always fetches the latest one.
const PARAM = 'fresh'

/** Loads a fresh copy of the page (progress is saved in storage, so nothing is lost). */
export function reloadFresh() {
  window.location.replace(`${window.location.pathname}?${PARAM}=${Date.now()}${window.location.hash}`)
}

/** True right after a fresh reload, so a file that is still missing doesn’t reload the page in a loop. */
export const justReloaded = new URLSearchParams(window.location.search).has(PARAM)

if (justReloaded) {
  // Tidy the address once the game has been running a while (it keeps the loop guard until then).
  setTimeout(() => {
    const url = new URL(window.location.href)
    url.searchParams.delete(PARAM)
    window.history.replaceState(window.history.state, '', url)
  }, 30000)
}

// A level or effect file failed to download: reload once to pick up the latest release.
window.addEventListener('vite:preloadError', (e) => {
  if (justReloaded) return // already fresh: let the error screen offer a Reload instead
  e.preventDefault()
  reloadFresh()
})
