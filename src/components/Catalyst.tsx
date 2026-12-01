import type { SVGProps } from 'react'

// The official Catalyst mark (from the brand lockup): a lower and an upper stroke.
export const MARK_LOWER =
  'm163.12,292.99L27.23,214.53c-7.86-4.54-12.75-13-12.75-22.07v-26.27c0-8.11,3.91-15.81,10.46-20.59l73.45-53.62,55.52,32.05-69.89,51.03,79.1,45.67v72.26h0Zm-63.64-180.76l-64.51,47.1c-2.18,1.59-3.49,4.16-3.49,6.86v26.27c0,3.02,1.63,5.85,4.25,7.36l110.4,63.74v-33.02l-78.14-45.11c-3.33-1.92-5.44-5.36-5.65-9.2-.21-3.84,1.53-7.49,4.63-9.76l55.84-40.76-23.33-13.47Z'
export const MARK_UPPER =
  'm175.98,205.1l-55.52-32.05,69.85-50.99-81.09-46.8V2.99l136.17,78.61c7.86,4.54,12.75,13,12.75,22.07v28.49c0,8.11-3.91,15.81-10.46,20.59l-71.7,52.34Zm-24.42-33.72l23.33,13.47,62.76-45.82c2.18-1.59,3.49-4.16,3.49-6.86v-28.49c0-3.02-1.63-5.85-4.25-7.36l-110.67-63.9v33.02l80.12,46.24h0c3.33,1.92,5.44,5.36,5.65,9.2.21,3.84-1.52,7.49-4.63,9.76l-55.8,40.74Zm46.29-44.98h0Z'

/** The official Catalyst mark, drawn in the current text colour. */
export function CatalystMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="12 0 254 296" className={className} aria-hidden>
      <path fill="currentColor" d={MARK_LOWER} />
      <path fill="currentColor" d={MARK_UPPER} />
    </svg>
  )
}

/**
 * The mark in its brand colours, as the logo animation rests (red upper stroke, blue lower stroke).
 * Placed inside another SVG, e.g. printed on a prop in a scene.
 */
export function CatalystMarkColor(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="12 0 254 296" preserveAspectRatio="none" aria-hidden {...props}>
      <path fill="#226DB4" d={MARK_LOWER} />
      <path fill="#E42527" d={MARK_UPPER} />
    </svg>
  )
}

/** A frosted "Powered by Catalyst" tag; the dark glass keeps it readable on snow and sky alike. */
export function PoweredByCatalyst({ size = 'sm', className = '' }: { size?: 'sm' | 'lg'; className?: string }) {
  const lg = size === 'lg'
  return (
    <div
      className={`frost-pill inline-flex items-center rounded-full font-display font-semibold tracking-wide text-white/90 ${
        lg ? 'gap-2.5 px-5 py-2.5 text-base' : 'gap-2 px-3.5 py-1.5 text-xs'
      } ${className}`}
    >
      <CatalystMark className={lg ? 'h-5 w-auto' : 'h-3.5 w-auto'} />
      Powered by Catalyst
    </div>
  )
}
