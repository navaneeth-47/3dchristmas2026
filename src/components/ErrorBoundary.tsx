import { Component, type ReactNode } from 'react'
import { reloadFresh } from '../recover'

/** Anything that breaks the game (most often a file that didn't download) shows this instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error(error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-[#1c2a45] to-navy-deep px-6 text-center text-white">
        <p className="font-display text-xs font-semibold tracking-[0.3em] text-gold uppercase">The Last Light of Christmas</p>
        <h1 className="mt-3 font-display text-3xl leading-tight font-bold">Part of the game didn’t load</h1>
        <p className="mt-3 max-w-sm font-display text-lg text-white/85">
          This is usually a weak connection. Your progress is saved, so reloading picks up where you left off.
        </p>
        <button type="button" className="btn btn-red mt-6 px-8" onClick={reloadFresh}>
          Reload
        </button>
      </div>
    )
  }
}
