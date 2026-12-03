import type { ReactNode } from 'react'

// A clay-looking laptop frame for the Flow 3 laptop popup. Children fill the screen.

/** A laptop screen: thick green clay bezel with a camera dot. Children fill the screen (no keyboard). */
export function LaptopFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[640px]">
      <div className="relative rounded-[28px] bg-gradient-to-b from-[#3a8458] to-[#1f5a39] p-[16px] pt-[22px] pb-[24px] shadow-[inset_0_2px_0_rgba(255,255,255,0.35),inset_0_-3px_0_rgba(0,0,0,0.25),0_18px_30px_-12px_rgba(0,0,0,0.6)]">
        <span className="absolute top-[8px] left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#f1e6c8] shadow-[inset_0_1px_1px_rgba(0,0,0,0.4)]" aria-hidden />
        <div className="relative overflow-hidden rounded-[14px] bg-[#0b1220] shadow-[inset_0_0_0_3px_#1b2438,inset_0_6px_18px_rgba(0,0,0,0.6)]">
          <div className="min-h-[320px]">{children}</div>
        </div>
      </div>
    </div>
  )
}
