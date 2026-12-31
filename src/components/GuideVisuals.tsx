import type { ReactNode } from 'react'

// Shared visual fixes for guide pages. Used only where a page opts in.
export function Placeholders({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[A-Z0-9][^\]a-z]*\])/g).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="inline rounded-[8px] bg-[#0F5C63]/10 px-2 font-[family-name:var(--f-mono)] text-[14px] leading-[1.7] text-[#16181D] [box-decoration-break:clone] [-webkit-box-decoration-break:clone] [overflow-wrap:anywhere]">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

export function FlatSidebarCard({ children }: { children: ReactNode }) {
  return (
    <aside className="relative rounded-[8px] border border-[#16181D]/10 bg-white p-6">
      {children}
    </aside>
  )
}
