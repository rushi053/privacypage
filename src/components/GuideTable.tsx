import type { ReactNode } from 'react'

// Shared responsive table: one labelled card per row below 640px, a table from 640px.
export const guideTable = {
  wrapper: 'sm:overflow-x-auto sm:rounded-[8px] sm:border sm:border-[#16181D]/10 sm:bg-white',
  table: 'block w-full sm:table text-left font-[family-name:var(--f-ui)] text-[14px] leading-[1.5]',
  head: 'hidden sm:table-header-group text-[#16181D]/60',
  body: 'block space-y-4 sm:table-row-group sm:space-y-0',
  row: 'block rounded-[8px] border border-[#16181D]/10 bg-white sm:table-row sm:rounded-none sm:border-0 sm:border-t align-top',
  cell: 'block p-4 sm:table-cell',
}

export function GuideTableLabel({ children }: { children: ReactNode }) {
  return <div className="mb-2 font-medium text-[#16181D]/60 sm:hidden">{children}</div>
}
